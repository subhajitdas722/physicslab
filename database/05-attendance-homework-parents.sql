-- ============================================================
-- PhysicsLab v3.2 — ATTENDANCE · HOMEWORK · PARENTS · AUTO-BILLING
-- Run ONCE in the Supabase SQL editor (after 01, 02, 03, 04).
-- ============================================================

-- 1) Parent contact on profiles (fees & absence notices go to the parent)
alter table public.profiles add column if not exists parent_name text;
alter table public.profiles add column if not exists parent_phone text;

-- 2) Attendance (marked per class session)
create table if not exists public.attendance (
    id uuid primary key default gen_random_uuid(),
    session_id uuid not null references public.class_sessions(id) on delete cascade,
    student_id uuid not null references auth.users(id) on delete cascade,
    status text not null check (status in ('present','absent','leave')),
    marked_at timestamptz default now(),
    unique (session_id, student_id)
);
alter table public.attendance enable row level security;
create policy "teacher_manage_attendance" on public.attendance
    for all using (public.is_teacher()) with check (public.is_teacher());
create policy "student_read_own_attendance" on public.attendance
    for select using (auth.uid() = student_id or public.is_teacher());

-- 3) Homework assigned per batch
create table if not exists public.homework (
    id uuid primary key default gen_random_uuid(),
    batch text not null,
    title text not null,
    details text,
    due_date date,
    created_at timestamptz default now()
);
alter table public.homework enable row level security;
create policy "anyone_read_homework" on public.homework
    for select using (true);
create policy "teacher_manage_homework" on public.homework
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 4) Homework submissions (students tick off; teacher can tick for them)
create table if not exists public.homework_submissions (
    id uuid primary key default gen_random_uuid(),
    homework_id uuid not null references public.homework(id) on delete cascade,
    student_id uuid not null references auth.users(id) on delete cascade,
    done boolean not null default false,
    done_at timestamptz,
    unique (homework_id, student_id)
);
alter table public.homework_submissions enable row level security;
create policy "student_own_submission" on public.homework_submissions
    for all using (auth.uid() = student_id or public.is_teacher())
    with check (auth.uid() = student_id or public.is_teacher());
create policy "read_batch_submissions" on public.homework_submissions
    for select using (true);

-- 5) Monthly auto-billing: creates the 'due' record for every student with a fee
--    (skips anyone who already has a record for that month)
create or replace function public.mark_monthly_dues(p_month text default to_char(now(), 'YYYY-MM'))
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
    -- students may not trigger billing; the cron job (null jwt) and teachers may
    if auth.uid() is not null and not public.is_teacher() then
        raise exception 'teacher only';
    end if;
    insert into public.payments (student_id, for_month, amount, status)
    select p.id, p_month, p.monthly_fee, 'due'
    from public.profiles p
    where p.role = 'student'
      and coalesce(p.monthly_fee, 0) > 0
      and not exists (
          select 1 from public.payments q
          where q.student_id = p.id and q.for_month = p_month
      );
    get diagnostics n = row_count;
    return n;
end $$;
grant execute on function public.mark_monthly_dues(text) to authenticated;

-- 6) OPTIONAL cron: if pg_cron is available, bill automatically on the 1st at 6 AM.
--    If this block reports "not available", nothing breaks — use the
--    "🔔 Run billing for month" button in Teacher Mode → Fees instead.
do $do$
begin
    create extension if not exists pg_cron;
    perform cron.unschedule('physicslab-monthly-dues')
    where exists (select 1 from cron.job where jobname = 'physicslab-monthly-dues');
    perform cron.schedule('physicslab-monthly-dues', '0 6 1 * *', $fn$select public.mark_monthly_dues()$fn$);
    raise notice 'pg_cron scheduled: billing auto-runs on the 1st of each month';
exception when others then
    raise notice 'pg_cron not available on this project — use the Run-billing button instead';
end $do$;

-- Done! New in Teacher Mode:
--   ✅ Attendance: open any class on the Schedule tab → tap P/A/L → Save
--      (auto-detects 2+ absences and offers to WhatsApp the parent)
--   📚 Homework tab: assign per batch, live completion %, remind pending students
--   👨‍👩‍👧 Parent name/phone: student drawer → messages for fees go to the parent
--   🧾 Receipt button: every paid row in the drawer → printable invoice/PDF
--   🔔 Run billing: Fees tab → creates the month's due rows in one click

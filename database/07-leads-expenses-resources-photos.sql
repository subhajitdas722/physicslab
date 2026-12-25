-- ============================================================
-- PhysicsLab v4.1 — LEADS · EXPENSES · RESOURCES · PHOTO DOUBTS
--                    CHAPTERS · EXAM COUNTDOWN · WEEKLY CRON
-- Run ONCE in the Supabase SQL editor (after 01–06).
-- ============================================================

-- 1) LEADS: public "Book a free demo" form → your pipeline
create table if not exists public.leads (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    phone text not null,
    class_level text,
    goal text,
    note text,
    status text not null default 'new' check (status in ('new','contacted','converted','lost')),
    created_at timestamptz default now()
);
alter table public.leads enable row level security;
-- the public form is submitted by logged-out visitors → anyone may insert
create policy "public_can_submit_leads" on public.leads
    for insert with check (true);
create policy "teachers_manage_leads" on public.leads
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 2) EXPENSES: for the profit view
create table if not exists public.expenses (
    id uuid primary key default gen_random_uuid(),
    for_month text not null,
    category text not null default 'other',
    amount numeric not null check (amount >= 0),
    note text,
    created_at timestamptz default now()
);
alter table public.expenses enable row level security;
create policy "teachers_manage_expenses" on public.expenses
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 3) RESOURCES: notes / formula sheets / links per batch (null = all batches)
create table if not exists public.resources (
    id uuid primary key default gen_random_uuid(),
    batch text,
    title text not null,
    url text,
    note text,
    created_at timestamptz default now()
);
alter table public.resources enable row level security;
create policy "anyone_read_resources" on public.resources
    for select using (true);
create policy "teachers_manage_resources" on public.resources
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 4) PHOTO DOUBTS: students attach a photo of the problem
alter table public.student_doubts add column if not exists photo_url text;

-- storage bucket + rules (folder per student)
insert into storage.buckets (id, name, public)
values ('doubt-photos', 'doubt-photos', true)
on conflict (id) do nothing;

drop policy if exists "students_upload_own_doubt_photos" on storage.objects;
create policy "students_upload_own_doubt_photos" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'doubt-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "doubt_photos_readable" on storage.objects;
create policy "doubt_photos_readable" on storage.objects
    for select
    using (bucket_id = 'doubt-photos');

-- 5) CHAPTER TAGS on tests → weak-chapter engine
alter table public.test_results add column if not exists chapter text;

-- 6) EXAM COUNTDOWN per student (set by teacher in the drawer)
alter table public.profiles add column if not exists exam_name text;
alter table public.profiles add column if not exists exam_date date;

-- 7) OPTIONAL: auto-generate the coming week's classes every night (if pg_cron exists)
create or replace function public.generate_next_week_sessions()
returns integer
language plpgsql security definer set search_path = public
as $$
declare n integer;
begin
    if auth.uid() is not null and not public.is_teacher() then
        raise exception 'teacher only';
    end if;
    insert into public.class_sessions (batch, class_date, start_time, kind, status)
    select bs.batch,
           (current_date + d)::date,
           bs.start_time,
           'regular',
           'scheduled'
    from public.batch_schedule bs
    cross join generate_series(1, 7) as d
    where extract(dow from current_date + d) = any (
        select unnest(string_to_array(bs.weekdays, ','))::int
    )
    and not exists (
        select 1 from public.class_sessions cs
        where cs.batch = bs.batch and cs.class_date = (current_date + d)::date
    );
    get diagnostics n = row_count;
    return n;
end $$;
grant execute on function public.generate_next_week_sessions() to authenticated;

do $do$
begin
    create extension if not exists pg_cron;
    perform cron.unschedule('physicslab-next-week-classes')
    where exists (select 1 from cron.job where jobname = 'physicslab-next-week-classes');
    perform cron.schedule('physicslab-next-week-classes', '30 21 * * *', $fn$select public.generate_next_week_sessions()$fn$);
    raise notice 'pg_cron scheduled: next week''s classes auto-generate nightly at 9:30 PM';
exception when others then
    raise notice 'pg_cron not available — use "Generate month" in Teacher Mode (nothing is broken)';
end $do$;

-- Done! New in v4.1:
--   📝 Leads tab (public demo form → follow-up)   💸 Expenses & profit (Fees tab)
--   ⏳ Defaulter list (Fees tab)                  📷 Photo doubts (storage)
--   📉 Score-drop alerts + 🧮 weak chapters (Reports)
--   📖 Resources (Homework tab)                   🗓️ weekly parent digest (Reports)
--   🏅 certificates · ☁️ backup · 🤖 AI draft answers · 📅 nightly auto-calendar

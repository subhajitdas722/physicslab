-- ═══════════════════════════════════════════════════════════════
-- 11 · v6.0 FEATURES  (run once, after 01–10)
-- MCQ tests · notifications · testimonials · syllabus · practice
-- sets · online-class links · QR attendance · XP leaderboard ·
-- parent syllabus view. 100% free-tier safe.
-- ═══════════════════════════════════════════════════════════════

-- 1) MCQ TESTS (AI-generated, taken in-app, auto-scored)
create table if not exists public.mcq_tests (
    id uuid primary key default gen_random_uuid(),
    batch text not null,
    title text not null,
    chapter text,
    duration_min int not null default 10,
    questions jsonb not null,          -- [{q, opts:[4], ans: 0-3}]
    active boolean not null default true,
    created_at timestamptz default now()
);
alter table public.mcq_tests enable row level security;
create policy "anyone_read_mcq_tests" on public.mcq_tests
    for select using (true);
create policy "teacher_manage_mcq_tests" on public.mcq_tests
    for all using (public.is_teacher()) with check (public.is_teacher());

create table if not exists public.mcq_attempts (
    id uuid primary key default gen_random_uuid(),
    test_id uuid not null references public.mcq_tests(id) on delete cascade,
    student_id uuid not null references auth.users(id) on delete cascade,
    score int not null,
    total int not null,
    answers jsonb,
    created_at timestamptz default now(),
    unique (test_id, student_id)
);
alter table public.mcq_attempts enable row level security;
create policy "read_own_attempts" on public.mcq_attempts
    for select using (student_id = auth.uid() or public.is_teacher());
create policy "insert_own_attempt" on public.mcq_attempts
    for insert to authenticated with check (student_id = auth.uid());

-- 2) NOTIFICATIONS (in-app bell; student_id null = broadcast)
create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    batch text,
    student_id uuid references auth.users(id) on delete cascade,
    title text not null,
    body text,
    created_at timestamptz default now()
);
alter table public.notifications enable row level security;
create policy "read_own_or_broadcast" on public.notifications
    for select to authenticated
    using (student_id = auth.uid() or student_id is null);
create policy "teacher_manage_notifications" on public.notifications
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 3) TESTIMONIALS (public submits hidden, teacher approves)
create table if not exists public.testimonials (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    text text not null,
    batch text,
    visible boolean not null default false,
    created_at timestamptz default now()
);
alter table public.testimonials enable row level security;
create policy "read_visible_testimonials" on public.testimonials
    for select using (visible = true or public.is_teacher());
create policy "anyone_submits_testimonial" on public.testimonials
    for insert with check (visible = false);
create policy "teacher_manage_testimonials" on public.testimonials
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 4) SYLLABUS COVERAGE (per batch, ordered chapters)
create table if not exists public.syllabus (
    id uuid primary key default gen_random_uuid(),
    batch text not null,
    chapter text not null,
    ord int not null default 0,
    done boolean not null default false,
    done_on date
);
alter table public.syllabus enable row level security;
create policy "anyone_read_syllabus" on public.syllabus
    for select using (true);
create policy "teacher_manage_syllabus" on public.syllabus
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 5) PRACTICE SETS (AI-generated 5 Q&A per chapter, self-check)
create table if not exists public.practice_sets (
    id uuid primary key default gen_random_uuid(),
    batch text,
    chapter text not null,
    items jsonb not null,              -- [{q, a}]
    created_at timestamptz default now()
);
alter table public.practice_sets enable row level security;
create policy "anyone_read_practice" on public.practice_sets
    for select using (true);
create policy "teacher_manage_practice" on public.practice_sets
    for all using (public.is_teacher()) with check (public.is_teacher());

-- 6) ONLINE-CLASS JOIN LINK per batch
alter table public.batch_schedule add column if not exists join_link text;

-- 7) QR ATTENDANCE (15-minute scan window)
create table if not exists public.qr_tokens (
    token uuid primary key default gen_random_uuid(),
    session_id uuid not null references public.class_sessions(id) on delete cascade,
    batch text not null,
    expires_at timestamptz not null
);
alter table public.qr_tokens enable row level security;
create policy "teacher_manage_qr_tokens" on public.qr_tokens
    for all using (public.is_teacher()) with check (public.is_teacher());

create or replace function public.mark_qr_attendance(p_token uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare
    tk public.qr_tokens;
    sb_batch text;
begin
    select * into tk from public.qr_tokens where token = p_token;
    if tk.token is null or tk.expires_at < now() then
        return 'expired';
    end if;
    select batch into sb_batch from public.profiles where id = auth.uid();
    if sb_batch is distinct from tk.batch then
        return 'wrong-batch';
    end if;
    insert into public.attendance (session_id, student_id, status)
    values (tk.session_id, auth.uid(), 'present')
    on conflict (session_id, student_id) do update set status = 'present';
    return 'ok';
end;
$$;
grant execute on function public.mark_qr_attendance(uuid) to authenticated;

-- 8) XP LEADERBOARD (public, safe columns only)
-- v6.0a FIX: the xp column was never declared in migrations 01-10 (the live app
-- used it since v2). Declare it idempotently so leaderboards/MCQ-XP cannot break.
alter table public.profiles add column if not exists xp int not null default 0;

-- 8) XP LEADERBOARD (public, safe columns only)
create or replace function public.get_xp_leaderboard()
returns table (full_name text, batch text, xp int)
language sql security definer stable set search_path = public as $$
    select pr.full_name, pr.batch, pr.xp
      from public.profiles pr
     where pr.role = 'student'
     order by pr.xp desc nulls last
     limit 12;
$$;
grant execute on function public.get_xp_leaderboard() to anon, authenticated;

-- 9) PARENT PORTAL: syllabus progress (reuses the portal token)
create or replace function public.get_parent_syllabus(p_token uuid)
returns json
language sql security definer stable set search_path = public as $$
    select json_build_object(
        'batch',  p.batch,
        'total',  coalesce(count(s.id), 0),
        'done',   coalesce(count(*) filter (where s.done), 0),
        'pct',    coalesce(round(100.0 * count(*) filter (where s.done) / greatest(count(s.id), 1)), 0),
        'recent', coalesce(
            (select json_agg(s2.chapter) from (
                select chapter from public.syllabus
                 where batch = p.batch and done
                 order by done_on desc nulls last limit 3) s2),
            '[]'::json)
    )
      from public.profiles p
      left join public.syllabus s on s.batch = p.batch
     where p.portal_token = p_token
     group by p.id;
$$;
grant execute on function public.get_parent_syllabus(uuid) to anon, authenticated;

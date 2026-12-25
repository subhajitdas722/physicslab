-- ============================================================
-- PhysicsLab v2.8 — LOGIN ACTIVITY LOG (admin-visible)
-- Run ONCE in Supabase SQL Editor after scripts 01 and 02
-- ============================================================

-- 1) Login log: one row per login / signup event
--    (written by auth.js right after a successful sign-in)
create table if not exists public.login_activity (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  email      text,
  event      text not null default 'login' check (event in ('login','signup')),
  device     text,
  created_at timestamptz default now()
);

alter table public.login_activity enable row level security;

-- Students may add rows only for themselves…
drop policy if exists "activity insert own" on public.login_activity;
create policy "activity insert own"
  on public.login_activity for insert
  with check (student_id = auth.uid());

-- …and read only their own. THE TEACHER READS EVERYTHING.
drop policy if exists "activity read" on public.login_activity;
create policy "activity read"
  on public.login_activity for select
  using (student_id = auth.uid() or public.is_teacher());

-- 2) Bonus: expose Supabase's own account facts (exact registration date
--    and last sign-in from auth.users) to the TEACHER only.
--    Normal users can never read auth.users — this function checks is_teacher().
create or replace function public.get_auth_overview(target uuid)
returns table (email text, registered_at timestamptz, last_sign_in timestamptz)
language sql security definer stable set search_path = public as $$
  select u.email::text, u.created_at, u.last_sign_in_at
    from auth.users u
   where u.id = target
     and public.is_teacher();
$$;

-- 3) Optional cleanup: keep only the latest 30 events per student
--    (run occasionally, or skip — the table grows slowly)
-- delete from public.login_activity a
--   using (select id, created_at,
--                 row_number() over (partition by student_id order by created_at desc) rn
--            from public.login_activity) ranked
--  where a.id = ranked.id and ranked.rn > 30;

-- 4) Verify:
--    select * from public.login_activity order by created_at desc limit 10;

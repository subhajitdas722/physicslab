-- ============================================================
-- PhysicsLab v2.6 — STUDENT DATABASE SCHEMA
-- Run this ONCE in Supabase SQL Editor (it is idempotent-safe,
-- but just run it once and forget it)
-- ============================================================

-- 1) New profile columns (batch / class / exam target / phone / role / activity)
alter table public.profiles add column if not exists role        text default 'student';
alter table public.profiles add column if not exists batch       text;
alter table public.profiles add column if not exists class_level text;
alter table public.profiles add column if not exists target_exam text;
alter table public.profiles add column if not exists board       text default 'CBSE';
alter table public.profiles add column if not exists phone       text;
alter table public.profiles add column if not exists last_active timestamptz default now();

-- 2) Make YOUR account the teacher
--    (uses the email from your login — change if your tutor email differs)
update public.profiles
   set role = 'teacher',
       batch = 'FACULTY'
 where id in (select id from auth.users where email = 'subhates2@gmail.com');

-- 3) Security helper: is the current user the teacher?
create or replace function public.is_teacher()
returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
     where id = auth.uid() and role = 'teacher'
  );
$$;

-- 4) RLS: students read/update ONLY their own row.
--    The TEACHER can read every profile (that's the students database).
--    If your profiles table already has policies, these add the teacher path.
drop policy if exists "teacher reads all profiles" on public.profiles;
create policy "teacher reads all profiles"
  on public.profiles for select
  using (public.is_teacher() or id = auth.uid());

drop policy if exists "students update own profile" on public.profiles;
create policy "students update own profile"
  on public.profiles for update
  using (id = auth.uid() or public.is_teacher());

-- 5) Test scores table (feeds the dashboard + student profile)
create table if not exists public.test_results (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  title      text not null,                -- e.g. "AI Mock Test: Electrostatics"
  marks      numeric not null default 0,
  max_marks  numeric not null default 100,
  batch      text,
  created_at timestamptz default now()
);

alter table public.test_results enable row level security;

drop policy if exists "student reads own results" on public.test_results;
create policy "student reads own results"
  on public.test_results for select
  using (student_id = auth.uid() or public.is_teacher());

drop policy if exists "teacher writes results" on public.test_results;
create policy "teacher writes results"
  on public.test_results for insert
  with check (public.is_teacher());

-- 6) Keep last_active fresh (called by profile.html on every visit)
create or replace function public.touch_last_active()
returns void language sql security definer set search_path = public as $$
  update public.profiles set last_active = now() where id = auth.uid();
$$;

-- 7) Verify (run these to confirm):
--    select email, role, batch from public.profiles;   -- your row shows role='teacher'
--    select * from public.is_teacher();                -- true when logged in as you

-- ============================================================
-- PhysicsLab v2.7 — FEES · TIMINGS · (test_results already in 01)
-- Run ONCE in Supabase SQL Editor after 01-students-database.sql
-- ============================================================

-- 1) Per-student tuition fields
alter table public.profiles add column if not exists monthly_fee     numeric;
alter table public.profiles add column if not exists tuition_timing  text;

-- 2) Payments ledger
--    for_month = 'YYYY-MM' (the month the fee is FOR)
--    status    = 'paid' | 'due'
create table if not exists public.payments (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  for_month  text not null,
  amount     numeric not null default 0,
  status     text not null default 'paid' check (status in ('paid','due')),
  method     text,
  paid_on    timestamptz,
  notes      text,
  created_at timestamptz default now()
);

alter table public.payments enable row level security;

-- Students see only their own ledger; the teacher sees everything
drop policy if exists "payments read" on public.payments;
create policy "payments read"
  on public.payments for select
  using (student_id = auth.uid() or public.is_teacher());

-- Only the teacher can create/update payment records
drop policy if exists "payments teacher insert" on public.payments;
create policy "payments teacher insert"
  on public.payments for insert
  with check (public.is_teacher());

drop policy if exists "payments teacher update" on public.payments;
create policy "payments teacher update"
  on public.payments for update
  using (public.is_teacher());

-- 3) Verify:
--    select * from public.payments;                       -- empty for now
--    select column_name from information_schema.columns
--      where table_name = 'profiles' and column_name in ('monthly_fee','tuition_timing');

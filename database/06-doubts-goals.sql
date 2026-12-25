-- ============================================================
-- PhysicsLab v4.0 — DOUBT QUEUE + STUDENT GOALS
-- Run ONCE in the Supabase SQL editor (after 01–05).
-- ============================================================

-- 1) Goal % per student (drawn as a dashed line on the score trend)
alter table public.profiles add column if not exists goal_pct int;

-- 2) Doubt queue: students post doubts, teacher resolves them
create table if not exists public.student_doubts (
    id uuid primary key default gen_random_uuid(),
    student_id uuid not null references auth.users(id) on delete cascade,
    batch text,
    topic text,
    doubt text not null,
    status text not null default 'open' check (status in ('open','resolved')),
    answer text,
    created_at timestamptz default now(),
    resolved_at timestamptz
);
alter table public.student_doubts enable row level security;

create policy "students_insert_own_doubts" on public.student_doubts
    for insert with check (auth.uid() = student_id);

create policy "students_read_own_doubts" on public.student_doubts
    for select using (auth.uid() = student_id or public.is_teacher());

create policy "teacher_manage_doubts" on public.student_doubts
    for update using (public.is_teacher()) with check (public.is_teacher());

create policy "student_delete_own_doubt" on public.student_doubts
    for delete using (auth.uid() = student_id and status = 'open');

-- Done! Students: profile page → Studies tab → "Ask Sir a doubt".
-- Teacher: Teacher Mode → 🧠 Doubts tab → resolve / WhatsApp back.

-- ============================================================
-- PhysicsLab v3.1 — CLASS CALENDAR & BATCH SCHEDULES
-- Run ONCE in the Supabase SQL editor (after 01, 02, 03).
-- ============================================================

-- 1) Weekly pattern per batch (used by "Generate month")
--    weekdays: comma-separated, 0=Sun … 6=Sat  e.g. '2,4' = Tue & Thu
create table if not exists public.batch_schedule (
    id uuid primary key default gen_random_uuid(),
    batch text not null unique,
    weekdays text not null,
    start_time time not null,
    updated_at timestamptz default now()
);

-- 2) Individual class sessions shown on the calendar
create table if not exists public.class_sessions (
    id uuid primary key default gen_random_uuid(),
    batch text not null,
    class_date date not null,
    start_time time not null,
    kind text not null default 'regular' check (kind in ('regular','extra')),
    status text not null default 'scheduled' check (status in ('scheduled','postponed','done','cancelled')),
    moved_to_date date,
    moved_to_time time,
    note text,
    created_at timestamptz default now()
);

alter table public.batch_schedule enable row level security;
alter table public.class_sessions enable row level security;

-- Teachers manage the weekly patterns
create policy "teachers_manage_batch_schedule"
    on public.batch_schedule
    for all
    using (public.is_teacher())
    with check (public.is_teacher());

-- Everyone (incl. students) can SEE the calendar; only teachers change it
create policy "anyone_read_class_sessions"
    on public.class_sessions
    for select
    using (true);

create policy "teachers_manage_class_sessions"
    on public.class_sessions
    for all
    using (public.is_teacher())
    with check (public.is_teacher());

-- Done! Open Teacher Mode → 📅 Schedule tab:
--   1. tap the days + set the time for each batch → Save
--   2. "Generate month" fills the calendar
--   3. click any class → done / postpone / cancel / WhatsApp the batch

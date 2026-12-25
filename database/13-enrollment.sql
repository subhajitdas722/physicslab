-- ═══════════════════════════════════════════════════════════════
-- 13 · ENROLLMENT MANAGEMENT (v6.2)  (run once, after 01)
-- Joining date · tuition location (class or student's home) ·
-- enrollment status (active / left).
-- ═══════════════════════════════════════════════════════════════

alter table public.profiles add column if not exists enrollment_status text not null default 'active';
alter table public.profiles add column if not exists join_date date;
alter table public.profiles add column if not exists tuition_location text;

-- Optional cleanup: anyone with no batch is a guest, force guest status
-- (safe to run; comment out if you prefer to keep old values)
-- update public.profiles set enrollment_status = 'left' where role = 'student' and batch is null;

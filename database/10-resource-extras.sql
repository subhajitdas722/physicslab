-- ═══════════════════════════════════════════════════════════════
-- 10 · RESOURCE EXTRAS  (run once, after 07/09)
-- Pins (Exam-Ready Shelf), view counter, 👍 helpful reactions.
-- ═══════════════════════════════════════════════════════════════

alter table public.resources add column if not exists pinned boolean default false;
alter table public.resources add column if not exists views integer default 0;

-- 👍 helpful reactions (one per student per resource)
create table if not exists public.resource_likes (
    id uuid primary key default gen_random_uuid(),
    resource_id uuid not null references public.resources(id) on delete cascade,
    student_id uuid not null,
    created_at timestamptz default now(),
    unique(resource_id, student_id)
);
alter table public.resource_likes enable row level security;
create policy "anyone_read_resource_likes"
    on public.resource_likes for select using (true);
create policy "students_like_resources"
    on public.resource_likes for insert to authenticated
    with check (student_id = auth.uid());
create policy "students_unlike_resources"
    on public.resource_likes for delete to authenticated
    using (student_id = auth.uid());

-- view counter (students cannot write the table directly; rpc is safe)
create or replace function public.bump_resource_view(p_id uuid)
returns void
language sql security definer set search_path = public as
$$ update public.resources set views = coalesce(views, 0) + 1 where id = p_id; $$;
grant execute on function public.bump_resource_view(uuid) to authenticated;

-- ═══════════════════════════════════════════════════════════════
-- 14 · AI FUN FACTS (v6.4)  (run once)
-- Visitors' homepage marquee shows these; when they get stale,
-- the page quietly asks SUBA AI (Puter, free) for new ones and
-- stores them here — so every visitor keeps seeing fresh facts.
-- ═══════════════════════════════════════════════════════════════

create table if not exists public.fun_facts (
    id uuid primary key default gen_random_uuid(),
    fact text not null check (char_length(fact) between 25 and 220),
    source text not null default 'ai',
    created_at timestamptz default now()
);
alter table public.fun_facts enable row level security;

create policy "anyone_read_fun_facts"
    on public.fun_facts for select using (true);

-- anyone may contribute a fact (length-checked above; the page only
-- stores AI-generated lines). Delete the next policy if you ever
-- prefer teacher-only inserts.
create policy "anyone_add_fun_fact"
    on public.fun_facts for insert
    to anon, authenticated
    with check (char_length(fact) between 25 and 220);

create policy "teacher_clean_fun_facts"
    on public.fun_facts for delete
    using (public.is_teacher());

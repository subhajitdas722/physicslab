-- PhysicsLab v9.99s: account-synced, exam-isolated intelligent learning state
create table if not exists public.learning_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  exam text not null check (exam in ('neet','jee')),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, exam)
);

alter table public.learning_state enable row level security;

create policy "Users read own learning state"
on public.learning_state for select
to authenticated
using (auth.uid() = user_id);

create policy "Users insert own learning state"
on public.learning_state for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users update own learning state"
on public.learning_state for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create index if not exists learning_state_updated_idx
on public.learning_state (user_id, updated_at desc);

-- PhysicsLab v9.99u: extend account-synced learning state to the CBSE track.
alter table public.learning_state
  drop constraint if exists learning_state_exam_check;

alter table public.learning_state
  add constraint learning_state_exam_check
  check (exam in ('neet', 'jee', 'cbse'));

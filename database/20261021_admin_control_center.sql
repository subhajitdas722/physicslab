-- PhysicsLab Admin Control Center
-- Run once in Supabase SQL Editor after creating/signing up demo.teacher@physicslab.in.
-- The demo teacher is promoted TEMPORARILY for testing. Replace it with a separate
-- administrator email before production.

begin;

-- Roles remain text for compatibility; constrain future writes to known roles.
do $$ begin
  alter table public.profiles add constraint profiles_role_check
    check (role in ('student','teacher','admin'));
exception when duplicate_object then null; end $$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Existing teacher policies should also recognize administrators.
create or replace function public.is_teacher()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('teacher','admin')
  );
$$;

-- Preserve normal self-service fields while preventing privilege escalation.
-- SQL-editor/service-role migrations have no auth.uid() and remain possible.
create or replace function public.plab_guard_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_teacher() then
    return new;
  end if;

  if old.id <> auth.uid() or new.id <> old.id then
    raise exception 'plab: you can only modify your own profile';
  end if;

  if new.role is distinct from old.role
     or new.batch is distinct from old.batch
     or new.enrollment_status is distinct from old.enrollment_status
     or new.monthly_fee is distinct from old.monthly_fee
     or new.tuition_timing is distinct from old.tuition_timing
     or new.join_date is distinct from old.join_date
     or new.tuition_location is distinct from old.tuition_location
     or new.portal_token is distinct from old.portal_token then
    raise exception 'plab: this field is controlled by staff';
  end if;

  return new;
end;
$$;

-- Give administrators complete RLS access to current public tables. Existing
-- student/teacher policies remain in place and continue to limit those roles.
do $$
declare r record; policy_name text;
begin
  for r in
    select schemaname, tablename
    from pg_tables
    where schemaname = 'public'
  loop
    execute format('alter table %I.%I enable row level security', r.schemaname, r.tablename);
    policy_name := 'admin full access';
    if not exists (
      select 1 from pg_policies
      where schemaname=r.schemaname and tablename=r.tablename and policyname=policy_name
    ) then
      execute format(
        'create policy %I on %I.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
        policy_name, r.schemaname, r.tablename
      );
    end if;
  end loop;
end $$;

-- Auth + profile overview. Password hashes and tokens are never returned.
create or replace function public.admin_user_overview()
returns table(
  id uuid,
  email text,
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz,
  created_at timestamptz,
  full_name text,
  role text,
  class_level text,
  exam_goal text,
  target_exam text,
  batch text,
  enrollment_status text,
  xp integer,
  last_active timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  return query
  select u.id,u.email::text,u.email_confirmed_at,u.last_sign_in_at,u.created_at,
         p.full_name,p.role,p.class_level,p.exam_goal,p.target_exam,p.batch,
         p.enrollment_status,p.xp,p.last_active
  from auth.users u
  left join public.profiles p on p.id=u.id
  order by u.created_at desc;
end;
$$;
revoke all on function public.admin_user_overview() from public;
grant execute on function public.admin_user_overview() to authenticated;

-- Temporary test administrator. Change this email before production.
alter table public.profiles disable trigger user;
update public.profiles
set role='admin'
where id in (select id from auth.users where email='demo.teacher@physicslab.in');
alter table public.profiles enable trigger user;

commit;

-- Verify after running:
-- select email, role from auth.users u join public.profiles p on p.id=u.id order by email;

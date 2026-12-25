-- PhysicsLab Student Profile Studio
-- Run once in Supabase SQL Editor before enabling custom photo uploads.

alter table public.profiles add column if not exists avatar_path text;
alter table public.profiles add column if not exists learning_style text;
alter table public.profiles add column if not exists curiosity_topic text;

do $$ begin
  alter table public.profiles add constraint profiles_learning_style_check
    check (learning_style is null or learning_style in ('visual','problems','laboratory','explain'));
exception when duplicate_object then null; end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('student-avatars','student-avatars',false,2097152,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=2097152,allowed_mime_types=excluded.allowed_mime_types;

-- Every avatar must live under student-avatars/<auth.uid()>/...
drop policy if exists "students read own avatar" on storage.objects;
create policy "students read own avatar" on storage.objects for select to authenticated
using(bucket_id='student-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "students upload own avatar" on storage.objects;
create policy "students upload own avatar" on storage.objects for insert to authenticated
with check(bucket_id='student-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "students update own avatar" on storage.objects;
create policy "students update own avatar" on storage.objects for update to authenticated
using(bucket_id='student-avatars' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='student-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "students delete own avatar" on storage.objects;
create policy "students delete own avatar" on storage.objects for delete to authenticated
using(bucket_id='student-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

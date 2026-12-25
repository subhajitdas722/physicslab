-- ═══════════════════════════════════════════════════════════════
-- 09 · RESOURCES FILE STORAGE  (run once, after 07)
-- Adds a public "resources" bucket so the teacher can upload
-- PDFs / photos / docs (free tier: 1 GB storage, keep files ≤ 12 MB).
-- ═══════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public)
values ('resources', 'resources', true)
on conflict (id) do nothing;

-- anyone (students) can view/download
create policy "public_read_resource_files"
    on storage.objects for select
    using (bucket_id = 'resources');

-- only the teacher can upload / replace / delete files
create policy "teacher_upload_resource_files"
    on storage.objects for insert to authenticated
    with check (bucket_id = 'resources' and public.is_teacher());

create policy "teacher_update_resource_files"
    on storage.objects for update to authenticated
    using (bucket_id = 'resources' and public.is_teacher());

create policy "teacher_delete_resource_files"
    on storage.objects for delete to authenticated
    using (bucket_id = 'resources' and public.is_teacher());

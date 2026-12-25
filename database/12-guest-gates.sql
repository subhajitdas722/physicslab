-- ═══════════════════════════════════════════════════════════════
-- 12 · GUEST GATES (v6.1)  (run once, after 06)
-- Server-side rule: only students WITH a batch can send doubts.
-- Even if someone bypasses the page and calls the API directly,
-- the database refuses doubts from batch-less accounts.
-- ═══════════════════════════════════════════════════════════════

-- Replace the insert policy with an enrolled-only version
drop policy if exists "students_insert_own_doubts" on public.student_doubts;
create policy "enrolled_students_insert_own_doubts"
    on public.student_doubts
    for insert to authenticated
    with check (
        auth.uid() = student_id
        and exists (
            select 1 from public.profiles
             where id = auth.uid()
               and batch is not null
        )
    );

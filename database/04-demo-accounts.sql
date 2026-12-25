-- ============================================================
-- PhysicsLab v2.9a — DEMO ACCOUNTS (helper script)
-- STEP 1: Create the two users in Supabase Dashboard FIRST:
--   Authentication → Users → "Add user" (set the passwords shown in FIXES.md)
-- STEP 2: Run this script ONCE to promote the teacher demo + set up the student demo.
-- ============================================================

-- 1) Promote the demo TEACHER account (dashboard create triggers the profile trigger)
update public.profiles
   set role = 'teacher',
       batch = 'FACULTY'
 where id in (select id from auth.users where email = 'demo.teacher@physicslab.in');

-- 2) Set up the demo STUDENT account (role stays 'student' by default)
update public.profiles
   set class_level = 'Class XI',
       target_exam = 'JEE',
       batch = 'Class XI',
       phone = '9000000000'
 where id in (select id from auth.users where email = 'demo.student@physicslab.in');

-- 3) Verify both:
--    select email, role, batch, class_level, target_exam
--      from public.profiles where batch in ('FACULTY','Class XI');

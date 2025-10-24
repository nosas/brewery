-- Debug: Check what's in the database

-- 1. Check if there's any data at all
SELECT 'Total beans (ignoring RLS):' as info, COUNT(*) as count FROM beans;
SELECT 'Total templates (ignoring RLS):' as info, COUNT(*) as count FROM templates;
SELECT 'Total brews (ignoring RLS):' as info, COUNT(*) as count FROM brews;

-- 2. Check user_id values
SELECT 'Beans user_id status:' as info,
       COUNT(*) FILTER (WHERE user_id IS NULL) as null_count,
       COUNT(*) FILTER (WHERE user_id IS NOT NULL) as has_user_id
FROM beans;

SELECT 'Templates user_id status:' as info,
       COUNT(*) FILTER (WHERE user_id IS NULL) as null_count,
       COUNT(*) FILTER (WHERE user_id IS NOT NULL) as has_user_id
FROM templates;

SELECT 'Brews user_id status:' as info,
       COUNT(*) FILTER (WHERE user_id IS NULL) as null_count,
       COUNT(*) FILTER (WHERE user_id IS NOT NULL) as has_user_id
FROM brews;

-- 3. Check current RLS policies
SELECT
  tablename,
  policyname,
  permissive,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('beans', 'templates', 'brews', 'brew_images')
ORDER BY tablename, cmd;

-- 4. Check if RLS is enabled
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('beans', 'templates', 'brews', 'brew_images');

-- 5. Check current user and their role
SELECT
  'Current session user:' as info,
  auth.uid() as user_id,
  (SELECT role FROM user_roles WHERE user_id = auth.uid()) as role;

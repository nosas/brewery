-- Fix RLS policies to allow all users to VIEW all data
-- Only admins can CREATE/UPDATE/DELETE

-- ========================================
-- Drop existing restrictive policies
-- ========================================

-- Beans
DROP POLICY IF EXISTS "Authenticated users can view beans" ON beans;
DROP POLICY IF EXISTS "Admins can insert beans" ON beans;
DROP POLICY IF EXISTS "Admins can update beans" ON beans;
DROP POLICY IF EXISTS "Admins can delete beans" ON beans;

-- Templates
DROP POLICY IF EXISTS "Authenticated users can view templates" ON templates;
DROP POLICY IF EXISTS "Admins can insert templates" ON templates;
DROP POLICY IF EXISTS "Admins can update templates" ON templates;
DROP POLICY IF EXISTS "Admins can delete templates" ON templates;

-- Brews
DROP POLICY IF EXISTS "Authenticated users can view brews" ON brews;
DROP POLICY IF EXISTS "Admins can insert brews" ON brews;
DROP POLICY IF EXISTS "Admins can update brews" ON brews;
DROP POLICY IF EXISTS "Admins can delete brews" ON brews;

-- Brew Images
DROP POLICY IF EXISTS "Authenticated users can view brew images" ON brew_images;
DROP POLICY IF EXISTS "Admins can insert brew images" ON brew_images;
DROP POLICY IF EXISTS "Admins can delete brew images" ON brew_images;

-- ========================================
-- Create new permissive policies
-- ========================================

-- BEANS: Everyone can view, only admins can modify
CREATE POLICY "Everyone can view all beans"
  ON beans FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert beans"
  ON beans FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can update beans"
  ON beans FOR UPDATE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can delete beans"
  ON beans FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- TEMPLATES: Everyone can view, only admins can modify
CREATE POLICY "Everyone can view all templates"
  ON templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert templates"
  ON templates FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can update templates"
  ON templates FOR UPDATE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can delete templates"
  ON templates FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- BREWS: Everyone can view, only admins can modify
CREATE POLICY "Everyone can view all brews"
  ON brews FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert brews"
  ON brews FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can update brews"
  ON brews FOR UPDATE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can delete brews"
  ON brews FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- BREW_IMAGES: Everyone can view, only admins can modify
CREATE POLICY "Everyone can view all brew images"
  ON brew_images FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert brew images"
  ON brew_images FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can delete brew images"
  ON brew_images FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- Verify policies
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('beans', 'templates', 'brews', 'brew_images')
ORDER BY tablename, cmd;

-- Migration: Add authentication and role-based access control
-- This migration adds user authentication with admin/guest roles

-- ========================================
-- 1. Create user_roles table
-- ========================================
CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'guest')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 2. Add user_id columns to existing tables
-- ========================================

-- Add user_id to beans table
ALTER TABLE beans ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Add user_id to templates table
ALTER TABLE templates ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Add user_id to brews table
ALTER TABLE brews ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Add user_id to brew_images table
ALTER TABLE brew_images ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- ========================================
-- 3. Create helper function to get user role
-- ========================================
CREATE OR REPLACE FUNCTION get_user_role(uid UUID)
RETURNS TEXT AS $$
  SELECT role FROM user_roles WHERE user_id = uid;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ========================================
-- 4. Enable Row Level Security on all tables
-- ========================================
ALTER TABLE beans ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE brews ENABLE ROW LEVEL SECURITY;
ALTER TABLE brew_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 5. RLS Policies for beans
-- ========================================

-- Everyone (authenticated) can view all beans
CREATE POLICY "Everyone can view all beans"
  ON beans FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert beans
CREATE POLICY "Admins can insert beans"
  ON beans FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

-- Only admins can update beans
CREATE POLICY "Admins can update beans"
  ON beans FOR UPDATE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- Only admins can delete beans
CREATE POLICY "Admins can delete beans"
  ON beans FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- ========================================
-- 6. RLS Policies for templates
-- ========================================

-- Everyone (authenticated) can view all templates
CREATE POLICY "Everyone can view all templates"
  ON templates FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert templates
CREATE POLICY "Admins can insert templates"
  ON templates FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

-- Only admins can update templates
CREATE POLICY "Admins can update templates"
  ON templates FOR UPDATE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- Only admins can delete templates
CREATE POLICY "Admins can delete templates"
  ON templates FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- ========================================
-- 7. RLS Policies for brews
-- ========================================

-- Everyone (authenticated) can view all brews
CREATE POLICY "Everyone can view all brews"
  ON brews FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert brews
CREATE POLICY "Admins can insert brews"
  ON brews FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

-- Only admins can update brews
CREATE POLICY "Admins can update brews"
  ON brews FOR UPDATE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- Only admins can delete brews
CREATE POLICY "Admins can delete brews"
  ON brews FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- ========================================
-- 8. RLS Policies for brew_images
-- ========================================

-- Everyone (authenticated) can view all images
CREATE POLICY "Everyone can view all brew images"
  ON brew_images FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert images
CREATE POLICY "Admins can insert brew images"
  ON brew_images FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

-- Only admins can delete images
CREATE POLICY "Admins can delete brew images"
  ON brew_images FOR DELETE
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- ========================================
-- 9. RLS Policies for user_roles
-- ========================================

-- Users can view their own role
CREATE POLICY "Users can view own role"
  ON user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Admins can view all roles
CREATE POLICY "Admins can view all roles"
  ON user_roles FOR SELECT
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin');

-- Only admins can manage roles
CREATE POLICY "Admins can manage roles"
  ON user_roles FOR ALL
  TO authenticated
  USING (get_user_role(auth.uid()) = 'admin')
  WITH CHECK (get_user_role(auth.uid()) = 'admin');

-- ========================================
-- 10. Create function to handle new user registration
-- ========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- By default, new users are guests
  -- You can manually promote users to admin via Supabase dashboard
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'guest');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- 11. Data migration: Assign existing data to first admin user
-- ========================================
-- Note: After running this migration, you need to:
-- 1. Create your first user via Supabase Auth
-- 2. Manually set that user's role to 'admin' in user_roles table
-- 3. Run the following to assign existing data to that admin:
--
-- UPDATE beans SET user_id = (SELECT user_id FROM user_roles WHERE role = 'admin' LIMIT 1);
-- UPDATE templates SET user_id = (SELECT user_id FROM user_roles WHERE role = 'admin' LIMIT 1);
-- UPDATE brews SET user_id = (SELECT user_id FROM user_roles WHERE role = 'admin' LIMIT 1);
-- UPDATE brew_images SET user_id = (SELECT user_id FROM user_roles WHERE role = 'admin' LIMIT 1);

-- ========================================
-- 12. Storage bucket policies (to be configured in Supabase dashboard)
-- ========================================
-- After running this migration, configure storage bucket 'brew_images' with:
-- 1. Enable RLS on bucket
-- 2. Policy: Authenticated users can read all objects
-- 3. Policy: Only admins can upload/delete objects
-- See: https://supabase.com/docs/guides/storage/security/access-control

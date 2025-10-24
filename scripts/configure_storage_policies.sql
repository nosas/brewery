-- Storage Bucket RLS Policies for brew_images bucket
-- Run this in Supabase Studio SQL Editor

-- ========================================
-- 1. Enable RLS on the storage bucket
-- ========================================
-- Note: This is done via the Supabase Dashboard UI
-- Go to Storage → brew_images → Policies → Enable RLS

-- ========================================
-- 2. Create storage policies
-- ========================================

-- Policy 1: All authenticated users can read/view all images
CREATE POLICY "Authenticated users can view all images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'brew_images');

-- Policy 2: Only admins can upload images
CREATE POLICY "Admins can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'brew_images' AND
  (SELECT role FROM user_roles WHERE user_id = auth.uid()) = 'admin'
);

-- Policy 3: Only admins can update/replace images
CREATE POLICY "Admins can update images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'brew_images' AND
  (SELECT role FROM user_roles WHERE user_id = auth.uid()) = 'admin'
);

-- Policy 4: Only admins can delete images
CREATE POLICY "Admins can delete images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'brew_images' AND
  (SELECT role FROM user_roles WHERE user_id = auth.uid()) = 'admin'
);

-- ========================================
-- 3. Verify policies were created
-- ========================================
SELECT
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects';

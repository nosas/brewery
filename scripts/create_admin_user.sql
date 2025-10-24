-- Create admin user directly in the database
-- Run this in Supabase Studio SQL Editor

-- Step 1: Create the user in auth.users
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@brewery.local',
  crypt('password123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Step 2: Get the user ID and promote to admin
UPDATE user_roles
SET role = 'admin'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local');

-- Step 3: Assign existing data to admin user
UPDATE beans
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local');

UPDATE templates
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local');

UPDATE brews
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local');

UPDATE brew_images
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local');

-- Show the created user
SELECT id, email, created_at, email_confirmed_at
FROM auth.users
WHERE email = 'admin@brewery.local';

-- Show the user role
SELECT user_id, role
FROM user_roles
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local');

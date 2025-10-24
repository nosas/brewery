# Authentication Setup Guide

This guide walks you through setting up authentication for the Brewery app, including role-based access control (admin vs guest).

## Overview

The authentication system provides:
- **Email/password authentication** via Supabase Auth
- **Role-based access control**:
  - **Admin**: Can create and manage brews, beans, and templates
  - **Guest**: Read-only access to all data
- **Row Level Security (RLS)** policies protecting all database tables
- **Session management** with automatic auth state handling
- **Protected routes** - all pages require authentication

## Prerequisites

- Supabase project already created
- Database schema already deployed (beans, templates, brews, brew_images tables)
- Supabase environment variables set in `.env`:
  - `PUBLIC_SUPABASE_URL`
  - `PUBLIC_SUPABASE_ANON_KEY`

## Step 1: Install Required Dependencies

```bash
npm install @supabase/ssr
```

## Step 2: Run the Authentication Migration

The migration adds:
- `user_roles` table for managing roles
- `user_id` columns to all existing tables
- Row Level Security policies
- Automatic new user handling

### Option A: Using Supabase CLI (Local Development)

```bash
npx supabase db push
```

### Option B: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `supabase/migrations/20241024000001_add_authentication.sql` (in project root)
4. Paste and run the SQL

## Step 3: Enable Email Authentication in Supabase

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Enable **Email** provider
3. Configure settings:
   - **Enable email confirmations**: OFF (for faster development)
   - **Secure email change**: ON
   - **Secure password change**: ON

### Optional: Configure Email Templates

1. Go to **Authentication** → **Email Templates**
2. Customize the emails for:
   - Confirmation email (if enabled)
   - Password reset
   - Email change confirmation

## Step 4: Create Your First Admin User

### Method 1: Via Supabase Dashboard

1. Go to **Authentication** → **Users**
2. Click **Add user** → **Create new user**
3. Enter your email and password
4. Click **Create user**
5. Copy the user ID that was created

### Method 2: Via Sign-up in App (Then Manually Promote)

1. Start your dev server: `npm run dev`
2. Visit `http://localhost:5173`
3. You'll be redirected to `/login`
4. Sign up with your email/password
5. Go to Supabase dashboard → **Authentication** → **Users**
6. Find your user and copy the ID

## Step 5: Promote Your User to Admin

By default, all new users are created as **guests**. You need to manually promote your first user to admin.

1. Go to **Table Editor** → **user_roles** in Supabase dashboard
2. Find the row with your `user_id`
3. Change `role` from `guest` to `admin`
4. Click **Save**

### Or via SQL Editor:

```sql
-- Replace YOUR_USER_ID with your actual user ID
UPDATE user_roles
SET role = 'admin'
WHERE user_id = 'YOUR_USER_ID';
```

## Step 6: Assign Existing Data to Admin User

If you have existing brews, beans, and templates from development, assign them to your admin user:

```sql
-- Replace YOUR_USER_ID with your actual user ID
UPDATE beans
SET user_id = 'YOUR_USER_ID';

UPDATE templates
SET user_id = 'YOUR_USER_ID';

UPDATE brews
SET user_id = 'YOUR_USER_ID';

UPDATE brew_images
SET user_id = 'YOUR_USER_ID';
```

## Step 7: Configure Storage Bucket Security

### Enable RLS on Storage Bucket

1. Go to **Storage** → **brew_images** in Supabase dashboard
2. Click **Policies**
3. Enable **RLS** on the bucket

### Add Storage Policies

Click **New Policy** and add these policies:

#### Policy 1: Authenticated users can read all images
```sql
-- Name: Authenticated users can read images
-- Allowed operation: SELECT
-- Target roles: authenticated

CREATE POLICY "Authenticated users can read images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'brew_images');
```

#### Policy 2: Admins can upload images
```sql
-- Name: Admins can upload images
-- Allowed operation: INSERT
-- Target roles: authenticated

CREATE POLICY "Admins can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'brew_images' AND
  (SELECT role FROM user_roles WHERE user_id = auth.uid()) = 'admin'
);
```

#### Policy 3: Admins can delete images
```sql
-- Name: Admins can delete images
-- Allowed operation: DELETE
-- Target roles: authenticated

CREATE POLICY "Admins can delete images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'brew_images' AND
  (SELECT role FROM user_roles WHERE user_id = auth.uid()) = 'admin'
);
```

## Step 8: Test Authentication

### Start Development Server

```bash
npm run dev
```

### Test Login Flow

1. Visit `http://localhost:5173`
2. You should be redirected to `/login`
3. Login with your admin credentials
4. You should see:
   - **Admin badge** in the header
   - **New Brew button** visible (admin only)
   - **Logout button** in navigation

### Test Admin Permissions

Try creating a new brew, bean, or template - should work!

### Test Guest Permissions

1. Create a second user account (via Supabase dashboard or signup)
2. Leave them as "guest" role
3. Login with that account
4. You should see:
   - **Guest badge** in the header
   - **No "New Brew" button** (hidden for guests)
   - Can view all brews/beans/templates
   - Cannot create/edit/delete anything

## Step 9: Deploy to Production

### Push Database Changes

If using Supabase CLI:
```bash
npx supabase db push --linked
```

If using dashboard: Run the migration SQL in production database

### Update Environment Variables

1. Go to your Vercel project (or hosting provider)
2. Add environment variables:
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`
3. Redeploy

### Create Production Admin User

Repeat Steps 4-5 in your production Supabase project

## Troubleshooting

### "User not found" after login
- Check that the migration ran successfully
- Verify `user_roles` table exists and has your user

### "Permission denied" errors
- Check RLS policies are enabled
- Verify your user has correct role in `user_roles`
- Check `user_id` is set on all data rows

### Can't create brews/beans as admin
- Verify role is exactly `'admin'` (not 'Admin' or 'ADMIN')
- Check SQL: `SELECT role FROM user_roles WHERE user_id = auth.uid()`

### Redirecting to login in infinite loop
- Check browser console for errors
- Verify session cookies are being set (check Network tab)
- Try clearing cookies and logging in again

## Managing Users

### Add New Guest User

1. Create user via Supabase dashboard (they'll auto-get guest role)
2. Send them credentials
3. They can login immediately with read-only access

### Promote Guest to Admin

```sql
UPDATE user_roles
SET role = 'admin'
WHERE user_id = 'THEIR_USER_ID';
```

### Demote Admin to Guest

```sql
UPDATE user_roles
SET role = 'guest'
WHERE user_id = 'THEIR_USER_ID';
```

## Security Best Practices

✅ **Do:**
- Use strong passwords for admin accounts
- Regularly review user list and remove unused accounts
- Keep Supabase dashboard credentials secure
- Enable MFA on your Supabase account

❌ **Don't:**
- Share admin credentials
- Disable RLS policies
- Store credentials in code or git
- Use the same password across accounts

## Next Steps

- Implement image compression (see Phase 5.3 in IMPLEMENTATION_PLAN.md)
- Add password reset flow
- Consider adding magic link authentication
- Set up email notifications for new user signups

# SQL Helper Scripts

This directory contains SQL scripts for database setup and troubleshooting. These are meant to be run in **Supabase Studio SQL Editor** (http://127.0.0.1:54323 for local, or your production dashboard).

## Setup Scripts

### `create_admin_user.sql`
**When to use**: After running migrations, to create your first admin user

Creates an admin user directly in the auth.users table and promotes them to admin role. Useful when the Supabase dashboard user creation fails.

**Usage**:
1. Open Supabase Studio SQL Editor
2. Copy and paste this script
3. Run it
4. Login with: `admin@brewery.local` / `password123`

---

### `configure_storage_policies.sql`
**When to use**: After enabling RLS on the brew_images storage bucket

Adds Row Level Security policies to the storage bucket:
- All authenticated users can view images
- Only admins can upload/update/delete images

**Usage**:
1. In Supabase dashboard: Storage → brew_images → Policies → Enable RLS
2. Open SQL Editor
3. Run this script

---

## Troubleshooting Scripts

### `fix_seed_data.sql`
**When to use**: When seed data has NULL user_id values after adding authentication

Assigns all existing beans/templates/brews to the admin user.

**Usage**:
1. Run after adding authentication
2. Updates all rows with NULL user_id

---

### `fix_rls_policies.sql`
**When to use**: When you need to update RLS policies to allow all users to view all data

Drops old restrictive policies and creates new ones where:
- Everyone can SELECT (view) all data
- Only admins can INSERT/UPDATE/DELETE

**Usage**:
Run in SQL Editor to update policies

---

### `debug_database.sql`
**When to use**: When troubleshooting authentication or RLS issues

Provides diagnostic information:
- Data counts (total rows)
- user_id status (NULL vs set)
- Current RLS policies
- Current user and their role

**Usage**:
Run in SQL Editor to see database state and diagnose issues

---

## Important Notes

- **Local Development**: Run these against http://127.0.0.1:54323
- **Production**: Run these in your production Supabase dashboard
- **Migrations vs Scripts**:
  - Migrations (in `supabase/migrations/`) are version-controlled schema changes
  - Scripts (here) are one-time helpers for setup/troubleshooting
- **Never commit**: Database passwords, production credentials, or sensitive data

---

## Script Execution Order for Fresh Setup

1. Run migrations (automatic via `npx supabase db reset` or manual in dashboard)
2. `create_admin_user.sql` - Create your first admin
3. `configure_storage_policies.sql` - Secure the storage bucket
4. (Optional) `fix_seed_data.sql` - If seed data has NULL user_id

---

## When You Don't Need These

If you're deploying to production with zero existing data:
- You won't need `fix_seed_data.sql` (no data to fix)
- You won't need `fix_rls_policies.sql` (migration has correct policies)
- You might still need `create_admin_user.sql` if dashboard user creation fails
- You definitely need `configure_storage_policies.sql` (bucket policies must be set)

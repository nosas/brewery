# Production Deployment Guide

This guide walks you through deploying the Brewery app to production (Vercel + Supabase Cloud).

## Prerequisites

- [x] All Phase 5 authentication features implemented and tested locally
- [x] Local testing complete (admin and guest roles work correctly)
- [x] Supabase Cloud project created
- [x] Vercel account created

## Deployment Checklist

### Phase 1: Database Setup (Supabase Cloud)

#### 1.1: Create Production Supabase Project

If you haven't already:

1. Go to <https://supabase.com/dashboard>
2. Click "New project"
3. Choose organization
4. Set project name: `brewery-production` (or your choice)
5. Set database password (SAVE THIS SECURELY)
6. Choose region closest to you
7. Wait for provisioning (~2 minutes)

#### 1.2: Get Production Credentials

1. In your Supabase project, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)
3. Save these - you'll need them for Vercel

#### 1.3: Run Database Migrations

**IMPORTANT**: Only migrations are run, NOT seed.sql (seed data is local-only)

**Option A: Via Supabase Dashboard (Recommended)**

1. Go to **SQL Editor** in your production Supabase project
2. For each migration file in `supabase/migrations/`, run them in order:
   - `20241022000001_initial_schema.sql`
   - `20241022000002_add_blend_details.sql`
   - `20241024000001_add_authentication.sql`
3. Click "Run" for each one
4. Verify no errors

**Option B: Via Supabase CLI**

```bash
# Link to production project
npx supabase link --project-ref YOUR_PROJECT_REF

# Push migrations
npx supabase db push
```

#### 1.4: Configure Storage Bucket

1. Go to **Storage** in Supabase dashboard
2. Create bucket named `brew_images`:
   - Public bucket: **No** (we'll use RLS)
   - File size limit: **5MB**
   - Allowed MIME types: `image/jpeg, image/png, image/webp`
3. Click **Policies** tab
4. **Enable RLS**
5. Run the storage policies SQL (see `configure_storage_policies.sql`)

#### 1.5: Enable Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure settings:
   - **Confirm email**: OFF (for easier onboarding)
   - **Secure email change**: ON
   - **Secure password change**: ON
4. Set **Site URL** to your production URL (e.g., `https://brewery.vercel.app`)
5. Add **Redirect URLs**:
   - `https://brewery.vercel.app/auth/callback`
   - `http://localhost:5173/auth/callback` (for local testing)

#### 1.6: Create Your Admin User

1. Go to **Authentication** → **Users**
2. Click **Add user** → **Create new user**
3. Enter your email and password
4. **Auto Confirm User**: ✅ Check this
5. Click **Create user**
6. **Copy the User ID**

#### 1.7: Set Admin Role

1. Go to **Table Editor** → **user_roles**
2. Find your user (should be only one row with role='guest')
3. Change `role` from `guest` to `admin`
4. Save

**Verify**:

```sql
SELECT email, role
FROM auth.users u
JOIN user_roles r ON u.id = r.user_id;
```

You should see your email with role='admin'.

---

### Phase 2: Frontend Deployment (Vercel)

#### 2.1: Push Code to GitHub

If not already done:

```bash
git push origin main
```

#### 2.2: Create Vercel Project

1. Go to <https://vercel.com/new>
2. Import your GitHub repository
3. Configure project:
   - **Framework Preset**: SvelteKit
   - **Root Directory**: `./` (leave default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.svelte-kit` (default)

#### 2.3: Add Environment Variables

In Vercel project settings → **Environment Variables**, add:

| Name | Value | Source |
|------|-------|--------|
| `PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | From Step 1.2 |
| `PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` (your anon key) | From Step 1.2 |

**IMPORTANT**:

- Use production Supabase values, NOT local values
- Do NOT add `SUPABASE_SERVICE_ROLE_KEY` to Vercel (security risk)

#### 2.4: Deploy

1. Click **Deploy**
2. Wait for build to complete (~2-3 minutes)
3. Vercel will give you a URL (e.g., `https://brewery.vercel.app`)
4. Click the URL to visit your app

---

### Phase 3: Post-Deployment Configuration

#### 3.1: Update Supabase Redirect URLs

Now that you have your production URL:

1. Go to Supabase **Authentication** → **URL Configuration**
2. Update **Site URL**: `https://your-vercel-url.vercel.app`
3. Add to **Redirect URLs**:
   - `https://your-vercel-url.vercel.app/auth/callback`

#### 3.2: Test Authentication Flow

1. Visit your production URL
2. You should be redirected to `/login`
3. Login with your admin credentials
4. Verify you see:
   - Admin badge in header
   - "New Brew" button visible
   - Can create beans/brews/templates
5. **Create a test brew** to verify everything works

#### 3.3: Create Guest User (Optional)

If you want to test guest access:

1. Go to Supabase **Authentication** → **Users**
2. Create a second user
3. Leave their role as 'guest' in `user_roles` table
4. Login as that user
5. Verify they can view but not create/edit

---

## Seed Data Safety

**Question**: Will seed data be deployed to production?

**Answer**: NO - seed data is 100% safe and will NOT be deployed.

**Why**:

- `supabase/seed.sql` is ONLY executed during `npx supabase db reset` (local development command)
- Production deployment methods (dashboard, `db push`) only run migration files
- Migrations are in `supabase/migrations/*.sql`
- Seed data stays in your local development environment

**Double-check**:
After production deployment, run this query in your production database:

```sql
SELECT COUNT(*) FROM beans;
SELECT COUNT(*) FROM templates;
SELECT COUNT(*) FROM brews;
```

All should return `0` (unless you've created data as admin).

---

## Production Deployment Verification

After deployment, verify these items:

### Security ✅

- [ ] Can only access app when authenticated
- [ ] Guests cannot create/edit/delete data
- [ ] Admins can do everything
- [ ] Storage bucket requires authentication
- [ ] RLS policies enforced on all tables

### Functionality ✅

- [ ] Can log in with admin credentials
- [ ] Can create beans, templates, brews
- [ ] Can upload images (compressed automatically)
- [ ] Can view analytics
- [ ] Can export CSV
- [ ] Logout works correctly

### Performance ✅

- [ ] Page loads in <2 seconds on mobile 4G
- [ ] Images load quickly (compressed to ~300KB)
- [ ] Forms submit in <1 second
- [ ] No console errors in browser DevTools

### Mobile ✅

- [ ] Test on iOS Safari
- [ ] Test on Chrome Android
- [ ] Touch targets are large enough (44px minimum)
- [ ] No horizontal scrolling
- [ ] Image upload works from camera

---

## Ongoing Maintenance

### Adding New Users

**Admins**:

1. Create user in Supabase **Authentication** → **Users**
2. Set their role to 'admin' in `user_roles` table

**Guests**:

1. Create user in Supabase **Authentication** → **Users**
2. Role automatically set to 'guest' (default)

### Database Backups

Supabase automatically backs up your database daily (free tier = 7 days retention).

**Manual backup**:

1. Go to **Database** → **Backups**
2. Click "Backup now"

### Monitoring

**Check regularly**:

- Supabase dashboard for errors
- Vercel deployment logs
- Storage usage (Settings → Usage)
- Database usage (Settings → Usage)

**Storage warnings**:

- Free tier: 1GB storage
- With compression: ~3,300 photos capacity
- Check usage in Supabase dashboard
- You'll get email at 80% capacity

---

## Rollback Plan

If something goes wrong:

### Rollback Code (Vercel)

1. Go to Vercel project → **Deployments**
2. Find previous working deployment
3. Click "..." → **Promote to Production**

### Rollback Database (Supabase)

1. Go to **Database** → **Backups**
2. Find backup before changes
3. Click **Restore**

**IMPORTANT**: Database rollbacks will lose data created after the backup!

---

## Common Issues

### Issue: "User not found" error after login

**Solution**: Run the authentication migration, create user, set role to admin

### Issue: Can't see any data

**Solution**: Check RLS policies are correct, verify using authenticated client

### Issue: Image upload fails

**Solution**: Check storage bucket RLS policies, verify bucket name is 'brew_images'

### Issue: Infinite redirect loop

**Solution**: Clear cookies, check redirect URLs in Supabase auth settings

### Issue: Build fails on Vercel

**Solution**: Check build logs, ensure all dependencies in package.json, verify environment variables

---

## What NOT to Deploy

These files/folders are automatically ignored (in `.gitignore`):

- ❌ `node_modules/` - Dependencies (installed during build)
- ❌ `.env` - Local environment variables
- ❌ `.svelte-kit/` - Build output
- ❌ `.supabase/` - Local Supabase data
- ❌ `build/` - Production build output
- ❌ `*.log` - Log files
- ❌ `.DS_Store` - macOS files

**Never commit**:

- Database passwords
- Service role keys
- Production API keys
- Personal data

---

## Success Criteria

You're ready for production when:

- ✅ Authentication works on production
- ✅ Can login as admin
- ✅ Can create a test brew end-to-end
- ✅ Images upload and compress correctly
- ✅ Analytics page shows data
- ✅ Mobile testing complete
- ✅ No seed data in production database
- ✅ Storage bucket secured
- ✅ All RLS policies active

---

## Next Steps After Deployment

1. **Start logging real brews!** (not test data)
2. Monitor for any issues in first week
3. Invite guest users if desired
4. Review analytics after 2-3 weeks of data
5. Consider Phase 4 enhancements (if needed)

---

## Support Resources

- **Supabase Docs**: <https://supabase.com/docs>
- **Vercel Docs**: <https://vercel.com/docs>
- **SvelteKit Docs**: <https://kit.svelte.dev/docs>
- **Local setup**: See `AUTHENTICATION_SETUP.md`
- **Project overview**: See `CLAUDE.md`

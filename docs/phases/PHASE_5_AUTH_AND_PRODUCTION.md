# Phase 5: Authentication & Production Preparation

## Overview

Phase 5 prepares the app for production use with real data. This phase is **MANDATORY** before using the app for actual daily brew logging.

**Current Status:** App works perfectly with test data but is publicly accessible (no authentication).

**Goal:** Secure the app and optimize for long-term production use.

## Why Phase 5 is Critical

### Security Issues (Current State)
- ❌ Anyone with the URL can read/write data
- ❌ No user accounts or authentication
- ❌ All data is public
- ❌ Storage bucket is publicly writable
- ❌ No data isolation

**Result:** DO NOT use current app for real brew logging!

### Storage Issues (Current State)
- ❌ Images stored at full resolution (2-5MB each)
- ❌ 1GB free tier = ~200-500 images
- ❌ At 2 photos/day = 30-75 days before limit

**With compression (Phase 5):**
- ✅ Images compressed to 200-500KB (80-90% savings)
- ✅ 1GB free tier = 2000-5000 images
- ✅ At 2 photos/day = 3-7 years before limit!

---

## Phase 5 Requirements

### 5.1: Authentication

**Implement Supabase Auth:**
- Email magic link OR email/password
- User signup/login flow
- Session management
- Logout functionality

**User Flow:**
1. Visit app → Redirect to login if not authenticated
2. Sign up with email
3. Login → Access to personal data only
4. All brew logs, beans, templates are user-specific

### 5.2: Row Level Security (RLS)

**Secure Database:**
- Enable RLS on all tables (beans, templates, brews, brew_images)
- Policies: Users can only access their own data
- Add user_id column to all tables
- Migrate existing test data (or delete)

**RLS Policies Example:**
```sql
-- Users can only see their own beans
CREATE POLICY "Users can view own beans"
ON beans FOR SELECT
USING (auth.uid() = user_id);

-- Users can only insert their own beans
CREATE POLICY "Users can insert own beans"
ON beans FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Similar for templates, brews, brew_images
```

### 5.3: Secure Storage

**Storage Bucket Security:**
- Remove public write access
- Add user-specific paths: `{user_id}/{brew_id}/image.jpg`
- RLS policies on storage.objects
- Only authenticated users can upload
- Users can only access their own images

### 5.4: Image Compression

**Client-Side Compression (Recommended):**

**Library:** browser-image-compression
- Compresses before upload (saves bandwidth too!)
- Maintains aspect ratio
- Preserves EXIF data (optional)
- Works on mobile

**Compression Settings:**
```javascript
const options = {
  maxSizeMB: 0.5,              // Target 500KB max
  maxWidthOrHeight: 1920,      // Max dimension
  useWebWorker: true,          // Don't block UI
  fileType: 'image/webp'       // WebP for best compression
};

const compressedFile = await imageCompression(imageFile, options);
```

**Results:**
- iPhone photo: 3MB → 300KB (90% reduction)
- Quality: Visually identical
- Format: WebP (better than JPEG)
- Speed: <2 seconds on mobile

**Alternative: Server-Side Compression**
- Use Supabase Transform API
- Automatic resizing/compression
- Simpler but less control
- Still charges storage for originals

**Recommendation:** Client-side (browser-image-compression)
- Better user experience
- Saves bandwidth on upload
- More storage efficient
- Free tier lasts years

---

## Implementation Checklist

### Phase 5.1: Authentication (1 day)

- [ ] Install @supabase/auth-helpers-sveltekit
- [ ] Create /auth/login page
- [ ] Create /auth/signup page
- [ ] Create /auth/callback page (for magic links)
- [ ] Add login/logout to navigation
- [ ] Implement session middleware (hooks.server.ts)
- [ ] Redirect unauthenticated users to login
- [ ] Test signup and login flows

### Phase 5.2: Row Level Security (1 day)

- [ ] Add user_id column to all tables
- [ ] Create migration for user_id columns
- [ ] Enable RLS on all tables
- [ ] Create RLS policies (SELECT, INSERT, UPDATE, DELETE)
- [ ] Update all queries to filter by user_id
- [ ] Test data isolation (create test users)
- [ ] Migrate or delete test data

### Phase 5.3: Secure Storage (0.5 days)

- [ ] Update storage bucket policies
- [ ] Remove public write access
- [ ] Add user_id to storage paths
- [ ] Update image upload to use user-specific paths
- [ ] Update RLS policies on storage.objects
- [ ] Test image upload with auth

### Phase 5.4: Image Compression (0.5 days)

- [ ] Install browser-image-compression
- [ ] Add compression to ImageUpload component
- [ ] Compress before upload (client-side)
- [ ] Convert to WebP format
- [ ] Add compression progress indicator
- [ ] Test on mobile (camera photos)
- [ ] Verify compression ratio (aim for 80-90%)
- [ ] Update documentation with compression specs

### Total Estimate: 3 days

---

## Production Deployment Checklist

**After Phase 5 Complete:**

### Supabase Cloud Setup
- [ ] Create Supabase Cloud project
- [ ] Run all migrations on cloud database
- [ ] Configure storage bucket with RLS
- [ ] Set up authentication providers
- [ ] Copy environment variables
- [ ] Test authentication flows
- [ ] Verify RLS policies work

### Vercel Deployment
- [ ] Connect GitHub repo to Vercel
- [ ] Configure environment variables (Supabase Cloud URLs/keys)
- [ ] Set up automatic deployments on push
- [ ] Configure custom domain (optional)
- [ ] Test production build locally
- [ ] Deploy to production
- [ ] Smoke test all features on production

### Post-Deployment
- [ ] Test signup/login on mobile
- [ ] Upload test images (verify compression)
- [ ] Log test brews end-to-end
- [ ] Verify data isolation between test accounts
- [ ] Monitor Supabase storage usage
- [ ] Set up error monitoring (optional: Sentry)

---

## Storage Calculations

### Without Compression (Current)
```
Average iPhone photo: 3MB
Photos per brew: 2 (brew + grind)
Daily brews: 1.5
Monthly photos: 90
Yearly photos: 1080
Storage needed per year: 3MB × 1080 = 3.24GB

Supabase free tier: 1GB
Breaks after: ~4 months ❌
```

### With Compression (Phase 5.4)
```
Compressed photo: 300KB (90% reduction)
Photos per brew: 2
Daily brews: 1.5
Monthly photos: 90
Yearly photos: 1080
Storage needed per year: 300KB × 1080 = 324MB

Supabase free tier: 1GB
Breaks after: ~3 years ✅
```

**80-90% storage savings = 7.5x longer before hitting limits!**

---

## Security Considerations

### Current State (Phases 1-4)
**Risk Level: HIGH** for real data
- Public access = anyone can delete your brews
- No backups (only cloud database)
- No user isolation

**Acceptable for:** Testing, development, demo
**NOT acceptable for:** Real daily logging

### After Phase 5
**Risk Level: LOW** for real data
- Authentication required
- RLS enforces data isolation
- Regular Supabase backups
- Secure storage

**Acceptable for:** Production daily use

---

## Migration Strategy

### Test Data Handling

**Option A: Delete all test data**
- Simplest approach
- Start fresh with real brews
- Loses seed data examples

**Option B: Assign test data to your user**
- Update all records with your user_id
- Keep test data for reference
- Can archive/delete later

**Option C: Create demo user**
- Test data belongs to demo@example.com
- Your real data separate
- Good for showing friends

**Recommendation:** Option A (delete test data)

### Migration Script
```sql
-- Option A: Delete test data
DELETE FROM brew_images;
DELETE FROM brews;
DELETE FROM templates;
DELETE FROM beans;

-- Option B: Assign to your user (run after signup)
UPDATE beans SET user_id = 'YOUR_USER_ID';
UPDATE templates SET user_id = 'YOUR_USER_ID';
UPDATE brews SET user_id = 'YOUR_USER_ID';
UPDATE brew_images SET user_id = 'YOUR_USER_ID';
```

---

## Cost Considerations

### Supabase Free Tier Limits
- Database: 500MB (plenty for text data)
- Storage: 1GB (need compression!)
- Bandwidth: 5GB/month (compression helps!)
- Authentication: Unlimited users

### With Compression
- 1GB storage = ~3 years at 2 photos/day
- Bandwidth: Compressed uploads save egress
- Database: Brew logs are tiny (~1KB each)

### Paid Tier ($25/month)
- 8GB storage = 25+ years
- 50GB bandwidth
- Only needed if heavy image usage

**Recommendation:** Free tier sufficient with compression

---

## Next Steps

1. **Review this plan**
2. **Decide on Phase 5 implementation timing:**
   - Now (before using app)
   - After testing current features
   - After collecting some test data
3. **Implement Phase 5 features**
4. **Deploy to production**
5. **Start logging real brews!**

**Estimated total time to production: 3 days of Phase 5 work**

---

## Alternative: Skip Phase 5 for Personal Use

**If you're the only user and don't care about public access:**
- Could deploy as-is (no auth)
- Add compression only
- Keep costs down
- Simpler deployment

**Risks:**
- Anyone with URL can see/modify data
- No data privacy
- Could be scraped/spammed

**Not recommended** but technically possible.

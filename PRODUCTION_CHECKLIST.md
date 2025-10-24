# Production Deployment Checklist

Use this checklist to ensure Phase 5 is complete and the app is ready for production deployment.

## Pre-Deployment Requirements

### Phase 5 Implementation ✅

- [x] Authentication system implemented
- [x] Role-based access control (admin/guest)
- [x] Row Level Security (RLS) policies on all tables
- [x] Storage bucket security configured
- [x] Image compression integrated
- [x] All routes use authenticated Supabase client
- [x] Admin checks on all create/update/delete actions
- [x] Session management in layouts
- [x] Login/logout flows working

### Local Testing ✅

- [x] Can login as admin locally
- [x] Can create beans/brews/templates as admin
- [x] Can view all data as guest
- [x] Guests blocked from create/edit/delete
- [x] Image upload works with compression
- [x] Scatter plot navigation works
- [x] No seed data visible (fresh production DB)
- [x] All forms validate correctly
- [x] Logout works and redirects to login

### Code Quality ✅

- [x] No console errors in browser DevTools
- [x] TypeScript type checking passes (`npm run check`)
- [x] Build succeeds (`npm run build`)
- [x] All sensitive data in environment variables (not committed)
- [x] `.env` in `.gitignore`
- [x] Latest code committed to Git

---

## Deployment Steps

### Step 1: Supabase Cloud Setup

- [ ] Production Supabase project created
- [ ] Database migrations run (3 migration files)
- [ ] Storage bucket `brew_images` created
- [ ] Storage bucket RLS enabled and policies added
- [ ] Email authentication enabled
- [ ] Site URL and redirect URLs configured
- [ ] Admin user created
- [ ] Admin user role set to 'admin' in user_roles table

### Step 2: Vercel Deployment

- [ ] Code pushed to GitHub (main branch)
- [ ] Vercel project created and linked to GitHub repo
- [ ] Environment variables added to Vercel:
  - [ ] `PUBLIC_SUPABASE_URL`
  - [ ] `PUBLIC_SUPABASE_ANON_KEY`
- [ ] Initial deployment successful
- [ ] Production URL obtained

### Step 3: Post-Deployment Configuration

- [ ] Supabase Site URL updated to production Vercel URL
- [ ] Supabase redirect URL added for production
- [ ] Automatic deployments enabled (GitHub → Vercel)

---

## Post-Deployment Verification

### Critical Tests (Do These First!)

Visit your production URL and test:

- [ ] **Redirects to login** when not authenticated
- [ ] **Can login** with admin credentials
- [ ] **Shows admin badge** after login
- [ ] **Can create a test bean**
- [ ] **Can create a test brew**
- [ ] **Can upload a test photo** (verify compression works)
- [ ] **Can view analytics** page
- [ ] **Logout works** and redirects to login

### Security Tests

- [ ] **Open incognito window** → Should redirect to login immediately
- [ ] **Login as guest** (if created) → Cannot see "New Brew" button
- [ ] **Try accessing `/beans/new` as guest** → Redirects away
- [ ] **View existing data as guest** → Works (read-only)
- [ ] **Check database** → No seed data present (should be empty or only your test data)

### Performance Tests

- [ ] **Initial page load** <2 seconds (test on mobile 4G)
- [ ] **Image upload** completes in <10 seconds
- [ ] **Analytics page** loads in <3 seconds
- [ ] **Form submission** <1 second

### Mobile Tests

Test on actual devices (not just DevTools):

- [ ] **iOS Safari** - Login, create brew, upload photo
- [ ] **Chrome Android** - Login, create brew, upload photo
- [ ] **Touch targets** are easy to tap (44px minimum)
- [ ] **No horizontal scrolling** on any page
- [ ] **Forms don't zoom** on input focus (16px font size minimum)

---

## Rollback Plan

If critical issues found:

### Rollback Code
```bash
# In Vercel dashboard
1. Go to Deployments
2. Find previous working deployment
3. Click "..." → Promote to Production
```

### Rollback Database
**WARNING**: This will lose data created after the backup!

```bash
# In Supabase dashboard
1. Go to Database → Backups
2. Select backup point
3. Click Restore
```

---

## Known Safe Behaviors

These are expected and normal:

✅ **No data on first production visit** - Database is empty until you create data
✅ **Seed data only in local dev** - `supabase/seed.sql` never runs in production
✅ **Image compression reduces quality slightly** - This is intentional for storage savings
✅ **Guests see all brews** - Everyone sees all data, only admins can modify

---

## Post-Launch Monitoring

### First Week

Monitor daily:
- Vercel deployment logs for errors
- Supabase logs for failed queries
- Storage usage (should grow slowly with compression)
- Any user-reported issues

### First Month

Check weekly:
- Storage usage trend (ensure compression is working)
- Database usage (should be minimal)
- Any performance issues on mobile
- Analytics accuracy

---

## When to Consider Upgrading

You'll need paid plans if:

### Supabase ($25/month)
- Storage > 1GB (with compression, ~3,300 photos)
- Database > 500MB (very unlikely for single user)
- Bandwidth > 2GB/month (also very unlikely)

### Vercel ($20/month)
- Team features needed
- Bandwidth > 100GB/month (extremely unlikely)
- Want custom domain

**For single-user coffee logging**: Free tier is sufficient indefinitely!

---

## Success! 🎉

Once all items are checked:

✅ **Phase 5 Complete**
✅ **Production Ready**
✅ **Start Logging Real Brews!**

You can now use the app daily for your coffee logging with:
- Secure authentication
- Role-based access control
- Optimized image storage
- Full analytics
- Export capabilities

---

## Getting Help

If you encounter issues:

1. Check browser console for errors
2. Check Vercel deployment logs
3. Check Supabase logs (Database → Logs)
4. Review `AUTHENTICATION_SETUP.md`
5. Review `PRODUCTION_DEPLOYMENT.md`

## Future Enhancements

After using in production for 2-3 months, consider:

- Password reset flow
- Magic link authentication (instead of password)
- User management UI (instead of Supabase dashboard)
- Email notifications
- PWA features (offline support)
- Multi-brew method support (beyond V60)

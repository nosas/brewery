# Implementation Plan: Brewery Coffee Logging App

## Overview

This document provides a high-level implementation roadmap that correlates technical implementation phases with user stories. It defines the order of development, dependencies between features, and success milestones.

**Development Philosophy**: Build vertically (complete features end-to-end) rather than horizontally (all backends, then all frontends). Each phase should deliver working, testable functionality.

---

## Phase 0: Foundation & Setup

**Goal**: Establish development environment and foundational infrastructure

**Duration Estimate**: 1-2 days

### Tasks

1. **Project Initialization**
   - Initialize SvelteKit project with TypeScript
   - Configure Tailwind CSS
   - Set up project structure (routes, components, lib)
   - Configure TypeScript strict mode
   - Set up Git repository

2. **Supabase Setup**
   - Create Supabase project
   - Run database migrations (create schema)
   - Configure storage bucket for images
   - Set up environment variables
   - Generate TypeScript types from schema

3. **Core Infrastructure**
   - Create Supabase client (`lib/supabase.ts`)
   - Create base layout component (`+layout.svelte`)
   - Set up Tailwind configuration (mobile-first)
   - Create utility functions (`lib/utils.ts`)
   - Define TypeScript types (`lib/types.ts`)

4. **Deployment Setup**
   - Connect GitHub repository to Vercel
   - Configure environment variables in Vercel
   - Set up automatic deployments
   - Test deployment pipeline

### Deliverables
- [ ] SvelteKit app runs locally
- [ ] Supabase database accessible
- [ ] App deploys to Vercel
- [ ] Basic layout/navigation shell visible

### User Stories Enabled
None directly - this is foundational infrastructure

---

## Phase 1: Core Data Entry (MVP Critical Path)

**Goal**: Enable complete brew logging workflow from mobile device

**Duration Estimate**: 5-7 days

**Priority**: HIGHEST - This is the core value proposition

### Phase 1.1: Bean Management Foundation

**Why First**: Beans are required for brew logging, so must be implemented first

#### Tasks
1. Create beans database table (migration already exists)
2. Create `/beans` page with list view
3. Create `/beans/new` page with add bean form
4. Implement server-side form action for bean creation
5. Create `BeanCard` component for list display
6. Implement bean detail view
7. Add basic form validation

#### User Stories Covered
- **Story 2.1: Add New Coffee Beans** (P0) ✓

#### Acceptance Test
- [ ] Can add a new bean with name and roast level
- [ ] Bean appears in beans list
- [ ] Form validates required fields
- [ ] Mobile-friendly form layout

---

### Phase 1.2: Template Management Foundation

**Why Next**: Templates streamline daily logging, critical for speed goal

#### Tasks
1. Create templates database table
2. Create `/templates` page with list view
3. Create `/templates/new` page with template form
4. Implement server-side form action for template creation
5. Create `TemplateCard` component
6. Load beans for template association
7. Implement template pre-filling logic

#### User Stories Covered
- **Story 3.1: Create Brew Template** (P0) ✓

#### Acceptance Test
- [ ] Can create template with name and parameters
- [ ] Can optionally associate template with bean
- [ ] Template appears in templates list
- [ ] Form takes <60 seconds to complete

---

### Phase 1.3: Quick Brew Logging (Draft Creation)

**Why Next**: Core daily workflow - enables draft brew creation

#### Tasks
1. Create brews database table
2. Create home page (`/+page.svelte`) with brew list
3. Create `/brews/new` page with quick log form
4. Implement `TemplateSelector` component with pre-fill logic
5. Implement bean dropdown selector
6. Create number inputs for weights, grind, times
7. Implement server-side form action to save draft brew
8. Create `BrewCard` component with draft badge
9. Add form validation (client + server)
10. Optimize form for mobile (large inputs, minimal fields)

#### User Stories Covered
- **Story 3.3: Select Template When Starting Brew** (P0) ✓
- **Story 1.1: Start a Quick Brew Log** (P0) ✓
- **Story 4.1: View Brew History** (P0 - partial)

#### Acceptance Test
- [ ] Can select template and see pre-filled values
- [ ] Can select bean from dropdown
- [ ] Can enter grind, coffee weight, water weight
- [ ] Can save draft in <30 seconds
- [ ] Draft appears in home list with "DRAFT" badge
- [ ] Redirects to home after saving

---

### Phase 1.4: Brew Enhancement (Ratings & Completion)

**Why Next**: Completes the two-step workflow

#### Tasks
1. Create `/brews/[id]` detail/edit page
2. Load brew with related bean and template data
3. Create `RatingSlider` component (1-5 scale, mobile-optimized)
4. Implement 4 rating inputs (sweetness, acidity, body, aftertaste)
5. Add notes textarea
6. Implement "Mark Complete" functionality (sets `is_draft=false`)
7. Calculate and display average rating
8. Update `BrewCard` to show ratings for completed brews
9. Add edit capability for all brew fields

#### User Stories Covered
- **Story 1.2: Complete Draft with Ratings** (P0) ✓
- **Story 1.3: Edit Existing Brew** (P1) ✓
- **Story 4.1: View Brew History** (P0 - complete)

#### Acceptance Test
- [ ] Can tap draft brew to open detail view
- [ ] Can add 4 ratings (1-5 scale) with large touch targets
- [ ] Can add notes
- [ ] Can mark complete in <45 seconds
- [ ] Completed brew shows average rating in list
- [ ] Can edit any brew field and save changes

---

### Phase 1.5: Bean Archive & Management

**Why Next**: Keeps bean list manageable as user accumulates beans

#### Tasks
1. Add archive functionality to bean detail view
2. Filter beans list to hide archived by default
3. Add toggle to show/hide archived beans
4. Prevent deletion of beans with associated brews (DB constraint)
5. Add bean detail view with full information

#### User Stories Covered
- **Story 2.2: View and Archive Beans** (P1) ✓

#### Acceptance Test
- [ ] Can archive bean from detail view
- [ ] Archived beans hidden from selectors
- [ ] Can view archived beans via toggle
- [ ] Cannot delete bean referenced by brews

---

### Phase 1 Milestone: Minimum Viable Product (MVP)

**Success Criteria**:
- [ ] User can add beans
- [ ] User can create templates
- [ ] User can log complete brew in <90 seconds (quick + enhance)
- [ ] User can view brew history with drafts highlighted
- [ ] All P0 user stories complete
- [ ] App deployed and accessible on mobile
- [ ] Tested on iOS Safari and Chrome Android

**User Value**: Can systematically log every brew with minimal friction

---

## Phase 2: Search, Filter & Discoverability

**Goal**: Enable users to find and compare specific brews for manual analysis

**Duration Estimate**: 3-4 days

**Priority**: HIGH - Needed for the analysis workflow (3-4x monthly)

### Phase 2.1: Brew Filtering

#### Tasks
1. Create filter UI component (drawer or collapsible panel)
2. Implement filters:
   - Bean selector (multi-select)
   - Date range picker
   - Minimum rating threshold
   - Template selector
   - Draft status toggle
3. Add filter logic to home page data loading
4. Display active filter count
5. Add "Clear Filters" button
6. Persist filter state in URL params or session

#### User Stories Covered
- **Story 4.2: Filter Brews** (P1) ✓

#### Acceptance Test
- [ ] Can filter by bean, date, rating, template, draft status
- [ ] Filters apply immediately or on "Apply" click
- [ ] Shows count of filtered results
- [ ] Can clear all filters
- [ ] Filter state persists during session

---

### Phase 2.2: Experiment Tracking

#### Tasks
1. Add experiment fields to brew form (toggle + name + variables)
2. Add experiment badge to `BrewCard`
3. Add experiment filter to brew history
4. Display experiment info in brew detail view
5. Style experiment indicator for visual distinction

#### User Stories Covered
- **Story 5.1: Mark Brew as Experiment** (P1) ✓

#### Acceptance Test
- [ ] Can toggle experiment mode on brew form
- [ ] Can enter experiment name and variables
- [ ] Experiment brews have visual indicator
- [ ] Can filter to show only experiments
- [ ] Experiment data saved and displayed

---

### Phase 2 Milestone: Analysis-Ready

**Success Criteria**:
- [ ] User can filter brews by any combination of criteria
- [ ] User can identify experiment brews
- [ ] User can manually analyze patterns (e.g., "all brews with Bean X rated >4")
- [ ] All P1 user stories complete

**User Value**: Can perform 3-4x monthly analysis sessions effectively

---

## Phase 3: Enhanced Features & Polish

**Goal**: Add nice-to-have features that enhance but aren't critical to core workflow

**Duration Estimate**: 3-5 days

**Priority**: MEDIUM - Improve UX but not essential for MVP

### Phase 3.1: Template from Brew

#### Tasks
1. Add "Save as Template" button to brew detail page
2. Create template form pre-filled with brew data
3. Implement save action
4. Add success feedback and navigation

#### User Stories Covered
- **Story 3.2: Create Template from Existing Brew** (P2) ✓

#### Acceptance Test
- [ ] Button appears on brew detail page
- [ ] Template form pre-fills from brew
- [ ] Can edit before saving
- [ ] New template appears in list
- [ ] Original brew unchanged

---

### Phase 3.2: Text Search

#### Tasks
1. Add search input to home page
2. Implement search in backend (search bean name, notes, experiment name)
3. Debounce search input
4. Combine search with existing filters
5. Add clear search button

#### User Stories Covered
- **Story 4.3: Search Brews** (P2) ✓

#### Acceptance Test
- [ ] Search box on home page
- [ ] Searches bean name, notes, experiment name
- [ ] Results update as user types (debounced)
- [ ] Can combine with filters
- [ ] Clear button visible when search active

---

### Phase 3.3: Image Upload

#### Tasks
1. Configure Supabase Storage bucket (public read)
2. Create `ImageUpload` component
3. Add image upload to brew detail/edit page
4. Implement client-side validation (size, type)
5. Upload to Supabase Storage
6. Insert URL to `brew_images` table
7. Display thumbnails in brew detail
8. Add image type selector (brew/grind photo)
9. Implement image deletion
10. Add full-size image viewer (lightbox)

#### User Stories Covered
- **Story 6.1: Add Photos to Brew Log** (P2) ✓

#### Acceptance Test
- [ ] Can select image from device
- [ ] Can choose image type
- [ ] Image uploads successfully (<5MB, jpg/png/webp)
- [ ] Thumbnail appears in brew detail
- [ ] Can tap for full-size view
- [ ] Can delete image
- [ ] Multiple images per brew supported

---

### Phase 3.4: Experiment Comparison View

#### Tasks
1. Create `/experiments` page
2. Group brews by experiment name
3. Display side-by-side comparison of experiment brews
4. Show parameter differences and ratings
5. Add "Add brew to experiment" functionality

#### User Stories Covered
- **Story 5.2: View Related Experiments** (P2) ✓

#### Acceptance Test
- [ ] Experiments page groups by name
- [ ] Shows all brews in each experiment
- [ ] Parameters and ratings compared side-by-side
- [ ] Can add new brew to existing experiment

---

### Phase 3 Milestone: Feature Complete MVP

**Success Criteria**:
- [ ] All P2 user stories complete
- [ ] Image uploads working on mobile
- [ ] Text search and filters work together
- [ ] Experiment comparison enables systematic testing
- [ ] App feels polished and complete

**User Value**: Full-featured logging and analysis tool

---

## Phase 4: Analytics & Insights (Post-MVP)

**Goal**: Automated data analysis to replace manual pattern identification

**Duration Estimate**: 5-7 days

**Priority**: MEDIUM - Useful enhancement after MVP validation

**Note**: Implement after validating MVP with regular usage (2-3 months)

### Phase 4.1: Basic Visualizations

#### Tasks
1. Install charting library (Chart.js or Recharts)
2. Create `/analytics` page
3. Implement charts:
   - Rating over time (line chart)
   - Grind size vs rating (scatter plot)
   - Bean comparison (bar chart)
   - Ratings by template (bar chart)
4. Add date range selector for charts
5. Make charts mobile-responsive

#### User Stories
New stories needed - not currently defined

#### Acceptance Test
- [ ] Charts display accurately with test data
- [ ] Charts responsive on mobile
- [ ] Date range filtering works
- [ ] Can identify trends visually

---

### Phase 4.2: Statistical Analysis

#### Tasks
1. Calculate correlations (grind vs rating, ratio vs rating, etc.)
2. Display correlation matrix
3. Identify "best" parameters per bean
4. Show improvement trends over time
5. Calculate brew success rate by template

#### User Stories
New stories needed - not currently defined

#### Acceptance Test
- [ ] Correlations calculated correctly
- [ ] Statistical significance indicated
- [ ] Best parameters per bean identified
- [ ] Trends show improvement over time

---

### Phase 4.3: Recommendations Engine (Stretch Goal)

#### Tasks
1. Build recommendation logic based on historical data
2. Suggest optimal grind size for new beans
3. Recommend similar beans based on ratings
4. Suggest recipe adjustments
5. (Optional) Integrate ML model for advanced predictions

#### User Stories
New stories needed - not currently defined

#### Acceptance Test
- [ ] Recommendations based on sufficient data
- [ ] Suggestions improve over time with more data
- [ ] Recommendations are actionable

---

### Phase 4 Milestone: Analytics Complete

**Success Criteria**:
- [ ] Basic charts implemented and working
- [ ] Statistical analysis provides insights
- [ ] Can identify optimal parameters per bean
- [ ] Analytics support data-driven brewing improvements

**User Value**: Automated insights replace manual analysis

---

## Phase 5: Authentication & Security (MANDATORY PRE-PRODUCTION)

**Goal**: Secure the application for production deployment with real user data

**Duration Estimate**: 1-2 days

**Priority**: CRITICAL - Must complete before production deployment with real data

**When to implement**: After all features are complete and tested with sample data, before switching to daily production use

### Why After All Features?
- Allows maximum development speed during Phases 1-4
- Simplifies testing and debugging with test data
- Auth adds complexity that can slow down iteration
- Once all features work, adding auth is straightforward

### Why Before Production?
- **MANDATORY** for protecting personal brew data
- Currently anyone with URL can read/write all data
- Prevents accidental or malicious data corruption
- Required for long-term daily use with real brew logs

### Phase 5.1: Supabase Authentication Setup

#### Tasks
1. **Configure Supabase Auth**
   - Enable email authentication in Supabase dashboard
   - Choose auth method: Magic Link (recommended) or Email + Password
   - Configure email templates (optional customization)
   - Set up allowed redirect URLs for localhost and production

2. **Database Schema Updates**
   - Add `user_id UUID REFERENCES auth.users(id)` to all tables
   - Create migration to add user_id columns
   - Backfill existing data with single user ID (for MVP data migration)

3. **Row Level Security (RLS) Policies**
   - Enable RLS on `beans`, `templates`, `brews`, `brew_images` tables
   - Create policies for each table:
     - SELECT: `auth.uid() = user_id`
     - INSERT: `auth.uid() = user_id`
     - UPDATE: `auth.uid() = user_id`
     - DELETE: `auth.uid() = user_id`

#### SQL Migration
```sql
-- Migration: add_authentication.sql

-- Add user_id columns
ALTER TABLE beans ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid();
ALTER TABLE templates ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid();
ALTER TABLE brews ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid();
ALTER TABLE brew_images ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid();

-- Enable RLS
ALTER TABLE beans ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE brews ENABLE ROW LEVEL SECURITY;
ALTER TABLE brew_images ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for beans
CREATE POLICY "Users can manage own beans" ON beans
  FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for templates
CREATE POLICY "Users can manage own templates" ON templates
  FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for brews
CREATE POLICY "Users can manage own brews" ON brews
  FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for brew_images
CREATE POLICY "Users can manage own brew_images" ON brew_images
  FOR ALL USING (auth.uid() = user_id);
```

### Phase 5.2: Authentication UI Implementation

#### Tasks
1. **Create Auth Routes**
   - Create `/login` page with email input form
   - Create `/auth/callback/+server.ts` for handling auth redirects
   - Add logout button to app layout/header

2. **Auth Components**
   - Create `LoginForm.svelte` component
   - Add auth state indicator in header (show logged-in email)
   - Add loading states for auth operations

3. **Session Management**
   - Update `src/lib/supabase.ts` to handle auth session
   - Create `+layout.server.ts` to check auth on all routes
   - Redirect unauthenticated users to `/login`
   - Handle session refresh automatically

4. **Protected Routes**
   - Add auth check to all page `+page.server.ts` load functions
   - Return 401/redirect if not authenticated
   - Allow only `/login` and `/auth/callback` for unauthenticated users

#### User Stories Covered
- **New Story**: As a user, I want my brew data to be private and secure

#### Acceptance Test
- [ ] Can sign up with email (magic link or password)
- [ ] Can log in with existing account
- [ ] Can log out and session is cleared
- [ ] Cannot access app pages without authentication
- [ ] Can only see my own brews, beans, templates
- [ ] Auth persists across browser sessions
- [ ] Auth works on mobile Safari and Chrome Android

### Phase 5.3: Storage Security & Optimization

#### Tasks
1. **Configure Storage Bucket Policies**
   - Enable RLS on `brew_images` storage bucket
   - Create policy: only authenticated users can upload
   - Create policy: users can only access their own images

2. **Update Image Upload Logic**
   - Modify upload path to include user_id: `{user_id}/{brew_id}/{filename}`
   - Update image URLs to use authenticated storage access
   - Test image upload/display with auth

3. **Image Optimization (Storage Saving)**
   - Implement client-side image compression before upload
   - Use browser Canvas API to resize images to max 1920px width
   - Compress to WebP format (90% quality) for ~80% size reduction
   - Add compression toggle for "Save original quality" option
   - Show estimated storage usage in user profile

#### Storage Optimization Strategy

**Problem**: iPhone photos are typically 2-4MB each in HEIC/JPEG format
- 1GB free tier = ~250-500 photos maximum
- Heavy user could hit limit in 6-12 months

**Solution**: Multi-layered optimization
1. **Client-side compression** (before upload):
   - Resize to max 1920x1080 (sufficient for mobile viewing)
   - Convert to WebP format
   - Target: 200-400KB per image (~80-90% reduction)
   - Result: 1GB = 2,500-5,000 photos

2. **Progressive enhancement**:
   - Default: Auto-compress (save storage)
   - Option: "Keep original quality" checkbox for important photos
   - Batch compression for existing photos (migration tool)

3. **Future fallback** (if needed):
   - Monitor storage usage in app
   - Warn at 80% capacity
   - Offer upgrade path to Supabase paid tier ($25/month = 100GB)
   - Alternative: Cloudflare R2 integration (10GB free, then $0.015/GB)

#### Code Example: Image Compression Utility
```typescript
// src/lib/utils/imageCompression.ts

export async function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.9
): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      let { width, height } = img;

      // Calculate new dimensions maintaining aspect ratio
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name.replace(/\.\w+$/, '.webp'), {
              type: 'image/webp',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          } else {
            reject(new Error('Compression failed'));
          }
        },
        'image/webp',
        quality
      );
    };

    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
```

#### Acceptance Test
- [ ] Storage bucket requires authentication
- [ ] Users can only access their own images
- [ ] Images compressed before upload (200-400KB typical)
- [ ] Original vs compressed quality acceptable for brew photos
- [ ] Option to disable compression for specific photos
- [ ] Storage usage displayed to user

### Phase 5 Milestone: Production-Ready Application

**Success Criteria**:
- [ ] Authentication fully implemented and tested
- [ ] All data protected by RLS policies
- [ ] Storage secured and optimized
- [ ] Cannot access other users' data
- [ ] Image compression reduces storage by 80%+
- [ ] Auth works seamlessly on mobile
- [ ] Ready for daily production use

**User Value**: Secure, private coffee logging with optimized storage

**Storage Estimate After Optimization**:
- Compressed photos: ~300KB average
- 1GB free tier = ~3,300 photos
- At 2 photos/day = 4.5 years of free storage
- At 5 photos/day = 1.8 years of free storage

---

## User Story Mapping by Phase

### Phase 0: Foundation
- None (infrastructure only)

### Phase 1: Core Data Entry
- **P0 Stories** (Must Have - 6 stories):
  - ✓ Story 2.1: Add New Coffee Beans
  - ✓ Story 3.1: Create Brew Template
  - ✓ Story 3.3: Select Template When Starting Brew
  - ✓ Story 1.1: Start a Quick Brew Log
  - ✓ Story 1.2: Complete Draft with Ratings
  - ✓ Story 4.1: View Brew History

- **P1 Stories** (Should Have - 2 stories):
  - ✓ Story 1.3: Edit Existing Brew
  - ✓ Story 2.2: View and Archive Beans

**Total: 8 stories**

### Phase 2: Search & Filter
- **P1 Stories** (Should Have - 2 stories):
  - ✓ Story 4.2: Filter Brews
  - ✓ Story 5.1: Mark Brew as Experiment

**Total: 2 stories**

### Phase 3: Enhanced Features
- **P2 Stories** (Nice to Have - 4 stories):
  - ✓ Story 3.2: Create Template from Existing Brew
  - ✓ Story 4.3: Search Brews
  - ✓ Story 5.2: View Related Experiments
  - ✓ Story 6.1: Add Photos to Brew Log

**Total: 4 stories**

### Phase 4: Analytics
- Future stories (not yet defined)

---

## Dependencies & Critical Path

### Critical Path (Must complete in order)
```
Phase 0 (Foundation)
    ↓
Phase 1.1 (Beans) → Phase 1.2 (Templates) → Phase 1.3 (Quick Log) → Phase 1.4 (Ratings)
    ↓
Phase 1.5 (Bean Archive)
    ↓
Phase 2.1 (Filtering) + Phase 2.2 (Experiments) [Can be parallel]
    ↓
Phase 3.x (All Phase 3 tasks can be done in any order)
    ↓
Phase 4.x (Future - order TBD)
```

### Key Dependencies

1. **Beans before Brews**: Cannot log brews without beans in database
2. **Templates before Quick Log**: Template selector requires templates to exist
3. **Quick Log before Ratings**: Must have brews to add ratings to
4. **Brew History before Filtering**: Need brews to display before filtering them
5. **Brews before Images**: Images attach to brews, so brews must exist first

### Parallelization Opportunities

- Phase 2.1 and 2.2 can be developed in parallel (independent features)
- All Phase 3 tasks are independent and can be done in any order
- Non-functional requirements (performance, mobile UX) should be addressed throughout, not as separate phase

---

## Testing Strategy by Phase

### Phase 1 Testing
- **Manual**: Test complete brew logging workflow end-to-end on mobile
- **Focus**: Form submission, data persistence, navigation flow
- **Devices**: iOS Safari, Chrome Android
- **Performance**: Measure form completion time (<90 seconds goal)

### Phase 2 Testing
- **Manual**: Test all filter combinations
- **Focus**: Filter logic, experiment tagging
- **Data**: Create diverse test data (multiple beans, ratings, experiments)

### Phase 3 Testing
- **Manual**: Image upload on mobile (camera + photo library)
- **Focus**: Image handling, search functionality
- **Edge Cases**: Large images, multiple formats, slow connections

### Phase 4 Testing
- **Manual**: Verify chart accuracy with known data
- **Focus**: Data visualization correctness
- **Performance**: Chart rendering on mobile

---

## Risk Mitigation

### Risk 1: Supabase Setup Complexity
- **Mitigation**: Follow Supabase docs carefully, use CLI for migrations
- **Fallback**: Use Supabase dashboard for initial setup if CLI issues

### Risk 2: Mobile Performance Issues
- **Mitigation**: Test on real devices early and often, optimize images
- **Fallback**: Reduce image sizes, implement lazy loading

### Risk 3: Form UX Not Fast Enough
- **Mitigation**: User testing after Phase 1.3, iterate on form design
- **Fallback**: Simplify form fields, improve auto-fill logic

### Risk 4: Scope Creep
- **Mitigation**: Stick to defined user stories, defer P2 features if needed
- **Fallback**: Ship Phase 1+2 as MVP, add Phase 3 later

---

## Success Metrics by Phase

### Phase 1 Success
- All P0 + critical P1 stories complete
- User can log 5 brews end-to-end without errors
- Average brew log time <90 seconds
- App deployed and accessible

### Phase 2 Success
- All P1 stories complete
- User can filter to find specific brews in <10 seconds
- Experiment tracking enables systematic testing

### Phase 3 Success
- All P2 stories complete
- Image upload works reliably on mobile
- App feels polished and feature-complete

### Phase 4 Success
- User gains insights without manual analysis
- Charts load in <2 seconds
- Recommendations improve brew quality

---

## Development Timeline Estimate

| Phase | Duration | Cumulative | Deliverable |
|-------|----------|------------|-------------|
| Phase 0: Foundation | 1-2 days | 2 days | Working dev environment + deployment |
| Phase 1.1: Beans | 1 day | 3 days | Can add and view beans |
| Phase 1.2: Templates | 1 day | 4 days | Can create and view templates |
| Phase 1.3: Quick Log | 2 days | 6 days | Can log draft brews |
| Phase 1.4: Ratings | 2 days | 8 days | Can complete brews with ratings |
| Phase 1.5: Bean Archive | 0.5 days | 8.5 days | Can archive beans |
| **Phase 1 Milestone** | **~9 days** | | **MVP: Core logging works** |
| Phase 2.1: Filtering | 2 days | 10.5 days | Can filter brews |
| Phase 2.2: Experiments | 1 day | 11.5 days | Can track experiments |
| **Phase 2 Milestone** | **~12 days** | | **Analysis-ready app** |
| Phase 3.1: Template from Brew | 0.5 days | 12 days | Can create template from brew |
| Phase 3.2: Search | 1 day | 13 days | Can search brews |
| Phase 3.3: Images | 2 days | 15 days | Can upload images |
| Phase 3.4: Experiment View | 1 day | 16 days | Can compare experiments |
| **Phase 3 Milestone** | **~16 days** | | **Feature-complete MVP** |
| Phase 4: Analytics | 5-7 days | 21-23 days | Automated insights |
| **Phase 4 Milestone** | **~23 days** | | **Complete feature set** |
| Phase 5: Auth & Security | 1-2 days | 24-25 days | **PRODUCTION-READY** |
| **Phase 5 Milestone** | **~25 days** | | **Secured for production** |

**Total MVP (Phase 1-3)**: ~16 days of development (test with sample data)
**With Analytics (Phase 1-4)**: ~23 days of development (full features, sample data)
**Production-Ready (Phase 1-5)**: ~25 days of development (ready for real brew data)

**Note**: Timeline assumes single developer working full-time. Adjust for part-time or learning curve.

**IMPORTANT**: Do NOT store real brew data until Phase 5 (Authentication) is complete. Phases 1-4 should use test/sample data only.

---

## Next Steps

### Immediate Action Items
1. Review this implementation plan with stakeholder (you!)
2. Confirm tech stack choices (SvelteKit, Supabase, Vercel)
3. Set up development environment (Phase 0)
4. Create initial database schema
5. Begin Phase 1.1 (Bean Management)

### Decision Points

**After Phase 1**:
- Review with user testing (yourself using it daily)
- Decide if ready for Phase 2 or need Phase 1 iteration

**After Phase 2**:
- Evaluate if Phase 3 features are needed or if MVP is sufficient
- Consider shipping Phase 1+2 and deferring Phase 3

**After Phase 3**:
- Validate regular usage (3+ months, 7+ brews/week)
- Only proceed to Phase 4 if validated

### Iteration Strategy

- Ship Phase 1 → Use daily for 2 weeks → Gather feedback → Iterate
- Ship Phase 2 → Use for analysis sessions → Adjust filters → Iterate
- Ship Phase 3 → Test enhanced features → Polish → Iterate
- Ship Phase 4 → Validate insights accuracy → Tune algorithms → Iterate

---

## Appendix: Technical Tasks Checklist

### Phase 0 Checklist
- [ ] Initialize SvelteKit project
- [ ] Configure TypeScript (strict mode)
- [ ] Install and configure Tailwind CSS
- [ ] Create project structure (routes, components, lib)
- [ ] Set up Supabase project
- [ ] Create database schema (SQL migrations)
- [ ] Configure Supabase Storage bucket
- [ ] Create `.env` file with credentials
- [ ] Initialize Git repository
- [ ] Connect to Vercel
- [ ] Test deployment pipeline
- [ ] Create base layout component
- [ ] Create Supabase client utility
- [ ] Set up TypeScript types

### Phase 1 Checklist
- [ ] Bean CRUD operations (create, read, list, archive)
- [ ] Template CRUD operations (create, read, list)
- [ ] Brew create (draft) with template pre-fill
- [ ] Brew read/edit with ratings
- [ ] Brew list view (home page)
- [ ] Components: BeanCard, TemplateCard, BrewCard, RatingSlider, TemplateSelector
- [ ] Form validation (client + server)
- [ ] Mobile-optimized forms
- [ ] Navigation flow (new brew → home → detail → home)
- [ ] Average rating calculation
- [ ] Draft badge styling

### Phase 2 Checklist
- [ ] Filter UI component
- [ ] Filter logic (bean, date, rating, template, draft)
- [ ] URL param or session persistence
- [ ] Experiment toggle and fields
- [ ] Experiment badge styling
- [ ] Experiment filter

### Phase 3 Checklist
- [ ] "Save as Template" button and flow
- [ ] Search input and backend logic
- [ ] Image upload component
- [ ] Supabase Storage integration
- [ ] Image display (thumbnails, full-size)
- [ ] Image deletion
- [ ] Experiment comparison page

### Phase 4 Checklist
- [ ] Install charting library
- [ ] Analytics page route
- [ ] Chart implementations (line, scatter, bar)
- [ ] Statistical calculations
- [ ] Recommendation logic
- [ ] (Optional) ML model integration

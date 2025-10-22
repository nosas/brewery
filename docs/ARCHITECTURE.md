# Technical Architecture: Brewery Coffee Logging App

## Overview
This document defines the technical stack, architecture decisions, and implementation approach for the Brewery app.

## Architecture Decision: Tech Stack

### Selected Stack
- **Frontend Framework**: SvelteKit
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (for images)
- **Hosting**: Vercel
- **Language**: TypeScript

### Rationale

**Why SvelteKit?**
- Simplest modern framework with minimal boilerplate
- Built-in routing, layouts, and form handling
- Excellent performance (small bundle size)
- Server-side rendering (SSR) for fast initial loads
- Great developer experience with easy learning curve
- Best fit for "easiest to deploy and maintain" requirement

**Why Tailwind CSS?**
- Mobile-first utility classes
- Rapid prototyping
- Consistent design system
- Small production bundle (purged unused styles)
- No CSS architecture decisions needed

**Why Supabase?**
- PostgreSQL database (handles relational data well)
- Built-in authentication (if needed later)
- File storage for images included
- Generous free tier
- No backend code required
- Real-time subscriptions available (for future features)
- Auto-generated TypeScript types
- Easy to maintain and deploy

**Why Vercel?**
- One-click SvelteKit deployment
- Automatic HTTPS
- Preview deployments for testing
- Edge network (fast globally)
- Free for personal projects
- Git integration (auto-deploy on push)

### Alternative Approaches Considered

| Approach | Pros | Cons | Decision |
|----------|------|------|----------|
| **Next.js + React** | Larger ecosystem, more examples | More boilerplate, larger bundles, more complex | Rejected - overkill for this app |
| **Vanilla JS + LocalStorage** | Simplest possible, no backend | No sync, no images, limited data | Rejected - needs image support |
| **Firebase instead of Supabase** | Similar ease of use | NoSQL less ideal for relational data, vendor lock-in | Rejected - prefer SQL for structured data |
| **Custom Node.js backend** | Full control | More code to maintain, deployment complexity | Rejected - violates "easiest to maintain" |

## System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────┐
│           User's Mobile Browser              │
│  (iOS Safari, Chrome, Android Browser)       │
└─────────────────┬───────────────────────────┘
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────────┐
│         Vercel Edge Network (CDN)            │
│                                              │
│  ┌────────────────────────────────────────┐ │
│  │   SvelteKit App (SSR + Client)         │ │
│  │   - Server routes (/api/*)             │ │
│  │   - Page components (+page.svelte)     │ │
│  │   - Layouts (+layout.svelte)           │ │
│  └────────────────────────────────────────┘ │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│              Supabase Cloud                  │
│                                              │
│  ┌──────────────────┐  ┌──────────────────┐ │
│  │   PostgreSQL DB  │  │  Storage Buckets │ │
│  │   - beans        │  │  - brew_images   │ │
│  │   - templates    │  │                  │ │
│  │   - brews        │  │                  │ │
│  │   - brew_images  │  │                  │ │
│  └──────────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────┘
```

### Data Flow

**Creating a Brew Log**
1. User opens app → SvelteKit SSR renders page with templates/beans loaded
2. User fills quick log form → Client-side validation
3. User clicks "Save Draft" → POST to Supabase via Supabase client
4. Supabase inserts brew record with `is_draft=true`
5. App returns to home, shows draft indicator

**Enhancing a Brew Log**
1. User taps draft brew → Load brew details from Supabase
2. User adds ratings/notes → Client-side updates
3. User adds photo → Upload to Supabase Storage bucket → Get URL → Insert to `brew_images` table
4. User clicks "Complete" → UPDATE brew set `is_draft=false`
5. App shows in completed history

## Database Schema

### Tables

#### beans
```sql
CREATE TABLE beans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  origin TEXT,
  roast_level TEXT CHECK (roast_level IN ('light', 'medium', 'dark')),
  roaster TEXT,
  roast_date DATE,
  purchase_date DATE,
  blend_composition TEXT,
  notes TEXT,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### templates
```sql
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  bean_id UUID REFERENCES beans(id) ON DELETE SET NULL,
  grind_setting TEXT,
  coffee_weight_grams DECIMAL(5,1),
  water_weight_grams DECIMAL(6,1),
  bloom_time_seconds INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### brews
```sql
CREATE TABLE brews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bean_id UUID NOT NULL REFERENCES beans(id) ON DELETE RESTRICT,
  template_id UUID REFERENCES templates(id) ON DELETE SET NULL,
  brew_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_draft BOOLEAN DEFAULT true,
  grind_setting TEXT NOT NULL,
  coffee_weight_grams DECIMAL(5,1) NOT NULL,
  water_weight_grams DECIMAL(6,1) NOT NULL,
  total_brew_time_seconds INTEGER,
  bloom_time_seconds INTEGER,
  rating_sweetness INTEGER CHECK (rating_sweetness BETWEEN 1 AND 5),
  rating_acidity INTEGER CHECK (rating_acidity BETWEEN 1 AND 5),
  rating_body INTEGER CHECK (rating_body BETWEEN 1 AND 5),
  rating_aftertaste INTEGER CHECK (rating_aftertaste BETWEEN 1 AND 5),
  notes TEXT,
  is_experiment BOOLEAN DEFAULT false,
  experiment_name TEXT,
  experiment_variables TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### brew_images
```sql
CREATE TABLE brew_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brew_id UUID NOT NULL REFERENCES brews(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT CHECK (image_type IN ('brew_photo', 'grind_photo')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Indexes
```sql
-- Optimize common queries
CREATE INDEX idx_brews_brew_date ON brews(brew_date DESC);
CREATE INDEX idx_brews_bean_id ON brews(bean_id);
CREATE INDEX idx_brews_is_draft ON brews(is_draft);
CREATE INDEX idx_brews_template_id ON brews(template_id);
CREATE INDEX idx_brew_images_brew_id ON brew_images(brew_id);
```

### Storage Buckets
- **brew_images**: Public read, authenticated upload (or public upload if no auth)
  - Max file size: 5MB
  - Allowed types: image/jpeg, image/png, image/webp
  - Auto-optimize images on upload

## Application Structure

### Directory Structure
```
brewery/
├── src/
│   ├── routes/
│   │   ├── +page.svelte              # Home (brew history list + draft indicator)
│   │   ├── +page.server.ts           # Load brews, beans, templates
│   │   ├── +layout.svelte            # App shell (header, nav)
│   │   ├── brews/
│   │   │   ├── new/
│   │   │   │   ├── +page.svelte      # Quick log form
│   │   │   │   └── +page.server.ts   # Load templates/beans, handle form
│   │   │   └── [id]/
│   │   │       ├── +page.svelte      # View/edit brew detail
│   │   │       └── +page.server.ts   # Load brew, handle updates
│   │   ├── beans/
│   │   │   ├── +page.svelte          # Bean list
│   │   │   ├── +page.server.ts       # Load beans
│   │   │   └── new/
│   │   │       ├── +page.svelte      # Add bean form
│   │   │       └── +page.server.ts   # Handle bean creation
│   │   └── templates/
│   │       ├── +page.svelte          # Template list
│   │       ├── +page.server.ts       # Load templates
│   │       └── new/
│   │           ├── +page.svelte      # Create template form
│   │           └── +page.server.ts   # Handle template creation
│   ├── lib/
│   │   ├── components/
│   │   │   ├── BrewCard.svelte       # Brew list item
│   │   │   ├── BrewForm.svelte       # Reusable brew form
│   │   │   ├── RatingSlider.svelte   # 1-5 rating input
│   │   │   ├── ImageUpload.svelte    # Image upload component
│   │   │   └── TemplateSelector.svelte
│   │   ├── supabase.ts               # Supabase client setup
│   │   ├── types.ts                  # TypeScript types (auto-generated + custom)
│   │   └── utils.ts                  # Helper functions
│   └── app.css                       # Tailwind imports + global styles
├── static/
│   └── favicon.png
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql    # Database schema
│   └── seed.sql                      # Sample data for testing
├── .env.example                       # Example environment variables
├── .env                               # Local env vars (gitignored)
├── svelte.config.js
├── tailwind.config.js
├── vite.config.ts
├── tsconfig.json
├── package.json
├── PRD.md                             # Product Requirements
├── ARCHITECTURE.md                    # This file
└── CLAUDE.md                          # Claude Code guidance
```

### Key Components

**BrewForm.svelte**
- Props: `initialData` (for templates/editing), `beans`, `templates`
- Emits: `submit` event with brew data
- Features:
  - Template selector dropdown
  - Bean selector dropdown
  - Number inputs with step values (0.1g for coffee/water)
  - Optional fields collapsed by default
  - Validation before submit

**RatingSlider.svelte**
- Props: `label`, `value`, `min`, `max`
- Visual 1-5 scale with large touch targets
- Shows current value prominently
- Updates in real-time

**BrewCard.svelte**
- Props: `brew` object
- Displays: Date, bean name, average rating, key parameters
- Badge for "draft" status
- Tap to navigate to detail view

## Implementation Phases

### Phase 1: Core Data Entry (MVP Priority 1)
**Goal**: Can log brews quickly from mobile

**Tasks**:
1. Set up SvelteKit project with TypeScript
2. Configure Tailwind CSS
3. Set up Supabase project and database
4. Create database migrations (schema)
5. Implement bean management (add/list beans)
6. Implement template management (create/list/select templates)
7. Implement quick log form (new brew with draft save)
8. Implement brew detail view (edit draft, add ratings, complete)
9. Implement home page (list brews, show drafts)
10. Basic mobile responsive design

**Deliverable**: Can log complete brews from phone in <90 seconds

### Phase 2: Search & Filter (MVP Priority 2)
**Goal**: Can find and review specific brews

**Tasks**:
1. Add search/filter UI to home page
2. Implement filters: date range, bean, rating, draft status
3. Add sorting options (date, rating)
4. Implement brew detail edit capability
5. Add "Create template from brew" feature

**Deliverable**: Can find brews by bean type and rating for manual analysis

### Phase 3: Experiments & Images (MVP Priority 3)
**Goal**: Support systematic testing and visual reference

**Tasks**:
1. Add experiment toggle and fields to brew form
2. Add experiment grouping view
3. Implement image upload for brews
4. Add image gallery to brew detail view
5. Configure Supabase storage bucket

**Deliverable**: Can run and track grind size experiments with photos

### Phase 4: Basic Analytics (Post-MVP)
**Goal**: Visual insights from data

**Tasks**:
1. Add charting library (Chart.js or Recharts)
2. Create analytics page
3. Implement charts:
   - Rating over time (line chart)
   - Grind size vs. rating (scatter plot)
   - Bean comparison (bar chart)
4. Add basic statistics (avg rating, best grind per bean)

**Deliverable**: Can see visual trends without manual analysis

## Development Workflow

### Local Development
1. Clone repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and add Supabase credentials
4. Run dev server: `npm run dev`
5. Access at `http://localhost:5173`

### Database Management
1. Local Supabase: Use Supabase CLI for local development (optional)
2. Migrations: Keep SQL files in `supabase/migrations/`
3. Apply migrations via Supabase dashboard or CLI
4. Generate TypeScript types: `npm run types` (uses Supabase CLI)

### Deployment
1. Push to GitHub
2. Connect Vercel to repository
3. Configure environment variables in Vercel dashboard
4. Automatic deployments on push to `main`
5. Preview deployments for PRs

## Key Design Patterns

### Form Handling
- Use SvelteKit form actions (`+page.server.ts`)
- Progressive enhancement (works without JS)
- Client-side validation for instant feedback
- Server-side validation for security

### Data Loading
- Load data in `+page.server.ts` for SSR
- Pass as props to page components
- Client-side Supabase client for real-time updates (if needed)

### State Management
- Minimal global state (most data loaded per-route)
- Use Svelte stores for shared state (e.g., current draft brew)
- Supabase handles persistence

### Image Handling
1. User selects image (ImageUpload component)
2. Validate size/type client-side
3. Upload to Supabase Storage
4. Get public URL
5. Insert URL to `brew_images` table
6. Display in UI

## Performance Considerations

### Mobile Performance
- Code splitting by route (SvelteKit default)
- Lazy load images (native `loading="lazy"`)
- Compress images on upload (Supabase transform API)
- Minimize bundle size (Tailwind purge, Svelte compiler)

### Database Optimization
- Indexes on frequently queried fields
- Limit query results (pagination)
- Use `select` to fetch only needed columns
- Avoid N+1 queries (join beans/templates with brews)

### Caching Strategy
- Vercel edge caching for static assets
- SvelteKit SSR caching (stale-while-revalidate)
- Browser caching for images (long cache headers)

## Security Considerations

### For MVP (No Authentication)
- Public read/write to Supabase (rate limited)
- UUID-based URLs (hard to guess)
- Input validation and sanitization
- File upload size limits
- No sensitive data stored

### For Future (With Authentication)
- Add Supabase auth (email/password or magic link)
- Row Level Security (RLS) policies
- User can only access their own data
- Secure file uploads (user-specific buckets)

## Testing Strategy

### MVP Testing
- Manual testing on iOS Safari and Chrome Android
- Test on real devices, not just browser DevTools
- Focus on form submission and data persistence
- Test offline error handling (graceful failure)

### Post-MVP Testing
- Unit tests for utility functions (Vitest)
- Integration tests for form actions (Playwright)
- Visual regression tests (optional)

## Monitoring & Debugging

- Vercel deployment logs
- Supabase dashboard for database queries
- Browser DevTools for client-side debugging
- Error tracking (Sentry) - optional for post-MVP

## Open Technical Decisions

1. **Image optimization**: Client-side resize before upload or server-side?
   - Recommendation: Use Supabase transform API (server-side)

2. **Grind setting**: Free text or predefined list?
   - Recommendation: Free text for MVP (different grinders), can add presets later

3. **Timer integration**: Built-in timer or manual entry?
   - Recommendation: Manual entry for MVP, timer in Phase 4

4. **Form auto-save**: Save draft on every field change or on explicit save?
   - Recommendation: Explicit save for MVP (simpler, less DB writes)

5. **TypeScript strictness**: Strict mode or lenient?
   - Recommendation: Strict mode (catch errors early)

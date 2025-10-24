# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Brewery** is a mobile-friendly web application for logging and analyzing pourover coffee brews. The goal is to help a coffee enthusiast systematically track brewing parameters (beans, grind size, ratios, timing) and taste outcomes to optimize their coffee through data-driven insights.

**Key Characteristics**:
- **Usage**: Daily data entry (1-2x/day), occasional analysis (3-4x/month)
- **Design Priority**: Fast, smooth mobile logging experience over complex analytics
- **User**: Single user tracking personal coffee experiments with V60 pourover
- **Workflow**: Two-step logging (quick parameters during brew + ratings after tasting)

## Tech Stack

- **Framework**: SvelteKit with TypeScript
- **Styling**: Tailwind CSS (mobile-first)
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (for brew/grind images)
- **Deployment**: Vercel
- **Package Manager**: npm

**Why this stack?** Selected for ease of deployment and maintenance. SvelteKit provides minimal boilerplate, Supabase handles backend without custom code, and Vercel enables one-click deployment.

## Development Commands

### Setup
```bash
npm install                      # Install dependencies
cp .env.example .env            # Create environment file (add Supabase keys)
npm run dev                     # Start dev server (localhost:5173)
```

### Development
```bash
npm run dev                     # Dev server with hot reload
npm run build                   # Production build
npm run preview                 # Preview production build locally
npm run check                   # Type checking (svelte-check)
npm run format                  # Format code (if Prettier configured)
```

### Database
```bash
# Supabase CLI commands (if using local development)
supabase start                  # Start local Supabase
supabase db reset               # Reset local DB
supabase gen types typescript   # Generate TypeScript types from schema
```

### Deployment
Push to `main` branch → Automatic Vercel deployment

## Architecture Overview

### Application Structure
```
src/
├── routes/                    # SvelteKit file-based routing
│   ├── +page.svelte          # Home: brew history list
│   ├── +layout.svelte        # App shell (header, nav)
│   ├── brews/
│   │   ├── new/              # Quick brew log form
│   │   └── [id]/             # Brew detail/edit view
│   ├── beans/                # Bean management
│   └── templates/            # Template management
├── lib/
│   ├── components/           # Reusable Svelte components
│   ├── supabase.ts           # Supabase client
│   ├── types.ts              # TypeScript types
│   └── utils.ts              # Helper functions
└── app.css                   # Tailwind imports + globals
```

### Data Model
The database schema consists of four main tables:

1. **beans**: Coffee bean inventory (origin, roast level, blend composition)
2. **templates**: Saved brew parameter presets for quick reuse
3. **brews**: Core brew logs with parameters and ratings
4. **brew_images**: Photos attached to brews (stored in Supabase Storage)

**Key relationships**:
- `brews.bean_id` → `beans.id` (required, restrict delete)
- `brews.template_id` → `templates.id` (optional, cascade updates)
- `brew_images.brew_id` → `brews.id` (cascade delete)

**Important fields**:
- `brews.is_draft`: Tracks two-step workflow (true until ratings added)
- `brews.is_experiment`: Flags systematic testing brews
- `brews.rating_*`: Four separate 1-5 ratings (sweetness, acidity, body, aftertaste)

See `ARCHITECTURE.md` for complete schema and SQL.

### Core User Workflows

**Daily Brew Logging** (Two-Step Process):
1. **Quick Log**: User opens app → selects template → verifies/adjusts beans, grind, weights → saves as draft (<30 sec)
2. **Enhancement**: After tasting, user opens draft → adds 4 ratings (1-5 scale) → adds optional notes/photos → marks complete (<45 sec)

**Template Usage**:
- Templates pre-fill common parameters (beans, grind, ratios)
- User can have multiple templates (e.g., "Morning V60", "Light Roast Recipe")
- Templates streamline daily entry by remembering proven settings

**Experiment Tracking**:
- Toggle "experiment" mode when testing variables (e.g., grind size comparison)
- Group related brews under experiment name
- Compare results to identify optimal parameters

## Development Patterns

### Form Handling (SvelteKit Best Practice)
- Use `+page.server.ts` for form actions (progressive enhancement)
- Validate on client (instant feedback) AND server (security)
- Return form errors via `fail()` action helper
- Use `enhance` for optimistic UI updates

Example:
```typescript
// +page.server.ts
export const actions = {
  default: async ({ request, locals }) => {
    const data = await request.formData();
    // validate, then insert to Supabase
    const { error } = await supabase.from('brews').insert({...});
    if (error) return fail(400, { error: error.message });
    return { success: true };
  }
};
```

### Data Loading
- Load data in `+page.server.ts` using `load()` function
- Pass to component as `data` prop
- Use Supabase client for queries
- Join related tables to avoid N+1 queries

Example:
```typescript
export async function load() {
  const { data: brews } = await supabase
    .from('brews')
    .select('*, beans(name), templates(name)')
    .order('brew_date', { ascending: false })
    .limit(50);
  return { brews };
}
```

### Image Upload Pattern
1. User selects image via `<input type="file">`
2. Validate size (<5MB) and type (jpg/png/webp) client-side
3. Upload to Supabase Storage: `supabase.storage.from('brew_images').upload(path, file)`
4. Get public URL: `supabase.storage.from('brew_images').getPublicUrl(path)`
5. Insert URL to `brew_images` table with `brew_id` and `image_type`
6. Display using `<img src={url}>` with lazy loading

### Mobile-First Styling
- Use Tailwind mobile-first breakpoints (`sm:`, `md:`, `lg:`)
- Default styles apply to mobile, override for larger screens
- Ensure touch targets ≥44px (Tailwind's default button padding usually sufficient)
- Use `text-base` or larger for readability (16px+)
- Test on actual devices, not just browser DevTools

### Component Organization
- **Pages** (`+page.svelte`): Route-specific logic, fetch data, coordinate components
- **Components** (`lib/components/*.svelte`): Reusable UI elements (BrewCard, RatingSlider, etc.)
- **Layouts** (`+layout.svelte`): Shared app shell (header, nav, footer)

## Key Implementation Notes

### Draft Workflow
- When creating new brew, `is_draft` defaults to `true`
- Draft brews shown prominently on home page (badge or separate section)
- Ratings are optional initially, required to mark complete
- User can mark complete without ratings if desired (though not recommended)

### Template Pre-filling
- When template selected, populate form fields with template values
- User can override any field
- Save `template_id` with brew for tracking which template was used
- This enables analysis like "success rate by template"

### Rating System
- Four separate ratings (sweetness, acidity, body, aftertaste) on 1-5 scale
- Display as large buttons or sliders for easy mobile interaction
- Calculate average rating for list view display
- Store individually for future correlation analysis

### Grind Setting Storage
- Free text field (not dropdown) to support different grinders
- Users may enter numbers (e.g., "15") or names (e.g., "medium-fine")
- Future: Could suggest previously used values for consistency

## Important Constraints

### MVP Scope
The MVP focuses on **data entry perfection**. Advanced analytics come later.

**In Scope for MVP**:
- Quick two-step brew logging
- Bean and template management
- Brew history with filtering (by bean, date, rating)
- Experiment tagging
- Image uploads with compression (to optimize storage)

**Out of Scope for MVP**:
- Charts and visualizations (Phase 4)
- Statistical analysis / ML recommendations
- Multiple brew methods (only V60 for now)
- Water chemistry tracking
- Multi-user support
- Offline support (internet assumed)

### Security & Authentication Timeline

**Development Phases**:
- **Phases 1-4**: Build all features using test/sample data
  - App is publicly accessible (anyone with URL can read/write)
  - DO NOT use for real brew logging during these phases
  - Perfect for testing and feature development

- **Phase 5 (Pre-Production)**: Implement authentication & security
  - Add Supabase Auth (email magic link or password)
  - Implement Row Level Security (RLS) policies
  - Secure storage bucket with user-specific paths
  - Implement image compression (80-90% storage savings)

- **Production**: After Phase 5 only
  - **MANDATORY**: Authentication MUST be complete before real daily use
  - Only then start logging real brews with actual data

**Why this order?**
- Maximizes development speed during Phases 1-4
- Auth complexity doesn't slow down feature iteration
- All features tested and working before adding auth layer
- Image compression prevents storage limit issues (1GB → 4+ years at 2 photos/day)

### Performance Requirements
- Initial page load: <2 seconds on mobile 4G
- Form submission: <1 second
- Works on iOS Safari and Chrome Android
- Responsive down to 320px width

### Data Integrity
- Cannot delete bean if brews reference it (DB constraint)
- Cannot delete brew if images reference it (cascade delete handles cleanup)
- All timestamps use UTC (PostgreSQL `TIMESTAMP WITH TIME ZONE`)
- UUIDs for all primary keys (security through obscurity for URLs)

## Common Development Tasks

### Adding a New Page
1. Create `src/routes/newpage/+page.svelte`
2. Optionally create `+page.server.ts` for data loading
3. Add navigation link in `+layout.svelte`
4. Use Tailwind for styling

### Adding a New Database Field
1. Write SQL migration in `supabase/migrations/`
2. Apply migration via Supabase dashboard or CLI
3. Regenerate TypeScript types: `supabase gen types typescript`
4. Update forms and components to use new field

### Creating a Reusable Component
1. Create `src/lib/components/ComponentName.svelte`
2. Define props using `export let propName: Type`
3. Import in page: `import ComponentName from '$lib/components/ComponentName.svelte'`
4. Use in template: `<ComponentName {propName} />`

### Deploying Changes
1. Commit to Git: `git add . && git commit -m "message"`
2. Push to GitHub: `git push origin main`
3. Vercel auto-deploys (check dashboard for status)
4. Test on production URL

## Testing Strategy

### Manual Testing Checklist
- [ ] Test on iOS Safari (primary target)
- [ ] Test on Chrome Android (secondary target)
- [ ] Test all forms submit correctly
- [ ] Test image upload works
- [ ] Test draft → complete workflow
- [ ] Test template selection pre-fills form
- [ ] Test filtering brew history
- [ ] Verify timestamps display in local timezone
- [ ] Check mobile touch targets are large enough
- [ ] Verify no horizontal scrolling on mobile

### Future Automated Testing
- Unit tests for utilities (Vitest)
- Integration tests for forms (Playwright)
- Visual regression tests (optional)

## Environment Variables

Required in `.env`:
```
PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
PUBLIC_SUPABASE_ANON_KEY=xxxxx
```

For Vercel deployment, add these in project settings → Environment Variables.

## Documentation References

- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)**: Detailed technical architecture, database schema, implementation phases
- **[docs/USER_STORIES.md](./docs/USER_STORIES.md)**: User stories with acceptance criteria, MVP scope prioritization
- **[docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)**: Development roadmap with phases and timelines
- **[docs/setup/LOCAL_DEVELOPMENT.md](./docs/setup/LOCAL_DEVELOPMENT.md)**: Complete guide for local-first development setup
- **[docs/setup/AUTHENTICATION_SETUP.md](./docs/setup/AUTHENTICATION_SETUP.md)**: Step-by-step authentication configuration
- **[docs/setup/PRODUCTION_DEPLOYMENT.md](./docs/setup/PRODUCTION_DEPLOYMENT.md)**: Production deployment guide
- **[docs/setup/PRODUCTION_CHECKLIST.md](./docs/setup/PRODUCTION_CHECKLIST.md)**: Pre-deployment verification checklist

Read these documents when:
- Starting development on a new feature
- Unclear about product requirements
- Need to understand data model relationships
- Planning implementation phases
- Setting up local development environment

## Git Workflow & Commit Guidelines

### Branch Strategy
- **main** - Production-ready code, deployed to Vercel
- Feature branches not required for single-developer project
- Can commit directly to main for MVP development
- Use branches for experimental features if needed

### Commit Message Format

Follow conventional commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks (deps, config, etc.)
- `db`: Database migrations or schema changes

**Examples:**
```
feat(beans): add bean list page with archive filter

- Create /beans route with server load function
- Implement BeanCard component with roast level badge
- Add archive toggle to show/hide archived beans

Closes #12
```

```
db: add initial schema for beans, templates, and brews

- Create migration 20241022000001_initial_schema.sql
- Add beans table with roast_level enum
- Add templates table with bean association
- Add brews table with draft workflow
- Add brew_images table and storage bucket
- Add seed data for testing
```

```
fix(forms): prevent iOS zoom on input focus

Set min font-size to 16px on all form inputs to prevent
iOS Safari from zooming when focusing form fields.
```

### Commit Frequency
- Commit after completing each user story or sub-task
- Commit before making risky changes (easy to revert)
- Commit at end of work session (even if incomplete)
- Use descriptive messages - avoid "WIP" or "updates"

### What to Commit
- Source code (src/)
- Database migrations (supabase/migrations/)
- Configuration files (package.json, svelte.config.js, etc.)
- Documentation (docs/, README.md, CLAUDE.md, etc.)
- Seed data (supabase/seed.sql)

### What NOT to Commit
- node_modules/ (in .gitignore)
- .env files (except .env.example)
- .supabase/ (local Supabase data)
- Build outputs (.svelte-kit/, build/)
- OS files (.DS_Store)
- IDE files (.vscode/, .idea/)
- Logs (*.log)

### Pre-Commit Checklist
- [ ] Code builds without errors (`npm run build`)
- [ ] TypeScript type checks pass (`npm run check`)
- [ ] No sensitive data (API keys, passwords) in code
- [ ] Database migrations tested locally (`npx supabase db reset`)
- [ ] Commit message follows conventional format
- [ ] Related files included in same commit

### Common Workflows

**After completing a feature:**
```bash
git add .
git commit -m "feat(beans): add bean management with CRUD operations"
git push origin main
```

**After database schema change:**
```bash
git add supabase/migrations/
git commit -m "db: add experiment tracking fields to brews table"
git push origin main
```

**After updating documentation:**
```bash
git add docs/ README.md CLAUDE.md
git commit -m "docs: update implementation plan with Phase 2 details"
git push origin main
```

### Deployment
- Vercel auto-deploys on push to main
- Database migrations must be pushed to Supabase separately: `npx supabase db push`
- Test locally before pushing to main
- Check Vercel deployment logs for any build issues

## Tips for Future Claude Instances

1. **Always read PRD.md first** when working on a new feature to understand the "why"
2. **Prioritize mobile UX** - this is a daily-use tool, speed matters
3. **Respect the two-step workflow** - don't force users to complete all fields at once
4. **Keep the quick log fast** - resist adding fields that slow down morning routine
5. **Use templates aggressively** - they're key to the streamlined daily UX
6. **Defer complex analytics** - MVP is about data collection, analysis comes later
7. **Test on real devices** - mobile browser DevTools don't catch all issues
8. **Follow SvelteKit patterns** - use server load functions, form actions, progressive enhancement
9. **Leverage Supabase** - use built-in features (RLS, Storage, real-time) rather than custom code
10. **Reference existing components** - maintain consistency in patterns and styling
11. **Commit frequently** - commit after each completed user story or significant change

# Local Development Guide

## Overview

This project is designed with **local-first development** in mind. While production uses Supabase Cloud and Vercel, the development environment runs entirely locally using Docker and Supabase CLI.

## Benefits of Local-First Architecture

- **No internet required** for development
- **Faster iteration** (no network latency)
- **Free** (no cloud costs during dev)
- **Consistent environments** across team members
- **Easy testing** with seed data
- **Migration safety** (test migrations locally first)
- **Easy to migrate** to different cloud providers or self-hosted

## Architecture: Local vs Production

### Local Development Stack
```
┌─────────────────────────────┐
│   Browser (localhost:5173)  │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│   SvelteKit Dev Server      │
│   (Vite HMR)                │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│   Supabase Local (Docker)               │
│   ├── PostgreSQL (localhost:54322)      │
│   ├── Storage (localhost:54321/storage) │
│   ├── Studio UI (localhost:54323)       │
│   └── API (localhost:54321)             │
└─────────────────────────────────────────┘
```

### Production Stack
```
┌─────────────────────────────┐
│   Browser (your-app.vercel.app) │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│   Vercel Edge Network       │
│   (SvelteKit SSR)           │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│   Supabase Cloud            │
│   (your-project.supabase.co) │
└─────────────────────────────┘
```

## Prerequisites

### Required
- **Node.js** 18+ and npm (or pnpm/yarn)
- **Docker Desktop** (for local Supabase)
- **Supabase CLI** (install via npm or brew)

### Optional
- **Git** (for version control)
- **VS Code** (recommended editor with Svelte extension)

## Initial Setup

### 1. Install Supabase CLI

```bash
# Via npm (recommended)
npm install -g supabase

# Or via Homebrew (macOS)
brew install supabase/tap/supabase

# Verify installation
supabase --version
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Local Supabase

```bash
# Initialize Supabase (first time only)
supabase init

# Start local Supabase stack (PostgreSQL, Storage, Studio, etc.)
supabase start
```

**Important**: The first `supabase start` will download Docker images (~1-2 GB). This takes a few minutes.

**Output** will show:
```
API URL: http://localhost:54321
DB URL: postgresql://postgres:postgres@localhost:54322/postgres
Studio URL: http://localhost:54323
anon key: eyJh... (long JWT token)
service_role key: eyJh... (long JWT token)
```

### 4. Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env
```

Edit `.env` with the values from `supabase start` output:

```bash
# .env
PUBLIC_SUPABASE_URL=http://localhost:54321
PUBLIC_SUPABASE_ANON_KEY=eyJh... # Copy from supabase start output
SUPABASE_SERVICE_ROLE_KEY=eyJh... # Copy from supabase start output (for migrations)
```

### 5. Run Database Migrations

```bash
# Apply all migrations to local database
supabase db reset

# This will:
# - Drop existing database
# - Create fresh schema
# - Run all migrations in supabase/migrations/
# - Run seed data (if exists)
```

### 6. Start Development Server

```bash
npm run dev
```

Open http://localhost:5173

## Daily Development Workflow

### Starting Work

```bash
# 1. Ensure Docker is running
docker ps

# 2. Start Supabase (if not already running)
supabase start

# 3. Start dev server
npm run dev
```

### Stopping Work

```bash
# Stop dev server (Ctrl+C)

# Stop Supabase (optional - can leave running)
supabase stop
```

**Note**: `supabase stop` preserves data. Use `supabase stop --no-backup` to delete data.

## Database Development

### Creating Migrations

```bash
# Create a new migration file
supabase migration new add_user_preferences

# This creates: supabase/migrations/<timestamp>_add_user_preferences.sql
```

Edit the generated SQL file:

```sql
-- supabase/migrations/20241022_add_user_preferences.sql
ALTER TABLE brews ADD COLUMN user_preferences JSONB;
```

Apply the migration:

```bash
supabase db reset  # Resets DB and applies all migrations
# OR
supabase db push   # Applies only new migrations (doesn't reset)
```

### Viewing Local Database

Option 1: **Supabase Studio** (Recommended)
- Open http://localhost:54323
- Visual interface for tables, data, SQL editor

Option 2: **psql** (Command line)
```bash
supabase db psql
```

Option 3: **Any PostgreSQL client**
- Host: localhost
- Port: 54322
- Database: postgres
- User: postgres
- Password: postgres

### Seeding Test Data

Create `supabase/seed.sql`:

```sql
-- Insert test beans
INSERT INTO beans (name, origin, roast_level) VALUES
  ('Ethiopia Yirgacheffe', 'Ethiopia', 'light'),
  ('Colombia Supremo', 'Colombia', 'medium'),
  ('Sumatra Mandheling', 'Indonesia', 'dark');

-- Insert test template
INSERT INTO templates (name, grind_setting, coffee_weight_grams, water_weight_grams) VALUES
  ('Morning V60', '15', 20.0, 320.0);
```

Apply seed data:

```bash
supabase db reset  # Runs seed.sql automatically
```

### Generating TypeScript Types

```bash
# Generate types from local database schema
supabase gen types typescript --local > src/lib/types/supabase.ts
```

Run this after schema changes to keep TypeScript types in sync.

## Storage (Images) Development

### Local Storage Setup

Local Supabase includes storage emulator automatically.

**Storage API**: http://localhost:54321/storage/v1

### Creating Storage Buckets

Via Supabase Studio:
1. Open http://localhost:54323
2. Navigate to Storage
3. Create bucket: `brew_images`
4. Set public/private policies

Or via SQL migration:

```sql
-- supabase/migrations/20241022_create_storage_bucket.sql
INSERT INTO storage.buckets (id, name, public) VALUES ('brew_images', 'brew_images', true);

-- Allow public uploads (for MVP without auth)
CREATE POLICY "Public upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'brew_images');
CREATE POLICY "Public read" ON storage.objects FOR SELECT USING (bucket_id = 'brew_images');
```

### Testing Image Uploads Locally

Images uploaded locally are stored in Docker volumes and persist across restarts.

To clear local storage:

```bash
supabase stop --no-backup
supabase start
```

## Environment-Specific Configuration

### Multi-Environment Strategy

The app uses environment variables to switch between local and production:

**Local** (`.env`):
```bash
PUBLIC_SUPABASE_URL=http://localhost:54321
PUBLIC_SUPABASE_ANON_KEY=<local-anon-key>
```

**Production** (Vercel environment variables):
```bash
PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
PUBLIC_SUPABASE_ANON_KEY=<production-anon-key>
```

SvelteKit automatically uses the correct environment based on where it's running.

### Supabase Client Configuration

The Supabase client (`src/lib/supabase.ts`) uses environment variables:

```typescript
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.PUBLIC_SUPABASE_URL,
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY
)
```

No code changes needed to switch environments!

## Testing Strategy

### Local Testing

1. **Unit tests** (when added): Run against local database
2. **Integration tests**: Use `supabase db reset` for clean state
3. **Manual testing**: Use seed data for consistent scenarios

### Before Deploying to Production

```bash
# 1. Reset local DB to clean state
supabase db reset

# 2. Test all critical workflows end-to-end
# 3. Verify migrations work correctly
# 4. Check seed data (if used in production)
```

## Deployment

### Deploy Database Changes

```bash
# Link local project to Supabase Cloud (first time only)
supabase link --project-ref your-project-ref

# Push local migrations to production
supabase db push

# Generate types from production (optional)
supabase gen types typescript > src/lib/types/supabase.ts
```

### Deploy Application

```bash
# Commit changes
git add .
git commit -m "feat: add new feature"

# Push to GitHub
git push origin main

# Vercel auto-deploys from GitHub
```

## Troubleshooting

### Supabase won't start

```bash
# Check Docker is running
docker ps

# Check for port conflicts
lsof -i :54321
lsof -i :54322
lsof -i :54323

# Reset Supabase
supabase stop
supabase start
```

### Database migrations failing

```bash
# Check migration syntax
cat supabase/migrations/<migration-file>.sql

# Reset and reapply
supabase db reset

# View logs
supabase status
```

### TypeScript type errors

```bash
# Regenerate types from schema
supabase gen types typescript --local > src/lib/types/supabase.ts

# Restart TypeScript server in VS Code
# Cmd+Shift+P -> "TypeScript: Restart TS Server"
```

### Storage upload errors

```bash
# Check bucket exists
supabase storage ls

# Create bucket via Studio: http://localhost:54323
```

## Migration Path to Self-Hosted

If you want to move away from Supabase Cloud:

### Option 1: Self-Hosted Supabase
1. Deploy Supabase stack via Docker Compose
2. Update `PUBLIC_SUPABASE_URL` to your server
3. No code changes needed!

### Option 2: Direct PostgreSQL + Custom Storage
1. Replace `src/lib/supabase.ts` with direct PostgreSQL client
2. Replace storage calls with S3/MinIO/local filesystem
3. Update form actions to use new clients
4. Estimated effort: 2-3 days (most code is abstracted)

### Option 3: SQLite + Local Storage (Single-User)
1. Replace Supabase with better-sqlite3
2. Store images in local filesystem
3. Remove server-side components (runs fully client-side)
4. Estimated effort: 3-5 days

## Useful Commands Reference

```bash
# Supabase
supabase start                          # Start local stack
supabase stop                           # Stop (keeps data)
supabase stop --no-backup               # Stop and delete data
supabase status                         # Show running services
supabase db reset                       # Reset DB + run migrations + seed
supabase db push                        # Push migrations to remote
supabase db diff                        # Show schema differences
supabase migration new <name>           # Create new migration
supabase gen types typescript --local   # Generate TypeScript types
supabase storage ls                     # List storage buckets

# Development
npm run dev                             # Start dev server
npm run build                           # Production build
npm run preview                         # Preview production build
npm run check                           # Type checking

# Database
supabase db psql                        # PostgreSQL CLI
supabase db reset                       # Fresh DB with migrations
```

## Quick Start (TL;DR)

```bash
# 1. Install Supabase CLI
npm install -g supabase

# 2. Install dependencies
npm install

# 3. Start Supabase
supabase start

# 4. Copy environment variables
cp .env.example .env
# Edit .env with values from supabase start output

# 5. Run migrations
supabase db reset

# 6. Start dev server
npm run dev

# 7. Open browser
open http://localhost:5173
```

## Getting Help

- **Supabase Docs**: https://supabase.com/docs/guides/cli
- **SvelteKit Docs**: https://kit.svelte.dev/docs
- **Local Issues**: Check `supabase status` and Docker logs
- **Database Issues**: Use Supabase Studio at http://localhost:54323

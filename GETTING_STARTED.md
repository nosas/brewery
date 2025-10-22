# Getting Started with Brewery

Welcome! This guide will help you get the Brewery coffee logging app up and running locally.

## Prerequisites

Before you begin, ensure you have:

1. **Node.js 18+** installed ([download](https://nodejs.org/))
2. **Docker Desktop** installed and running ([download](https://www.docker.com/products/docker-desktop/))
3. **Git** (optional, for version control)

## Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
npm install
```

This installs all Node.js dependencies including SvelteKit, Tailwind, and Supabase client.

### Step 2: Start Local Database

```bash
npx supabase start
```

**First time?** This will download Docker images (~1-2 GB) and may take 3-5 minutes.

**Output** will show something like:
```
API URL: http://localhost:54321
Studio URL: http://localhost:54323
anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Keep this terminal open or save the output!

### Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and paste the values from Step 2:

```bash
PUBLIC_SUPABASE_URL=http://localhost:54321
PUBLIC_SUPABASE_ANON_KEY=<paste anon key from supabase start>
```

### Step 4: Set Up Database

```bash
npx supabase db reset
```

This creates all tables and loads sample data for testing.

### Step 5: Start Development Server

```bash
npm run dev
```

Open **http://localhost:5173** in your browser!

## What You Should See

✅ Home page with brew history list
✅ Sample brews from seed data
✅ Navigation to beans, templates, and new brew form

## Exploring the App

### View Sample Data

The seed data includes:
- **5 beans** (Ethiopia, Colombia, Sumatra, Kenya, Guatemala)
- **3 templates** (Morning V60, Light Roast V60, Strong Morning Cup)
- **6 brews** (mix of completed and draft brews, including an experiment)

### Supabase Studio

Open **http://localhost:54323** to explore:
- Table Editor: View and edit data
- SQL Editor: Run custom queries
- Storage: Manage image uploads

### Making Changes

1. **Edit code** - Hot module reload updates instantly
2. **Change database schema** - Create new migration file
3. **Reset database** - Run `npx supabase db reset`

## Common Tasks

### Add a New Brew

1. Go to http://localhost:5173
2. Click "New Brew"
3. Select a template
4. Fill in parameters
5. Save as draft
6. Later, add ratings and mark complete

### View Database

- **Supabase Studio**: http://localhost:54323
- **PostgreSQL**: Connect any SQL client to `localhost:54322`

### Stop Development

```bash
# Stop dev server: Ctrl+C

# Stop Supabase (optional - keeps data)
npx supabase stop

# Stop Supabase and delete data
npx supabase stop --no-backup
```

## Next Steps

- **Read [CLAUDE.md](./CLAUDE.md)** for developer guidance
- **Read [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md)** for advanced local dev topics
- **Read [docs/PRD.md](./docs/PRD.md)** to understand product requirements
- **Read [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)** to see development roadmap

## Troubleshooting

### "Docker not running"
Start Docker Desktop and wait for it to fully load, then try `npx supabase start` again.

### "Port already in use"
Another service is using ports 54321-54323. Either stop that service or change Supabase ports in `supabase/config.toml`.

### "Migration failed"
Check the SQL syntax in `supabase/migrations/`. Run `npx supabase db reset` to start fresh.

### Types not found
Generate TypeScript types: `npx supabase gen types typescript --local > src/lib/types/database.ts`

## Development Workflow

```bash
# Daily routine
npx supabase start        # Start database
npm run dev               # Start dev server
# ... make changes ...
npx supabase db reset     # Reset DB if needed
npm run check             # Type check before committing
```

## Ready to Build?

Check the **[docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)** for the development roadmap.

Phase 1 starts with:
1. Bean management (add/list beans)
2. Template management (create/use templates)
3. Quick brew logging (draft creation)
4. Brew enhancement (ratings & completion)

Happy brewing! ☕

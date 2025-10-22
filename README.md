# Brewery - Pour

over Coffee Logging App

A mobile-friendly web application for systematically logging and analyzing pourover coffee brews. Track beans, grind settings, brew parameters, and taste ratings to optimize your coffee through data-driven insights.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start local Supabase (requires Docker)
npx supabase start

# 3. Copy environment variables
cp .env.example .env
# Edit .env with values from supabase start output

# 4. Run database migrations
npx supabase db reset

# 5. Start development server
npm run dev
```

Open http://localhost:5173

## Documentation

- **[CLAUDE.md](./CLAUDE.md)** - Developer guidance for working in this codebase
- **[LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md)** - Complete local development guide
- **[docs/PRD.md](./docs/PRD.md)** - Product requirements and specifications
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - Technical architecture and database schema
- **[docs/USER_STORIES.md](./docs/USER_STORIES.md)** - User stories with acceptance criteria
- **[docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)** - Development roadmap

## Tech Stack

- **Frontend**: SvelteKit + TypeScript
- **Styling**: Tailwind CSS (mobile-first)
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (images)
- **Deployment**: Vercel

## Features (MVP)

- ✅ Quick brew logging (two-step workflow: parameters + ratings)
- ✅ Bean management (track origin, roast level, notes)
- ✅ Template system (save and reuse successful recipes)
- ✅ Brew history with filtering
- ✅ Experiment tracking (systematic parameter testing)
- ✅ Image uploads (brew and grind photos)

## Development

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run check        # TypeScript type checking
```

### Database

```bash
npx supabase start                    # Start local Supabase
npx supabase stop                     # Stop local Supabase
npx supabase db reset                 # Reset DB + run migrations + seed
npx supabase gen types typescript     # Generate TypeScript types
```

## Local-First Development

This project uses **Supabase CLI** for local development. All development happens locally using Docker - no cloud dependencies required.

See [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md) for complete setup instructions.

## Deployment

### Database (Supabase Cloud)

```bash
# Link to Supabase project
npx supabase link --project-ref your-project-ref

# Push migrations to production
npx supabase db push
```

### Application (Vercel)

Push to `main` branch → Automatic deployment

Configure environment variables in Vercel:
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`

## Project Structure

```
brewery/
├── src/
│   ├── routes/              # SvelteKit file-based routing
│   │   ├── +page.svelte     # Home page (brew history)
│   │   ├── +layout.svelte   # Root layout
│   │   └── ...
│   ├── lib/
│   │   ├── components/      # Reusable Svelte components
│   │   ├── types/           # TypeScript type definitions
│   │   ├── supabase.ts      # Supabase client
│   │   └── utils.ts         # Utility functions
│   └── app.css              # Global styles (Tailwind)
├── supabase/
│   ├── migrations/          # Database migrations
│   └── seed.sql             # Sample data for development
├── static/                  # Static assets
└── docs/                    # Documentation
```

## License

Private project - All rights reserved

## Support

For issues or questions, see the documentation in the `docs/` directory or check:
- [SvelteKit Docs](https://kit.svelte.dev/)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

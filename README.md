# CareerFlow

CareerFlow is a premium job application management platform for organizing
applications, interviews, follow-ups, companies, resumes, tasks, and career
analytics. The product is being delivered in implementation phases.

## Current status

Phase 1 is complete:

- Next.js App Router and strict TypeScript foundation
- Premium responsive marketing page
- Dashboard application shell
- Collapsible desktop sidebar and mobile navigation
- Light and dark themes
- Shared design tokens and reusable logo/navigation components
- Placeholder module routes that clearly identify the upcoming phase
- Environment variable template

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- React Hook Form and Zod
- Recharts
- dnd-kit
- Lucide React
- Framer Motion
- Vercel

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Copy `.env.example` to `.env.local`. Supabase credentials are not configured in
the starter and must be supplied before Phase 2 database/auth work:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Never add `SUPABASE_SERVICE_ROLE_KEY` to browser code or a `NEXT_PUBLIC_*`
variable.

## Supabase setup

1. Create a Supabase project.
2. In **Authentication → URL Configuration**, add:
   - `http://localhost:3000/auth/callback`
   - each deployed `https://<domain>/auth/callback`
3. In **SQL Editor**, run:
   `supabase/migrations/202611290001_phase2_auth.sql`
4. Confirm email settings match your local and production domains.
5. Restart Next.js after changing environment variables.

The migration creates user-owned profiles and data tables, RLS policies, profile
and status-history triggers, and a private `resumes` Storage bucket.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Architecture

- `src/app` — App Router pages, layouts, loading and error boundaries
- `src/components` — shared application components
- `src/lib` — Supabase, validation, and reusable utilities
- `src/types` — shared TypeScript types
- `supabase/migrations` — database schema and RLS migrations

## Deployment

1. Create a Supabase project and apply migrations.
2. Add environment variables in Vercel.
3. Import the GitHub repository into Vercel.
4. Deploy with the default Next.js build settings.

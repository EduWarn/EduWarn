# EduWarn

EduWarn is a learning and knowledge initiative from Nepal. Its purpose is to make high-quality learning accessible and understandable, and help people turn knowledge into capability.

The platform is being developed as a connected learning library and learning environment. Public learning resources should remain accessible without forced registration.

## Product direction

The institutional strategy is maintained in:

- [EduWarn Master Strategy](docs/EDUWARN_MASTER_STRATEGY.md)
- [Website Product Redesign Direction](docs/PRODUCT_REDESIGN_DIRECTION.md)

The strategy covers the institutional mission, learning method, academic quality, content production, Nepal and international audiences, educator collaboration, partnerships, sustainability, governance, technology and impact measurement.

## Current application

The existing application uses:

- React 18 and TypeScript
- Vite
- React Router
- Tailwind CSS and Radix/shadcn-style components
- TanStack Query
- Supabase (PostgreSQL, Auth and Edge Functions)
- TipTap for rich-text editing

### Main public routes

- `/` — homepage
- `/explore` — discovery
- `/library` — published resources
- `/search` — search across the current library adapter
- `/about` — institutional mission and values
- `/blog` and `/blog/:slug` — existing article URLs
- `/courses` and `/course/:courseId` — existing course URLs

Existing contact, career, program, account and policy routes remain available during the transition.

## Local development

Use Bun (the repository includes `bun.lock`).

1. Install Bun.
2. Install dependencies:

   ```bash
   bun install
   ```

3. Copy `.env.example` to `.env.local`.
4. Set the Supabase URL and publishable key for the intended project.
5. Start the development server:

   ```bash
   bun run dev
   ```

Vite environment values beginning with `VITE_` are exposed to client-side code. They must contain only public configuration and publishable keys. **Never place a Supabase service-role key, database password or other server secret in a Vite variable.**

The Supabase client retains the current project's public configuration as a fallback for the existing deployment while preferring environment variables when supplied.

## Quality commands

- `bun run lint` — ESLint
- `bun run typecheck` — TypeScript application check
- `bun run build` — production Vite build
- `bun run check` — lint, typecheck and build in sequence

The GitHub Actions workflow runs these checks on pushes and pull requests to `main`.

## Supabase and deployment

- Supabase schema and function code are under `supabase/`.
- The current migration history includes a consolidated legacy schema file. Do not assume it exactly matches the production database.
- Inspect and back up the production database, storage and policies before applying schema changes.
- Edge Functions that use service-role credentials must verify the caller and enforce the exact required role server-side.
- Vercel currently uses an SPA rewrite. Preserve route compatibility when changing public URLs.

## Important migration note

The new Explore, Library and Search experience currently uses a **transition adapter** over the existing published `courses` and `blog_posts` tables. It is not yet the final unified content model and its search is not yet PostgreSQL full-text search.

The planned content engine, bilingual content workflow, editorial review, revision history, related-topic graph, bookmarks, notes and learner progress require further schema and CMS work. That work must be staged, backed up and tested before production rollout.

## Security and editorial principles

- No service-role key in frontend code or Vite environment variables.
- Enforce user ownership through Supabase RLS.
- Enforce admin permissions on the server, not only by hiding UI controls.
- Sanitize authored rich text before rendering.
- Review educational claims, calculations, references and translations before publication.
- Do not invent learner numbers, course ratings, limited-seat counts or testimonials.
- Preserve existing public URLs or provide tested redirects.

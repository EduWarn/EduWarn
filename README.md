# EduWarn Nepal

EduWarn is an independent education initiative from Nepal. The platform is designed to make reliable learning accessible, understandable and useful beyond examinations.

## Product structure

The public website keeps four distinct content destinations:

- **Courses** — structured lessons and guided learning paths.
- **Resources** — independent study materials such as model question sets, solved papers, formula sheets, exam kits, research papers, notes and worksheets.
- **Articles** — editorial explanations, educational perspectives and ideas.
- **Programs** — workshops and learning events, where available.

Approved instructors have public profiles and can be assigned to courses and individual lessons. The private instructor workspace is separate from public instructor profiles.

## Main public routes

- `/` — homepage
- `/courses` and `/course/:courseId` — structured learning
- `/library` — published study resources
- `/blog` and `/blog/:slug` — articles (the `/articles` routes are compatibility aliases)
- `/instructors` and `/instructor/:instructorId` — approved instructor directory and profiles
- `/programs` — active programs and events
- `/about`, `/contact`, `/partnership`, `/career` — institutional and enquiry pages

Legacy routes such as `/explore` and `/search` redirect to the current course or resource destinations. They remain for URL compatibility.

## Technology

- React 18, TypeScript and Vite
- React Router
- Tailwind CSS and Radix/shadcn-style components
- TanStack Query
- Supabase PostgreSQL, Auth, Row Level Security and Edge Functions
- TipTap rich-text editor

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

Vite environment values beginning with `VITE_` are exposed to client-side code. They must contain only public configuration and publishable keys. Never place a Supabase service-role key, database password or other server secret in a Vite variable.

## Quality checks

- `bun run lint` — ESLint
- `bun run typecheck` — TypeScript application check
- `bun run build` — production Vite build
- `bun run check` — all three checks in sequence

GitHub Actions runs lint, typecheck and the production build for pushes and pull requests to `main`.

## Supabase and deployment

- Database migrations and Edge Function source are under `supabase/`.
- The production database may contain operational state not represented by local seed files. Review and back up production data, storage and policies before schema changes.
- Enforce user ownership through RLS and admin permissions server-side.
- Edge Functions using service-role credentials must verify the caller and enforce the required role.
- Rich-text content must be sanitized before rendering.
- Vercel serves the Vite application with an SPA rewrite. Preserve route compatibility when changing public URLs.

## Search and content publishing

- Public resource pages read published rows from `resource_items`; drafts are available only to authorized content managers.
- Public articles read published rows from `blog_posts`.
- Courses and lessons are maintained separately from independent downloadable resources.
- Keep the sitemap and `public/llms.txt` aligned with canonical public routes.
- Do not publish placeholder resources, fabricated learner numbers, unsupported ratings or unverified testimonials.

## Educational quality

Review educational claims, calculations, references and translations before publication. Preserve scientific and academic accuracy while making explanations accessible. Align exam materials with the relevant curriculum and specification grid.

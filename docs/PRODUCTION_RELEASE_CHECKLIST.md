# EduWarn — Production Release Checklist

This checklist governs release of the current redesign and the staged Supabase security migrations. A GitHub commit is not a production deployment, and a successful frontend build does not prove the live database is compatible.

## 1. Current release boundary

The current main branch includes:
- Institutional strategy and website product direction documents.
- A learning-led homepage, navigation, Explore, Library and Search.
- A transitional library adapter over published courses and articles.
- Updated colour, typography and responsive design tokens.
- Revised About, account, course and support experiences.
- Role-aware admin route guards and admin workspace navigation.
- Safer lesson HTML/media rendering.
- Environment-variable support and removal of the tracked local environment file.
- CI for lint, typecheck and production build.

The following are code migrations, not confirmed production database changes:
- supabase/migrations/20261226000100_admin_role_hardening.sql
- supabase/migrations/20261226000200_contact_submission_hardening.sql

The new library is not yet backed by the final unified content schema, full-text search, topic graph, translation workflow, bookmarks, notes or learner progress.

## 2. Before touching production

- [ ] Confirm the Vercel production project and the exact deployment commit.
- [ ] Confirm the Supabase project associated with production. Do not assume the repository's project reference is the current production project.
- [ ] Export a full database backup and verify that a restoration can be performed.
- [ ] Record current table definitions, RLS policies, grants, functions, storage buckets and Edge Function configuration.
- [ ] Export a list of existing administrator IDs and roles. Do not put this list in a public issue or commit.
- [ ] Record current public routes and important indexed pages.
- [ ] Record Google Search Console and analytics baselines if configured.
- [ ] Create or verify a staging Supabase project with a copy of representative data.
- [ ] Ensure the staging deployment uses staging-only environment variables.

## 3. Administrator role migration

The old schema used a default role value of admin. The new model distinguishes:
- super_admin
- content_editor
- analytics_viewer

The migration maps legacy admin records to content-editor permissions only. It must not promote anyone to super_admin automatically.

- [ ] Check the actual production admin roster before migration.
- [ ] Identify the person formally responsible for platform ownership.
- [ ] Agree which existing accounts should become super_admin.
- [ ] Apply the migration in staging.
- [ ] Test that legacy admin accounts can manage content but cannot open contacts, payments or administrator management.
- [ ] Test that a content_editor can create and publish content but cannot approve payments.
- [ ] Test that an analytics_viewer can only access the dashboard and insights.
- [ ] Test that a super_admin can access administrative and financial workspaces.
- [ ] Verify direct database/RPC calls are denied even when the user bypasses the frontend.
- [ ] Promote the verified owner to super_admin through a trusted database/admin operation after the role migration is validated.

## 4. Supabase migration sequence

Apply migrations in staging first, one at a time.

### 20261226000100_admin_role_hardening.sql
- [ ] Compare each referenced table and policy name with the live schema.
- [ ] Verify the admins.role values and default.
- [ ] Verify public.has_admin_role(text[]) is created with the intended ownership and search_path.
- [ ] Confirm anonymous access to public lesson previews still works.
- [ ] Confirm paid lesson content is not visible without completed entitlement.
- [ ] Confirm contacts, registrations, payment verifications and course purchases are protected.
- [ ] Confirm payment approval/rejection only permits the pending-to-approved/rejected transition.
- [ ] Confirm shared image upload/update permissions are appropriate.
- [ ] Confirm private payment screenshots are visible only to the owner and super administrators.
- [ ] Check that no older permissive policies remain enabled alongside the new policies.

### 20261226000200_contact_submission_hardening.sql
- [ ] Confirm the contacts table and its columns match the function.
- [ ] Test valid public contact submission.
- [ ] Test malformed email, phone, subject and oversized message rejection.
- [ ] Test that repeated messages from the same email are rate-limited.
- [ ] Confirm ordinary anonymous users can execute only the contact RPC—not read contact records.
- [ ] Confirm authenticated editors cannot read contact submissions.
- [ ] Confirm super administrators can review submissions.

Do not apply either migration directly to production without a successful staging review and a production backup.

## 5. Edge Functions and secrets

Deploy and test the functions that are in active use:
- get-user-by-email
- get-admin-users
- secure-contact
- youtube-videos
- Other functions still referenced by production pages

Verify:
- [ ] get-user-by-email validates the caller as a super administrator.
- [ ] get-admin-users validates the caller as a super administrator.
- [ ] secure-contact uses the public anonymous key and the validated contact RPC; it must not use a service-role key for public submissions.
- [ ] ALLOWED_ORIGINS contains the intended production origins for browser access.
- [ ] SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY and any third-party secrets are configured only in the Supabase Edge Function environment as needed.
- [ ] No service-role key is present in Vite environment variables or client bundles.
- [ ] Edge Function verify_jwt settings match the intended public/private behaviour.

## 6. Vercel environment

Set these build-time variables for the correct project:
- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY
- VITE_SUPABASE_PROJECT_ID

Use a publishable/anon key only. Never expose a service-role key, database password or private AI provider key in a VITE_ variable.

- [ ] Verify the www/non-www canonical domain decision and redirect.
- [ ] Verify Supabase Auth redirect URLs for production and preview deployments.
- [ ] Verify Google OAuth provider settings if Google sign-in is enabled.
- [ ] Confirm the new index.html metadata and public/manifest.json are served.
- [ ] Confirm no test or staging keys are included in the production build.
- [ ] Confirm the service worker updates from the previous cache version.

## 7. Manual acceptance tests

### Public learning experience
- [ ] Homepage loads on desktop, tablet and mobile.
- [ ] Search submits on Enter and returns relevant resources.
- [ ] Search field stays synchronised with browser query parameters.
- [ ] Explore shows only subjects with published content.
- [ ] Library filters and empty/error states work.
- [ ] Existing /blog/:slug, /courses and /course/:courseId URLs continue to work.
- [ ] Articles and course detail pages have unique metadata and sensible canonical URLs.
- [ ] Nepali text, formulas, long code and images fit mobile screens.

### User account
- [ ] Email/password sign-in and sign-up work.
- [ ] Google sign-in redirect works if enabled.
- [ ] Sign-out does not terminate other sessions unexpectedly.
- [ ] Existing purchased course access remains intact.
- [ ] No interface claims that profile edits, bookmarks or notes are saved when they are not.

### Admin and security
- [ ] Test each administrator role with separate test accounts.
- [ ] Test UI route access and direct RPC/table access.
- [ ] Test admin-user creation and listing.
- [ ] Test that contacts and payment details are super-admin-only.
- [ ] Test image upload, public image access and deletion permissions.
- [ ] Test payment approval/rejection in a staging environment only.
- [ ] Test that arbitrary HTML/script is removed from lesson notes.
- [ ] Test YouTube, Vimeo and direct MP4 playback; reject unsupported schemes and arbitrary iframe hosts.

### Contact and partnerships
- [ ] Contact form stores a real contact record.
- [ ] Partnership enquiry uses the same validated contact workflow.
- [ ] Success notifications appear only after the server confirms persistence.
- [ ] Per-email rate limiting works.
- [ ] No public page displays unverified phone numbers, hours or addresses.

### PWA, accessibility and performance
- [ ] Install prompt appears only where the browser supports installation or iOS instructions.
- [ ] Service worker does not cache private/admin responses.
- [ ] Public pages remain usable on weak connections.
- [ ] Keyboard navigation and visible focus are checked.
- [ ] Reduced-motion preference is respected.
- [ ] Colour contrast and screen-reader labels are checked.
- [ ] No layout shift occurs when images load.

## 8. SEO and content publishing

- [ ] Verify canonical host and redirects.
- [ ] Verify XML sitemap and robots.txt.
- [ ] Confirm published article/course routes are discoverable.
- [ ] Submit the sitemap in Search Console.
- [ ] Confirm the default social image exists at the exact path.
- [ ] Check organisation structured data for accurate claims only.
- [ ] Do not publish placeholder statistics, ratings, testimonials, course demand or seat scarcity.
- [ ] Have a subject reviewer check learning content before public publication.

The current sitemap is a static starter. It must become dynamically generated from published content before the unified library grows substantially.

## 9. Rollback

- [ ] Keep the previous Vercel deployment available for instant rollback.
- [ ] Keep the pre-migration database backup.
- [ ] Prepare reverse migrations or a documented recovery approach before applying schema changes.
- [ ] Do not delete legacy tables or old content until the migration and redirect map are independently verified.
- [ ] If RLS causes a production outage, restore service through the tested rollback plan—not by globally disabling row-level security.

## 10. Release decision

A release is ready only when:
- CI lint, typecheck and production build succeed on the exact release commit.
- Staging database migrations and role tests pass.
- Critical public and admin workflows pass manual acceptance.
- Existing URLs and account/course access remain valid.
- No exposed secrets, unverified claims or known critical security defects remain.
- A rollback path is confirmed.

A successful GitHub Actions run is necessary but not sufficient for production release.

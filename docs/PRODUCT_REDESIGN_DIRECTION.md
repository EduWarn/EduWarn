# EduWarn Nepal — Product Redesign Direction

Status: Audit and direction document
Target branch: main
Baseline: main
Scope: Product, information architecture, content model, UX, technical migration and release plan

## 1. Executive decision

Evolve the existing React + TypeScript + Vite + Supabase application into one content-first learning and knowledge platform. Do not replace the stack or discard useful systems without evidence.

The current application is organised around courses, programs, career guidance, registrations, payments and a conventional education-business homepage. The intended EduWarn product is broader: a unified place to discover knowledge, understand concepts, practise, develop practical abilities and follow relationships between ideas.

The product should be content-first, not course-first; discovery-led, not sales-led; useful without requiring an account; and manageable by a small editorial team.

## 2. Repository facts inspected

- Public repository: EduWarn/EduWarn; default branch: main.
- Frontend: React 18, TypeScript, Vite.
- Styling/UI: Tailwind CSS, Radix primitives and reusable shadcn-style components.
- Routing: React Router.
- Data fetching: TanStack Query.
- Backend: Supabase JS client, PostgreSQL, Auth and Edge Functions.
- Rich text: TipTap.
- Deployment config: Vercel rewrite to SPA entry.
- PWA: manifest, service worker and install prompt.
- Existing page families: home, about, blog, career, profile, courses, programs, course detail, contact, partnership, donation, login/signup, policies and admin pages.
- Existing schema includes courses, blog_posts, programs, modules, lessons, lesson content, contacts, registrations, purchases, payment verifications, testimonials, team members, admins and several site-section content tables.
- The homepage currently renders Navbar, Hero, FeatureSection and CallToAction. Program and YouTube showcase components exist but are not rendered by the homepage implementation inspected.
- Existing profile edits are currently local component state; the source explicitly notes that a profiles table is absent.
- The current homepage positioning is exam/foundation/roadmap-led.
- The current design tokens use crimson red, navy and green; typography is Poppins with a Preeti font declaration.
- Current SEO implementation contains a default image path ending in .jpeg.jpeg, and several metadata/schema URLs and descriptions need consistency checks.
- A .env file is committed. The inspected entries are Vite Supabase URL/project/publishable-key configuration; no service-role secret was identified in those entries. Publishable/anon keys are designed for client use, but environment files should still not be committed.
- The existing migration file is named sajilo_full_schema.sql and models a course/payment-oriented system. Its existence does not prove that production database state exactly matches it.
- The live website returned a page title but no readable body content to the text browser. Visual and real-device QA remains outstanding.

## 3. Current audit: retain, change, remove, verify

### Retain and build upon
- React, TypeScript, Vite, Supabase, React Router and TanStack Query.
- Existing component primitives where accessible and maintainable.
- Supabase Auth, subject to review of roles, redirects and policies.
- TipTap as the basis for a richer editorial content editor.
- Useful existing course/lesson records and URLs.
- Contact and partnership workflows if they remain active.
- Existing policy pages and useful legal content.
- PWA support only after service-worker caching and offline claims are tested.
- Existing SEO component after fixing metadata and route coverage.

### Change
- Replace the course-business homepage with a concise learning discovery homepage.
- Preserve the established public page names and routes. Primary desktop navigation surfaces Explore, Library, Courses, Programs, Articles, About and Search. Account access remains in the header.
- Replace the courses-only content model with a unified content system.
- Convert blog posts into one content type within the library, preserving legacy URLs.
- Reframe courses as optional structured learning pathways composed of existing lessons and library resources.
- Rework profiles into a small persistent learning space.
- Rework administration around content lifecycle, taxonomy, translations, relationships and editorial review.
- Replace the previous muted palette with the visual identity defined in docs/EDUWARN_VISUAL_IDENTITY.md. Retain Manrope/Inter/Noto Sans Devanagari/JetBrains Mono typography.
- Improve SEO, metadata, canonical URL policy, sitemap generation and structured data.
- Make all visible actions truthful and functional.

### Remove or de-emphasise from the public experience
- Exam-engine and roadmap-first hero language.
- Repeated promotional feature grids and oversized conversion CTAs.
- Do not make Programs or Career competing primary brands; keep the established page names and routes, and expose Programs and Articles through the main navigation.
- The Zoom join shortcut as a primary navigation action.
- Fake urgency such as default seats-left messaging where no real inventory exists.
- Unverified claims, invented statistics, generic testimonials and unsubstantiated labels.
- Newsletter success states that do not actually subscribe a user.
- Placeholder or hardcoded video items presented as verified latest/popular content.
- Decorative animation, pulse effects and unnecessary gradients.
- Any dead or duplicate admin workflow only after its data and usage are verified.

### Verify before modifying
- Actual production Supabase tables, policies, storage buckets, Edge Function secrets and data volume.
- Which courses, payments, programs, registrations and users are active.
- Existing indexed URLs and traffic sources.
- Current deployment environment variables and Vercel project settings.
- Google Search Console and analytics configuration.
- Real behaviour of the service worker, install flow and offline caching.
- Whether the production website is using the exact current main commit.

## 4. Product principles

1. Understanding over memorisation.
2. A single connected library, not disconnected departments.
3. Open reading and discovery without forced registration.
4. Content quality and editorial review before content volume.
5. The right format for the idea: article, lesson, worked example, diagram, interactive, quiz, video or downloadable file.
6. Every content item has context, subject/topic classification and meaningful relationships.
7. English and Nepali are first-class languages; translation is not an afterthought.
8. Nepal's curriculum is supported without defining the limits of the platform.
9. AI is an optional assistance layer over reviewed content, never the product itself.
10. Performance, accessibility, privacy and maintainability are product requirements.

## 5. Proposed information architecture

Primary navigation:
- EduWarn (home)
- Explore
- Library
- Search
- My Learning

Secondary/footer:
- About
- Educators / Contribute
- Help
- Contact
- Privacy
- Terms

Core routes:
- / — homepage
- /explore — curated discovery
- /library — all published learning content
- /subjects/:subjectSlug — subject landing/browse
- /topics/:topicSlug — topic landing/browse
- /learn/:slug — canonical content route for articles, explanations, lessons and resources
- /search?q=... — unified search results
- /my-learning — saved items, history, notes and progress (authentication optional for browsing; required for cross-device persistence)
- /login and /signup — only when an account-dependent action requires them
- /about, /educators, /help, /contact — secondary pages
- /admin — protected editorial workspace

Legacy URL compatibility:
- /blog/:slug must remain accessible and resolve to the same content or a permanent redirect to /learn/:slug.
- /courses and /course/:courseId must remain available during migration. Existing course URLs should either remain as pathway pages or redirect only after mapping and testing.
- /programs, /career, /donate and /partnership should be retained only if there is a real active purpose. They can be secondary pages, not primary product pillars.
- Keep privacy, terms and cookie routes.
- Create a redirect map before any route is removed. Never bulk-delete URLs.

## 6. Homepage direction

Keep the homepage concise but visually expressive. The hero should use a strong dark visual stage, distinctive illustration, large typography and short copy. The following sections should vary their composition: subject discovery, selected library content, Learn/Grow/Decide, and educator collaboration. Avoid repetitive grids and text-heavy explanations.

1. Header with wordmark, Explore, Library, Courses, Programs, Articles, About, Search and account access.
2. A restrained introduction: “Understand more. Discover more.” Supporting copy: “Explore ideas, learn useful skills, and make sense of the world—one question at a time.”
3. A prominent, usable search field with examples such as “Why does the Moon have phases?”, “Quadratic equations” and “How does the internet work?”
4. A small curated selection of genuinely strong learning resources.
5. A discovery/editorial feature such as “A question worth exploring”.
6. A practical academic entry point (e.g. school learning and SEE) without making it the entire homepage.
7. Returning learner continuation only when there is real user history; otherwise show useful discovery.
8. A restrained footer with supporting links.

Do not show empty categories, fake popularity, unverified statistics, fake activity or empty testimonial blocks.

## 7. Unified content model

Use a common content record with type-specific fields rather than separate siloed tables for every format.

Proposed core entities:

### content_items
- id (UUID)
- slug (unique)
- title
- summary/excerpt
- body (structured TipTap JSON or validated portable content format)
- content_type: explanation, article, lesson, guide, worked_example, question, quiz, interactive, video, downloadable_resource, pathway
- status: draft, in_review, published, archived
- primary_language
- difficulty_level (nullable)
- estimated_minutes (nullable)
- featured_image (nullable)
- author_id
- reviewer_id (nullable)
- published_at (nullable)
- created_at, updated_at
- canonical_url (nullable)
- seo_title, seo_description (nullable)

### taxonomy
- subjects
- topics
- content_subjects (many-to-many)
- content_topics (many-to-many)
- topic_relationships (prerequisite, related, broader, narrower, application)

### localisation
- content_translations with content_id, language, translated title/summary/body, translation status and version relationship.
- Do not assume every item must have both languages before it can be published; clearly show language availability.

### relationships
- content_relations with source_content_id, target_content_id, relation_type, sort_order.
- Supports “related concepts”, “next step”, “prerequisite”, “real-world application” and “further reading”.

### learning interactions
- bookmarks
- reading_history
- learner_notes
- learning_progress
- quiz_attempts
- content_feedback

All user-owned rows must be scoped to auth.uid() through RLS. Anonymous reading should remain possible. Do not create a social feed or public profile system in the first release.

### editorial governance
- content_revisions with revision number, author, timestamp and previous/current content snapshots.
- review_events / editorial decisions.
- source_references with title, author/organisation, URL, publication date, access date and citation details.
- Keep correction history for published educational material.

### optional later entities
- learning_pathways and pathway_steps.
- quiz_questions and answer options with explanation fields.
- interactive_resource configuration.
- educator profiles and contribution submissions.

Before applying a schema migration, inspect the live Supabase schema and export/backup data. The proposed model is a target design, not a claim that these tables currently exist.

## 8. Content page experience

Build flexible content blocks rather than forcing every resource into one rigid article template.

Supported blocks should include:
- Heading, paragraph, callout and definition.
- Worked example and step-by-step solution.
- Image with caption and accessible description.
- Diagram/figure.
- Math/KaTeX.
- Code block with language.
- Video embed with transcript/caption support.
- Downloadable file.
- Interactive demonstration.
- Quiz/practice question with feedback.
- Source/reference list.

Every page should use only the blocks it needs. A short explanation should stay short. Complex lessons can have a contents panel, prerequisites, practice and related topics.

Use a readable central column, restrained metadata, clear focus states, mobile-friendly math/code and a print stylesheet.

## 9. Search and discovery

Search must cover title, summary, body, subject, topic, aliases, language and content type.

First implementation:
- PostgreSQL full-text search with weighted title/topic/summary/body.
- Trigram or prefix matching for typos and partial queries.
- Search suggestions from real subjects/topics and recent popular queries only if data supports them.
- Filters: subject, topic, language, content type, level.
- Search result snippets and clear empty/error states.
- Search indexing updated on publish/edit/archive.

Do not introduce a paid external search service until PostgreSQL search is measured and proven insufficient.

## 10. Personal learning

First release:
- Bookmark content.
- Recently viewed content.
- Notes attached to saved items.
- Simple progress state: not started / in progress / completed.
- Account sync across devices.
- Local anonymous history may be offered with clear privacy expectations, but do not silently sync it to an account.

Do not add streak pressure, leaderboards, points, public feeds or complex dashboards.

## 11. Administration

One protected admin workspace with role-based permissions:
- Owner/super admin.
- Editor.
- Reviewer.
- Contributor (draft submission only).
- Analyst (read-only aggregate metrics).

Workflow:
Draft → In review → Approved → Published → Updated/Archived.

Capabilities:
- Content creation and editing.
- Preview before publishing.
- Subject/topic taxonomy.
- English/Nepali translations.
- Related content management.
- Sources and references.
- Image/file uploads with validation and alt text.
- Revision history and correction notes.
- Search index updates.
- Basic content performance: views, search terms, saves and completion, with privacy-conscious aggregation.

Do not build an enterprise CMS. Reuse TipTap and current admin layout where practical.

## 12. Visual design system

Approved palette:
- EduWarn blue #123F85 (primary brand colour)
- Deep blue #142F70 (hero and navigation)
- Night ink #142342 (headings and dark surfaces)
- Learning green #148A45 (growth and secondary action)
- Signal red #C8102E (primary emphasis)
- Sun yellow #F4C95D (selective highlights)
- Paper #F8F8F4 (light editorial surfaces)
- White #FFFFFF (content surfaces)
- Slate #5F6B80 (secondary text)
- Border #E2E5E9

Typography:
- Manrope headings.
- Inter interface/body.
- Noto Sans Devanagari Nepali.
- JetBrains Mono code.
- KaTeX for mathematics.

Principles:
- Editorial, calm, precise, welcoming.
- Avoid red-first legacy tokens, excessive shadows, gradients and animated promotional elements.
- Dark mode must use separately tuned surfaces and contrast.
- Establish spacing, type scale, container widths, radii, border, focus and motion tokens.
- Respect reduced-motion settings.

## 13. Technical and security priorities

Immediate audit/fix candidates:
- Review role hierarchy. Existing frontend admin checks appear to treat any row in admins as an admin; role values are not used for granular UI permissions in the inspected hook.
- Verify the super-admin-only intent of admin-management actions against server-side role checks. Never rely on a hidden button or client-side guard.
- Review all RLS policies and storage policies against actual production data and role requirements.
- Verify all Edge Functions using service-role credentials authenticate the caller, authorize the exact action and validate payloads.
- Restrict CORS origins where feasible; apply rate limiting to public contact endpoints.
- Remove committed .env files from repository history if they contain anything beyond intended public configuration; rotate any non-public credentials if discovered. The inspected .env entries appeared to be public Vite Supabase configuration only.
- Move configuration to deployment environment variables and validate required values at startup.
- Audit hardcoded Supabase client configuration and centralise environment handling.
- Review authentication cleanup logic; avoid unnecessary global sign-out before each login attempt.
- Verify account profile persistence and user-data deletion/export expectations.
- Review service-worker caching so private or authenticated responses are never cached publicly.
- Remove the production gptengineer.js loader if it is not required at runtime, after confirming deployment/build dependencies.
- Verify forms actually submit. The inspected blog subscription handler only displays a success toast and clears the field; it does not persist a subscription.
- Fix SEO image path typo (.jpeg.jpeg), canonical host consistency, stale/incorrect structured data and sitemap coverage.
- Check inaccurate or contradictory course/payment claims, including free-access messaging alongside payment-related schema and code.
- Add automated lint, typecheck, build and basic route/accessibility tests.

## 14. Performance, accessibility and SEO

- Mobile-first responsive layout and low-bandwidth image handling.
- Lazy-load below-the-fold media, not primary content.
- Avoid layout shifts; reserve media dimensions.
- Semantic landmarks and heading order.
- Keyboard access, visible focus, skip link, accessible names and form errors.
- WCAG AA contrast target.
- Reduced-motion support.
- Nepali font loading without blocking core content.
- Server-rendered/static HTML or prerendering for important public content if SEO tests show the current SPA is not reliably indexed. Evaluate before choosing a rendering migration.
- Unique title/description/canonical/OG metadata for every public page.
- Dynamic XML sitemap for published content only.
- Correct robots directives and structured data for articles, learning resources and organisation.
- Preserve existing routes and create tested redirects.

## 15. Phased rollout

### Phase 0 — Safety and baseline
- Record current main commit and deployment commit.
- Export/backup production database and storage metadata.
- Capture route inventory, content inventory, Search Console/analytics baseline.
- Confirm Supabase project, Vercel settings, secrets and policies.
- Create staging environment and branch-based previews.

### Phase 1 — Design and foundation
- Establish design tokens, typography, shared shell and navigation.
- Build new homepage, Explore and Library shell.
- Add a content model migration in staging only.
- Keep legacy routes alive.

### Phase 2 — Content system
- Implement content editor, review/publish workflow, subjects/topics, references and revisions.
- Migrate blog posts and selected course lessons to content_items.
- Preserve slugs and URLs.
- Add unified search.

### Phase 3 — Learner features
- Add bookmarks, history, notes and simple progress.
- Build content page blocks, quizzes and explanations.
- Add English/Nepali content support.

### Phase 4 — Legacy consolidation
- Reframe courses as learning pathways where useful.
- Move programs/career/partnership/donation to secondary or retire only after usage and link audit.
- Decommission redundant tables/features only after data migration, redirects and backups.

### Phase 5 — Quality and launch
- Automated tests, manual desktop/mobile QA, accessibility review.
- Security/RLS review and edge-function tests.
- Performance and SEO checks.
- Controlled rollout, monitoring and rollback plan.

## 16. Definition of done

The redesign is not complete merely because the homepage looks different.

It is complete when:
- Visitors can search and browse one coherent library.
- Public content is readable without forced login.
- Content pages render the right components for the content type.
- Search returns relevant results and filters work.
- Editors can draft, review, preview, publish and correct content without code changes.
- English and Nepali content are supported.
- Bookmarks, history, notes and progress persist correctly for signed-in users.
- RLS and role permissions are tested.
- Existing useful URLs continue to work or redirect correctly.
- No visible button is fake or misleading.
- Mobile, keyboard, screen-reader, low-bandwidth and dark-mode experiences are tested.
- SEO metadata and sitemap are correct.
- A rollback path exists.

## 17. Explicit non-goals for the first release

- Course marketplace, tutor directory or home-tuition matching.
- Paid subscription system.
- Social network, public profiles or follower feeds.
- Points, streaks, leaderboards and click-based gamification.
- Giant AI chat interface.
- AI-generated content published without human review.
- Native mobile app.
- Complex analytics dashboards.
- Microservices, custom search infrastructure or unnecessary backend migration.

## 18. Outstanding access and verification

Repository inspection is not equivalent to production access. Before applying database migrations or changing deployed behaviour, obtain/verify:
- Supabase project access and current schema/RLS/policies.
- Vercel project settings and deployment environment variables.
- Production database backup and current content inventory.
- Browser/device access for visual QA.
- Search Console/analytics baseline if available.

No production database changes, credential rotations, destructive data changes or deployment changes should be performed solely from this repository inspection.

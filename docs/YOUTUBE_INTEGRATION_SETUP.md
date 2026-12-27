# EduWarn YouTube integration — deployment checklist

The repository now contains a complete-channel importer, topic matching, a lesson video display, an editor review screen and a scheduled GitHub Actions workflow.

## What it does

1. Reads every public upload from the official channel's uploads playlist, not just the latest few videos.
2. Imports metadata and thumbnails into `public.eduwarn_youtube_videos`.
3. Matches each video against the course, module and lesson titles using its title, description and YouTube tags.
4. Keeps uncertain matches in the editor review queue rather than silently attaching them to an unrelated lesson.
5. Displays all mapped videos inside the corresponding lesson.
6. Shows the latest imported videos on the homepage.
7. Preserves editor-made mappings on later syncs.

## Required one-time setup

### 1. Apply the database migration

Apply:

`supabase/migrations/20261227000100_youtube_video_library.sql`

This creates the video library table, indexes and row-level security policies.

### 2. Configure Supabase Edge Function secrets

In Supabase Dashboard → Project Settings → Edge Functions → Secrets, add:

- `YOUTUBE_API_KEY`: a Google Cloud API key with YouTube Data API v3 enabled.
- `YOUTUBE_SYNC_SECRET`: a long random secret generated for this integration. Keep it private.

The standard Supabase Edge Function environment variables `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are also required and are supplied by Supabase.

### 3. Deploy the function

Deploy the updated `youtube-videos` Edge Function from this repository. The function's public listing action is read-only. The sync action requires either a valid EduWarn content-editor session or the dedicated sync secret.

### 4. Configure GitHub Actions repository secrets

In GitHub → EduWarn/EduWarn → Settings → Secrets and variables → Actions, add:

- `EDUWARN_YOUTUBE_SYNC_SECRET`: the exact same value as Supabase's `YOUTUBE_SYNC_SECRET`.
- `SUPABASE_ANON_KEY`: the Supabase project's anon/public key.

The workflow `.github/workflows/youtube-sync.yml` then runs every six hours. It can also be run manually from Actions → Sync EduWarn YouTube library → Run workflow.

## First import

After the migration, function deployment and secrets are configured:

1. Open EduWarn Admin → YouTube library.
2. Select **Sync all YouTube videos**.
3. Review the imported, mapped, needs-review and unmatched totals.
4. Correct uncertain mappings in the same screen.

The first import may take several minutes for a large channel archive.

## Mapping quality

Automatic matching is based on the information actually supplied by YouTube and the curriculum structure currently entered in EduWarn. It cannot reliably infer a topic if a video's title, description and tags are vague, or if the corresponding course/module/lesson does not exist yet. Such videos remain visible in the editor review queue. This is intentional: a correct unassigned video is better than a confidently displayed but incorrect lesson.

For the best results, use clear lesson titles and descriptive YouTube titles, descriptions and tags. Topic-specific YouTube playlists can be added as a future stronger mapping signal.

## Important operational note

Code committed to GitHub does not by itself apply a database migration or deploy a Supabase Edge Function. Complete the one-time setup above before expecting the import or scheduled sync to run in production.

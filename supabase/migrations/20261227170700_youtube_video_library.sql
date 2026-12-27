-- YouTube video library: import every public upload and map it to course lessons.
CREATE TABLE IF NOT EXISTS public.eduwarn_youtube_videos (
  video_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT,
  video_url TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  tags TEXT[] NOT NULL DEFAULT '{}',
  channel_id TEXT,
  channel_title TEXT,
  matched_lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE SET NULL,
  mapping_status TEXT NOT NULL DEFAULT 'unmatched'
    CHECK (mapping_status IN ('matched', 'unmatched', 'needs_review', 'manual')),
  mapping_score NUMERIC(5,4),
  mapping_reason TEXT,
  is_public BOOLEAN NOT NULL DEFAULT true,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_eduwarn_youtube_lesson
  ON public.eduwarn_youtube_videos(matched_lesson_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_eduwarn_youtube_published
  ON public.eduwarn_youtube_videos(published_at DESC);

ALTER TABLE public.eduwarn_youtube_videos ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.eduwarn_youtube_videos TO anon, authenticated;
GRANT ALL ON public.eduwarn_youtube_videos TO service_role;

DROP POLICY IF EXISTS "Public can view public EduWarn YouTube videos" ON public.eduwarn_youtube_videos;
CREATE POLICY "Public can view public EduWarn YouTube videos"
ON public.eduwarn_youtube_videos FOR SELECT
TO anon, authenticated
USING (is_public = true);

DROP POLICY IF EXISTS "Content editors manage EduWarn YouTube videos" ON public.eduwarn_youtube_videos;
CREATE POLICY "Content editors manage EduWarn YouTube videos"
ON public.eduwarn_youtube_videos FOR ALL
TO authenticated
USING (public.get_user_role(auth.uid()) IN ('super_admin', 'content_editor'))
WITH CHECK (public.get_user_role(auth.uid()) IN ('super_admin', 'content_editor'));

COMMENT ON TABLE public.eduwarn_youtube_videos IS
'Automatically synchronised public videos from the official EduWarn YouTube channel, mapped to the most relevant course lesson when confidence is sufficient.';

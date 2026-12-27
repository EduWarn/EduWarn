-- Remove all active payment / purchase infrastructure.
-- This is a forward migration: historical migrations remain unchanged.

DROP FUNCTION IF EXISTS public.approve_payment(uuid);
DROP FUNCTION IF EXISTS public.reject_payment(uuid, text);

DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('course_purchases', 'payment_verifications')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', p.policyname, p.schemaname, p.tablename);
  END LOOP;
END;
$$;

DROP POLICY IF EXISTS "Lesson content readable with access" ON public.course_lesson_content;
DROP POLICY IF EXISTS "Published course lesson content is public" ON public.course_lesson_content;
CREATE POLICY "Published course lesson content is public"
ON public.course_lesson_content
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.course_lessons l
    JOIN public.course_modules m ON m.id = l.module_id
    JOIN public.courses c ON c.id = m.course_id
    WHERE l.id = course_lesson_content.lesson_id
      AND c.published = true
  )
);

DROP TABLE IF EXISTS public.payment_verifications CASCADE;
DROP TABLE IF EXISTS public.course_purchases CASCADE;

ALTER TABLE public.courses
  DROP COLUMN IF EXISTS price,
  DROP COLUMN IF EXISTS discount_price;

ALTER TABLE public.course_lessons
  DROP COLUMN IF EXISTS is_free_preview;

DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND (
        COALESCE(qual, '') ILIKE '%payment-screenshots%'
        OR COALESCE(with_check, '') ILIKE '%payment-screenshots%'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', p.policyname);
  END LOOP;
END;
$$;

DELETE FROM storage.objects WHERE bucket_id = 'payment-screenshots';
DELETE FROM storage.buckets WHERE id = 'payment-screenshots';

UPDATE public.site_content
SET content = content - 'benefits'
WHERE section_key = 'cta' AND content ? 'benefits';

UPDATE public.site_content
SET content = content - 'guarantee_title' - 'guarantee_description'
WHERE section_key = 'features';

UPDATE public.cta_content
SET content = content - 'benefits'
WHERE content ? 'benefits';

UPDATE public.features_content
SET content = content - 'guarantee_title' - 'guarantee_description'
WHERE content ? 'guarantee_title' OR content ? 'guarantee_description';

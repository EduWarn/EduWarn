-- EduWarn role-based access hardening.
-- Apply only after comparing the live production schema and current admin roles.
-- This migration changes policies/functions only; it does not alter learner or course data.

-- Use an invoker-specific helper so policies cannot be called to probe another user's role.
CREATE OR REPLACE FUNCTION public.has_admin_role(p_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins
    WHERE id = auth.uid()
      AND (
        role = ANY (p_roles)
        OR (role = 'admin' AND 'content_editor' = ANY (p_roles))
      )
  );
$$;

REVOKE ALL ON FUNCTION public.has_admin_role(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_admin_role(text[]) TO anon, authenticated;

-- Legacy rows with role='admin' are kept as content editors; they are never
-- upgraded to super_admin automatically. New administrator records default
-- to the least-privileged useful role.
ALTER TABLE public.admins ALTER COLUMN role SET DEFAULT 'content_editor';

-- ---------------------------------------------------------------------
-- Administrator records: only super administrators can create/change roles.
-- Keep the separate own-row SELECT policy used by the client role lookup.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Allow super admins full access" ON public.admins;
DROP POLICY IF EXISTS "Super admins full access" ON public.admins;
DROP POLICY IF EXISTS "Users can insert their own admin record" ON public.admins;

CREATE POLICY "Super administrators manage administrator records"
ON public.admins
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- ---------------------------------------------------------------------
-- Public educational content: editors and super administrators can manage.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage courses" ON public.courses;
DROP POLICY IF EXISTS "Content editors manage courses" ON public.courses;
CREATE POLICY "Content editors manage courses"
ON public.courses
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Content editors manage blog posts" ON public.blog_posts;
CREATE POLICY "Content editors manage blog posts"
ON public.blog_posts
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage testimonials" ON public.testimonials;
CREATE POLICY "Content editors manage testimonials"
ON public.testimonials
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage team members" ON public.team_members;
DROP POLICY IF EXISTS "Admins can view all team members" ON public.team_members;
CREATE POLICY "Content editors manage team members"
ON public.team_members
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

-- ---------------------------------------------------------------------
-- Website section content.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage site content" ON public.site_content;
CREATE POLICY "Content editors manage site content"
ON public.site_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage hero content" ON public.hero_content;
CREATE POLICY "Content editors manage hero content"
ON public.hero_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage features content" ON public.features_content;
CREATE POLICY "Content editors manage features content"
ON public.features_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage cta content" ON public.cta_content;
CREATE POLICY "Content editors manage cta content"
ON public.cta_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage about story" ON public.about_story_content;
CREATE POLICY "Content editors manage about story"
ON public.about_story_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage about values" ON public.about_values_content;
CREATE POLICY "Content editors manage about values"
ON public.about_values_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage about partner" ON public.about_partner_content;
CREATE POLICY "Content editors manage about partner"
ON public.about_partner_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage contact info" ON public.contact_info_content;
CREATE POLICY "Content editors manage contact info"
ON public.contact_info_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage partner section" ON public.partner_section_content;
CREATE POLICY "Content editors manage partner section"
ON public.partner_section_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage social links" ON public.social_links_content;
CREATE POLICY "Content editors manage social links"
ON public.social_links_content FOR ALL TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

-- ---------------------------------------------------------------------
-- Programs and course curriculum.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view active programs" ON public.programs;
CREATE POLICY "Public can view active programs"
ON public.programs
FOR SELECT
USING (
  is_active = true
  OR public.has_admin_role(ARRAY['super_admin', 'content_editor'])
);

DROP POLICY IF EXISTS "Admins can insert programs" ON public.programs;
DROP POLICY IF EXISTS "Admins can update programs" ON public.programs;
DROP POLICY IF EXISTS "Admins can delete programs" ON public.programs;
DROP POLICY IF EXISTS "Content editors manage programs" ON public.programs;
CREATE POLICY "Content editors manage programs"
ON public.programs
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage modules" ON public.course_modules;
CREATE POLICY "Content editors manage modules"
ON public.course_modules
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins can manage lessons" ON public.course_lessons;
CREATE POLICY "Content editors manage lessons"
ON public.course_lessons
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Admins manage lesson content" ON public.course_lesson_content;
CREATE POLICY "Content editors manage lesson content"
ON public.course_lesson_content
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin', 'content_editor']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_editor']));

DROP POLICY IF EXISTS "Lesson content readable with access" ON public.course_lesson_content;
CREATE POLICY "Lesson content readable with access"
ON public.course_lesson_content
FOR SELECT
USING (
  public.has_admin_role(ARRAY['super_admin', 'content_editor'])
  OR EXISTS (
    SELECT 1
    FROM public.course_lessons l
    JOIN public.course_modules m ON m.id = l.module_id
    JOIN public.courses c ON c.id = m.course_id
    WHERE l.id = course_lesson_content.lesson_id
      AND c.published = true
      AND (
        l.is_free_preview = true
        OR EXISTS (
          SELECT 1
          FROM public.course_purchases cp
          WHERE cp.user_id = auth.uid()
            AND cp.course_id = c.id::text
            AND cp.payment_status = 'completed'
        )
      )
  )
);

-- ---------------------------------------------------------------------
-- Sensitive submissions and financial records: super administrator only.
-- ---------------------------------------------------------------------
GRANT SELECT ON public.contacts TO authenticated;
DROP POLICY IF EXISTS "Super administrators view contact submissions" ON public.contacts;
CREATE POLICY "Super administrators view contact submissions"
ON public.contacts
FOR SELECT
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin']));

DROP POLICY IF EXISTS "Only admins can view registrations" ON public.registrations;
CREATE POLICY "Super administrators view registrations"
ON public.registrations
FOR SELECT
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin']));

DROP POLICY IF EXISTS "Admins can manage course purchases" ON public.course_purchases;
CREATE POLICY "Super administrators manage course purchases"
ON public.course_purchases
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

DROP POLICY IF EXISTS "Super administrators view payment verifications" ON public.payment_verifications;
CREATE POLICY "Super administrators view payment verifications"
ON public.payment_verifications
FOR SELECT
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin']));

-- Team-member email/phone contact details are not part of the public team profile.
DROP POLICY IF EXISTS "Only admins manage team contacts" ON public.team_member_contacts;
CREATE POLICY "Super administrators manage team contacts"
ON public.team_member_contacts
FOR ALL
TO authenticated
USING (public.has_admin_role(ARRAY['super_admin']))
WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- ---------------------------------------------------------------------
-- Storage: image upload/update for editors; destructive actions and payment
-- proof access are restricted to super administrators.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update images" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can update images" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete images" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete payment screenshots" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own payment screenshots" ON storage.objects;

CREATE POLICY "Content editors can upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'images'
  AND (storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'gif', 'webp')
  AND public.has_admin_role(ARRAY['super_admin', 'content_editor'])
);

CREATE POLICY "Content editors can update images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'images'
  AND public.has_admin_role(ARRAY['super_admin', 'content_editor'])
)
WITH CHECK (
  bucket_id = 'images'
  AND public.has_admin_role(ARRAY['super_admin', 'content_editor'])
);

CREATE POLICY "Super administrators can delete images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'images'
  AND public.has_admin_role(ARRAY['super_admin'])
);

CREATE POLICY "Users and super administrators can view payment screenshots"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-screenshots'
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR public.has_admin_role(ARRAY['super_admin'])
  )
);

CREATE POLICY "Super administrators can delete payment screenshots"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'payment-screenshots'
  AND public.has_admin_role(ARRAY['super_admin'])
);

-- ---------------------------------------------------------------------
-- Payment approval and rejection must be super-admin-only at the database
-- boundary, regardless of which client calls the functions.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.approve_payment(p_verification_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.payment_verifications%ROWTYPE;
BEGIN
  IF NOT public.has_admin_role(ARRAY['super_admin']) THEN
    RAISE EXCEPTION 'Only super administrators can approve payments';
  END IF;

  SELECT *
  INTO v_row
  FROM public.payment_verifications
  WHERE id = p_verification_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment verification not found';
  END IF;

  IF v_row.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending payment verifications can be approved';
  END IF;

  UPDATE public.payment_verifications
  SET status = 'approved',
      updated_at = now()
  WHERE id = p_verification_id;

  INSERT INTO public.course_purchases (user_id, course_id, payment_status, purchased_at)
  VALUES (v_row.user_id, v_row.course_id::uuid, 'completed', now())
  ON CONFLICT DO NOTHING;

  RETURN json_build_object('ok', true, 'user_id', v_row.user_id, 'course_id', v_row.course_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_payment(p_verification_id uuid, p_reason text DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.payment_verifications%ROWTYPE;
BEGIN
  IF NOT public.has_admin_role(ARRAY['super_admin']) THEN
    RAISE EXCEPTION 'Only super administrators can reject payments';
  END IF;

  IF length(COALESCE(p_reason, '')) > 2000 THEN
    RAISE EXCEPTION 'Rejection reason is too long';
  END IF;

  SELECT *
  INTO v_row
  FROM public.payment_verifications
  WHERE id = p_verification_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment verification not found';
  END IF;

  IF v_row.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending payment verifications can be rejected';
  END IF;

  UPDATE public.payment_verifications
  SET status = 'rejected',
      rejection_reason = COALESCE(p_reason, rejection_reason),
      updated_at = now()
  WHERE id = p_verification_id;

  RETURN json_build_object('ok', true);
END;
$$;

REVOKE ALL ON FUNCTION public.approve_payment(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reject_payment(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_payment(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_payment(uuid, text) TO authenticated;

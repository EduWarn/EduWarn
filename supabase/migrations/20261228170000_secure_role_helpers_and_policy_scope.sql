-- Keep privileged role lookups outside the exposed public API schema.
-- Each lookup is pinned to auth.uid(), so a caller cannot probe another user's role.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.get_user_role(user_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT role FROM public.admins
  WHERE id = user_id AND id = (SELECT auth.uid())
  LIMIT 1;
$function$;

CREATE OR REPLACE FUNCTION private.is_admin(user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.admins
    WHERE id = user_id AND id = (SELECT auth.uid())
  );
$function$;

CREATE OR REPLACE FUNCTION private.is_super_admin(user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.admins
    WHERE id = user_id AND id = (SELECT auth.uid())
      AND role = 'super_admin'
  );
$function$;

REVOKE ALL ON FUNCTION private.get_user_role(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.is_admin(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.is_super_admin(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.get_user_role(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_super_admin(uuid) TO authenticated;

-- Public-schema compatibility wrappers are invoker functions, not privileged endpoints.
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public, private
AS $function$ SELECT private.get_user_role(user_id); $function$;
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public, private
AS $function$ SELECT private.is_admin(user_id); $function$;
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public, private
AS $function$ SELECT private.is_super_admin(user_id); $function$;

REVOKE ALL ON FUNCTION public.get_user_role(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_super_admin(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin(uuid) TO authenticated;

ALTER POLICY "Super admins full access" ON public.admins TO authenticated
  USING (private.is_super_admin((SELECT auth.uid())))
  WITH CHECK (private.is_super_admin((SELECT auth.uid())));
ALTER POLICY "Users can view own admin record" ON public.admins TO authenticated
  USING ((SELECT auth.uid()) = id);
ALTER POLICY "Admins can manage about story" ON public.about_story_content TO authenticated
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can manage contact info" ON public.contact_info_content TO authenticated
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can manage team members" ON public.team_members TO authenticated
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins manage lesson content" ON public.course_lesson_content TO authenticated
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can manage lessons" ON public.course_lessons TO authenticated
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can manage modules" ON public.course_modules TO authenticated
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Content editors manage EduWarn YouTube videos" ON public.eduwarn_youtube_videos TO authenticated
  USING (private.get_user_role((SELECT auth.uid())) = ANY (ARRAY['super_admin'::text, 'content_editor'::text]))
  WITH CHECK (private.get_user_role((SELECT auth.uid())) = ANY (ARRAY['super_admin'::text, 'content_editor'::text]));
ALTER POLICY "Admins can review career planning requests" ON public.career_planning_requests
  USING (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can view contact submissions" ON public.contacts
  USING (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can review partnership inquiries" ON public.partnership_inquiries
  USING (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Admins can update partnership inquiries" ON public.partnership_inquiries
  USING (private.is_admin((SELECT auth.uid())))
  WITH CHECK (private.is_admin((SELECT auth.uid())));
ALTER POLICY "Public can view active programs" ON public.programs TO anon
  USING (is_active = true);
CREATE POLICY "Authenticated users can view active programs and admins all programs"
  ON public.programs FOR SELECT TO authenticated
  USING (is_active = true OR private.is_admin((SELECT auth.uid())));

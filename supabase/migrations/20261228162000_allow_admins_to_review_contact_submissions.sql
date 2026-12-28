GRANT SELECT ON public.contacts TO authenticated;
DROP POLICY IF EXISTS "Admins can view contact submissions" ON public.contacts;
CREATE POLICY "Admins can view contact submissions"
  ON public.contacts FOR SELECT TO authenticated
  USING (public.is_admin((SELECT auth.uid())));
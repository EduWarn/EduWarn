ALTER FUNCTION public.insert_contact(text, text, text, text, text, boolean) SECURITY INVOKER;
GRANT INSERT ON public.contacts TO anon, authenticated;
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contacts;
CREATE POLICY "Anyone can submit contact messages"
  ON public.contacts FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(trim(full_name)) BETWEEN 1 AND 100
    AND length(trim(email)) BETWEEN 5 AND 254
    AND length(trim(phone)) BETWEEN 5 AND 20
    AND length(trim(subject)) BETWEEN 1 AND 200
    AND length(trim(message)) BETWEEN 1 AND 5000
  );
REVOKE EXECUTE ON FUNCTION public.insert_contact(text, text, text, text, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.insert_contact(text, text, text, text, text, boolean) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
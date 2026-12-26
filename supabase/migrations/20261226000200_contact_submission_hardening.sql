-- Validate and rate-limit public contact submissions at the database boundary.
-- The public contact form calls this SECURITY DEFINER RPC; no service-role key
-- is required in browser code or in the public Edge Function.

CREATE OR REPLACE FUNCTION public.insert_contact(
  p_full_name text,
  p_email text,
  p_phone text,
  p_subject text,
  p_message text,
  p_whatsapp_opted_in boolean DEFAULT false
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_recent_count integer;
  v_email text;
BEGIN
  IF p_full_name IS NULL OR length(trim(p_full_name)) < 1 OR length(trim(p_full_name)) > 100 THEN
    RAISE EXCEPTION 'Enter a name between 1 and 100 characters';
  END IF;

  IF p_email IS NULL OR length(trim(p_email)) > 254
     OR trim(p_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' THEN
    RAISE EXCEPTION 'Enter a valid email address';
  END IF;

  IF p_phone IS NULL OR length(trim(p_phone)) < 6 OR length(trim(p_phone)) > 30 THEN
    RAISE EXCEPTION 'Enter a valid phone number';
  END IF;

  IF trim(p_phone) !~ '^[+0-9() .-]+$' THEN
    RAISE EXCEPTION 'Enter a valid phone number';
  END IF;

  IF p_subject IS NULL OR length(trim(p_subject)) < 1 OR length(trim(p_subject)) > 200 THEN
    RAISE EXCEPTION 'Enter a subject between 1 and 200 characters';
  END IF;

  IF p_message IS NULL OR length(trim(p_message)) < 1 OR length(trim(p_message)) > 6000 THEN
    RAISE EXCEPTION 'Message must be between 1 and 6000 characters';
  END IF;

  v_email := lower(trim(p_email));

  -- Serialize submissions per email address so concurrent requests cannot
  -- trivially bypass the small per-address burst limit.
  PERFORM pg_advisory_xact_lock(hashtext(v_email)::bigint);

  SELECT count(*)
  INTO v_recent_count
  FROM public.contacts
  WHERE lower(email) = v_email
    AND created_at > now() - interval '15 minutes';

  IF v_recent_count >= 3 THEN
    RAISE EXCEPTION 'Too many messages from this email address. Please try again later';
  END IF;

  INSERT INTO public.contacts (
    full_name,
    email,
    phone,
    subject,
    message,
    whatsapp_opted_in
  )
  VALUES (
    trim(p_full_name),
    v_email,
    trim(p_phone),
    trim(p_subject),
    trim(p_message),
    COALESCE(p_whatsapp_opted_in, false)
  )
  RETURNING id INTO v_id;

  RETURN json_build_object('id', v_id);
END;
$$;

REVOKE ALL ON FUNCTION public.insert_contact(text, text, text, text, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.insert_contact(text, text, text, text, text, boolean) TO anon, authenticated;

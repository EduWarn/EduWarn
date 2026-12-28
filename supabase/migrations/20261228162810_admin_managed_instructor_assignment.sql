-- Instructor access is granted only by a super administrator selecting an existing account.
-- Public read access for approved profiles and owner update access remain unchanged.
drop policy if exists "Instructors can submit their own profile" on public.instructors;

revoke insert on table public.instructors from authenticated;
revoke insert (
  user_id,
  full_name,
  professional_title,
  headline,
  bio,
  avatar_url,
  qualifications,
  subjects,
  specializations,
  experience_years,
  teaching_languages,
  public_email,
  public_phone,
  website_url,
  linkedin_url,
  youtube_url
) on table public.instructors from authenticated;

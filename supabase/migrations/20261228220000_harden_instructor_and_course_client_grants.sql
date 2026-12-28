-- Tighten client-facing grants for the course and instructor-assignment tables.
-- RLS remains the row-level authorization layer.
revoke all on table public.courses from anon, authenticated;
grant select on table public.courses to anon, authenticated;
grant insert, update, delete on table public.courses to authenticated;

revoke all on table public.course_instructors from anon, authenticated;
grant select on table public.course_instructors to anon, authenticated;
grant insert, update, delete on table public.course_instructors to authenticated;

-- Preserve column-level least privilege on instructor profiles while ensuring
-- no old project-wide default grant is left in place.
revoke all on table public.instructors from anon, authenticated;
grant select (
  id, full_name, professional_title, headline, bio, avatar_url, qualifications,
  subjects, specializations, experience_years, teaching_languages, public_email,
  public_phone, website_url, linkedin_url, youtube_url, status, is_featured
) on table public.instructors to anon, authenticated;
grant insert (
  user_id, full_name, professional_title, headline, bio, avatar_url, qualifications,
  subjects, specializations, experience_years, teaching_languages,
  public_email, public_phone, website_url, linkedin_url, youtube_url
) on table public.instructors to authenticated;
grant update (
  full_name, professional_title, headline, bio, avatar_url, qualifications,
  subjects, specializations, experience_years, teaching_languages,
  public_email, public_phone, website_url, linkedin_url, youtube_url, updated_at
) on table public.instructors to authenticated;

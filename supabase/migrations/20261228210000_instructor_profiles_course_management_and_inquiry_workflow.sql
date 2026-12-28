-- Authenticated instructor profiles, course assignments, richer course metadata,
-- and administrator review controls for incoming requests.
-- Authorization is enforced in Postgres; frontend checks are only presentation.

alter table public.courses
  add column if not exists short_description text,
  add column if not exists category text,
  add column if not exists duration_label text,
  add column if not exists language text not null default 'English',
  add column if not exists target_audience text,
  add column if not exists learning_outcomes text[] not null default '{}'::text[],
  add column if not exists requirements text[] not null default '{}'::text[],
  add column if not exists featured boolean not null default false,
  add column if not exists certificate_available boolean not null default false;

create table if not exists public.instructors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  professional_title text,
  headline text,
  bio text not null default '',
  avatar_url text,
  qualifications text[] not null default '{}'::text[],
  subjects text[] not null default '{}'::text[],
  specializations text[] not null default '{}'::text[],
  experience_years integer check (experience_years is null or experience_years between 0 and 70),
  teaching_languages text[] not null default '{}'::text[],
  public_email text,
  public_phone text,
  website_url text,
  linkedin_url text,
  youtube_url text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'suspended')),
  is_featured boolean not null default false,
  admin_notes text,
  approved_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists instructors_status_idx on public.instructors(status);
create index if not exists instructors_user_id_idx on public.instructors(user_id);

create table if not exists public.course_instructors (
  course_id uuid not null references public.courses(id) on delete cascade,
  instructor_id uuid not null references public.instructors(id) on delete cascade,
  is_primary boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (course_id, instructor_id)
);

create unique index if not exists one_primary_instructor_per_course
  on public.course_instructors(course_id) where is_primary;

alter table public.course_lesson_content
  add column if not exists thumbnail_url text;

alter table public.contacts
  add column if not exists status text not null default 'new'
    check (status in ('new', 'reviewing', 'contacted', 'resolved', 'archived')),
  add column if not exists admin_notes text,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

alter table public.career_planning_requests
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists admin_notes text,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

-- Course management was missing an admin write policy even though the UI exposed CRUD.
grant select, insert, update, delete on public.courses to authenticated;
drop policy if exists "Admins can manage courses" on public.courses;
create policy "Admins can manage courses"
  on public.courses for all to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

-- Instructor profiles: public users see approved instructors only; applicants see their own row;
-- administrators can inspect pending and rejected applications.
alter table public.instructors enable row level security;
revoke all on public.instructors from anon, authenticated;
grant select (
  id, full_name, professional_title, headline, bio, avatar_url, qualifications,
  subjects, specializations, experience_years, teaching_languages, public_email,
  public_phone, website_url, linkedin_url, youtube_url, status, is_featured
) on public.instructors to anon, authenticated;
grant insert (
  user_id, full_name, professional_title, headline, bio, avatar_url, qualifications,
  subjects, specializations, experience_years, teaching_languages, public_email,
  public_phone, website_url, linkedin_url, youtube_url
) on public.instructors to authenticated;
grant update (
  full_name, professional_title, headline, bio, avatar_url, qualifications,
  subjects, specializations, experience_years, teaching_languages,
  public_email, public_phone, website_url, linkedin_url, youtube_url, updated_at
) on public.instructors to authenticated;

drop policy if exists "Public can view approved instructors" on public.instructors;
create policy "Public can view approved instructors"
  on public.instructors for select to anon, authenticated
  using (status = 'approved');

drop policy if exists "Instructors can view their own profile" on public.instructors;
create policy "Instructors can view their own profile"
  on public.instructors for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Instructors can submit their own profile" on public.instructors;
create policy "Instructors can submit their own profile"
  on public.instructors for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and is_featured = false
    and reviewed_by is null
  );

drop policy if exists "Instructors can update their own profile" on public.instructors;
create policy "Instructors can update their own profile"
  on public.instructors for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Admins can review all instructor profiles" on public.instructors;
create policy "Admins can review all instructor profiles"
  on public.instructors for select to authenticated
  using (private.is_admin((select auth.uid())));


-- Owners retrieve their own full application through a checked RPC so private
-- ownership/moderation columns are never exposed by the public table grants.
create or replace function public.get_my_instructor_profile()
returns setof public.instructors
language sql
stable
security definer
set search_path = ''
as $function$
  select i.*
    from public.instructors i
   where i.user_id = (select auth.uid());
$function$;

revoke all on function public.get_my_instructor_profile() from public, anon;
grant execute on function public.get_my_instructor_profile() to authenticated;

-- Administrator list RPC returns moderation fields only after a database role check.
create or replace function public.admin_list_instructors()
returns setof public.instructors
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not private.is_admin((select auth.uid())) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  return query select i.* from public.instructors i order by i.created_at desc;
end;
$function$;

revoke all on function public.admin_list_instructors() from public, anon;
grant execute on function public.admin_list_instructors() to authenticated;

-- The profile owner has column-level UPDATE grants only for biography/contact fields.
-- Moderation state and featured status are changed through this checked RPC.
create or replace function public.review_instructor(
  p_instructor_id uuid,
  p_status text,
  p_is_featured boolean default false,
  p_admin_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin((select auth.uid())) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_status not in ('pending', 'approved', 'rejected', 'suspended') then
    raise exception 'Invalid instructor status';
  end if;

  update public.instructors
     set status = p_status,
         is_featured = case when p_status = 'approved' then coalesce(p_is_featured, false) else false end,
         admin_notes = p_admin_notes,
         approved_at = case
           when p_status = 'approved' then coalesce(approved_at, now())
           else null
         end,
         reviewed_by = (select auth.uid()),
         updated_at = now()
   where id = p_instructor_id;

  if not found then
    raise exception 'Instructor profile not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.review_instructor(uuid, text, boolean, text) from public, anon;
grant execute on function public.review_instructor(uuid, text, boolean, text) to authenticated;

-- A public course displays only verified instructors; admins can maintain assignments.
alter table public.course_instructors enable row level security;
grant select on public.course_instructors to anon, authenticated;
grant insert, update, delete on public.course_instructors to authenticated;

drop policy if exists "Public can view published course instructor assignments" on public.course_instructors;
create policy "Public can view published course instructor assignments"
  on public.course_instructors for select to anon, authenticated
  using (
    exists (
      select 1
        from public.courses c
        join public.instructors i on i.id = course_instructors.instructor_id
       where c.id = course_instructors.course_id
         and c.published = true
         and i.status = 'approved'
    )
  );

drop policy if exists "Admins can manage course instructor assignments" on public.course_instructors;
create policy "Admins can manage course instructor assignments"
  on public.course_instructors for all to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

-- Instructor image uploads are allowed only in the authenticated user's own folder.
-- Existing admin-only image policies continue to govern all other folders.
drop policy if exists "Instructors can upload their own profile images" on storage.objects;
create policy "Instructors can upload their own profile images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'images'
    and (storage.foldername(name))[1] = 'tutors'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and storage.extension(name) = any (array['jpg','jpeg','png','gif','webp'])
  );

-- Contact inbox review actions are restricted to administrators.
grant update (status, admin_notes, reviewed_at, reviewed_by) on public.contacts to authenticated;
drop policy if exists "Admins can update contact submissions" on public.contacts;
create policy "Admins can update contact submissions"
  on public.contacts for update to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

grant update (status, admin_notes, reviewed_at, reviewed_by) on public.career_planning_requests to authenticated;
drop policy if exists "Admins can update career planning requests" on public.career_planning_requests;
create policy "Admins can update career planning requests"
  on public.career_planning_requests for update to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

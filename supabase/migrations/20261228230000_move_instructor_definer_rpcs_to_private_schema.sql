-- Move privileged instructor RPC implementations out of the exposed public schema.
-- Public RPC names/signatures remain stable for the React client, but are INVOKER wrappers.
-- The SECURITY DEFINER implementations are only in the private schema and enforce auth.uid().

create or replace function private.get_my_instructor_profile()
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

create or replace function private.admin_list_instructors()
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

  return query
    select i.*
      from public.instructors i
     order by i.created_at desc;
end;
$function$;

create or replace function private.review_instructor(
  p_instructor_id uuid,
  p_status text,
  p_is_featured boolean default false,
  p_admin_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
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
$function$;

revoke all on function private.get_my_instructor_profile() from public, anon, authenticated;
revoke all on function private.admin_list_instructors() from public, anon, authenticated;
revoke all on function private.review_instructor(uuid, text, boolean, text) from public, anon, authenticated;
grant execute on function private.get_my_instructor_profile() to authenticated;
grant execute on function private.admin_list_instructors() to authenticated;
grant execute on function private.review_instructor(uuid, text, boolean, text) to authenticated;

create or replace function public.get_my_instructor_profile()
returns setof public.instructors
language sql
stable
security invoker
set search_path = public, private
as $function$
  select * from private.get_my_instructor_profile();
$function$;

create or replace function public.admin_list_instructors()
returns setof public.instructors
language sql
stable
security invoker
set search_path = public, private
as $function$
  select * from private.admin_list_instructors();
$function$;

create or replace function public.review_instructor(
  p_instructor_id uuid,
  p_status text,
  p_is_featured boolean default false,
  p_admin_notes text default null
)
returns void
language sql
security invoker
set search_path = public, private
as $function$
  select private.review_instructor(
    p_instructor_id,
    p_status,
    p_is_featured,
    p_admin_notes
  );
$function$;

revoke all on function public.get_my_instructor_profile() from public, anon, authenticated;
revoke all on function public.admin_list_instructors() from public, anon, authenticated;
revoke all on function public.review_instructor(uuid, text, boolean, text) from public, anon, authenticated;
grant execute on function public.get_my_instructor_profile() to authenticated;
grant execute on function public.admin_list_instructors() to authenticated;
grant execute on function public.review_instructor(uuid, text, boolean, text) to authenticated;

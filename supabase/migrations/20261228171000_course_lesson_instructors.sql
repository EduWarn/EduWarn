-- Allow admins to assign one or more approved instructors to individual lessons.
create table if not exists public.course_lesson_instructors (
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  instructor_id uuid not null references public.instructors(id) on delete cascade,
  is_primary boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (lesson_id, instructor_id)
);

create index if not exists course_lesson_instructors_instructor_idx
  on public.course_lesson_instructors(instructor_id);

alter table public.course_lesson_instructors enable row level security;

drop policy if exists "Admins manage lesson instructors" on public.course_lesson_instructors;
create policy "Admins manage lesson instructors"
  on public.course_lesson_instructors
  for all to authenticated
  using (private.is_admin((select auth.uid())))
  with check (
    private.is_admin((select auth.uid()))
    and exists (
      select 1 from public.instructors i
      where i.id = instructor_id and i.status = 'approved'
    )
  );

drop policy if exists "Public can view instructors on published lessons" on public.course_lesson_instructors;
create policy "Public can view instructors on published lessons"
  on public.course_lesson_instructors
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.course_lessons l
      join public.course_modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      where l.id = course_lesson_instructors.lesson_id
        and c.published = true
    )
    and exists (
      select 1 from public.instructors i
      where i.id = instructor_id and i.status = 'approved'
    )
  );

grant select on public.course_lesson_instructors to anon, authenticated;
grant insert, update, delete on public.course_lesson_instructors to authenticated;

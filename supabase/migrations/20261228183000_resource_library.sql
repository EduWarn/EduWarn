create table if not exists public.resource_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  resource_type text not null check (resource_type in ('model_question_set','solution','formula_sheet','research_paper','exam_kit','notes','worksheet','reference')),
  subject text not null default '',
  grade_level text not null default '',
  file_url text not null,
  thumbnail_url text,
  tags text[] not null default '{}',
  published boolean not null default false,
  featured boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists resource_items_public_listing_idx on public.resource_items (published, featured desc, created_at desc);
create index if not exists resource_items_type_subject_idx on public.resource_items (resource_type, subject);
alter table public.resource_items enable row level security;
drop policy if exists "Public can read published resources" on public.resource_items;
create policy "Public can read published resources" on public.resource_items for select to anon, authenticated using (published = true);
drop policy if exists "Admins manage resources" on public.resource_items;
create policy "Admins manage resources" on public.resource_items for all to authenticated using (private.is_admin((select auth.uid()))) with check (private.is_admin((select auth.uid())));
grant select on public.resource_items to anon, authenticated;
grant insert, update, delete on public.resource_items to authenticated;
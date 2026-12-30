-- Restore administrator publishing permissions for articles.
drop policy if exists "Admins can create blog posts" on public.blog_posts;
create policy "Admins can create blog posts" on public.blog_posts
for insert to authenticated
with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins can update blog posts" on public.blog_posts;
create policy "Admins can update blog posts" on public.blog_posts
for update to authenticated
using (private.is_admin((select auth.uid())))
with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins can delete blog posts" on public.blog_posts;
create policy "Admins can delete blog posts" on public.blog_posts
for delete to authenticated
using (private.is_admin((select auth.uid())));

-- Store downloadable public learning resources separately from profile images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resources', 'resources', true, 52428800,
  array[
    'application/pdf','image/jpeg','image/png','image/webp','image/gif',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload resource files" on storage.objects;
create policy "Admins upload resource files" on storage.objects
for insert to authenticated
with check (bucket_id = 'resources' and private.is_admin((select auth.uid())));

drop policy if exists "Admins update resource files" on storage.objects;
create policy "Admins update resource files" on storage.objects
for update to authenticated
using (bucket_id = 'resources' and private.is_admin((select auth.uid())))
with check (bucket_id = 'resources' and private.is_admin((select auth.uid())));

drop policy if exists "Admins delete resource files" on storage.objects;
create policy "Admins delete resource files" on storage.objects
for delete to authenticated
using (bucket_id = 'resources' and private.is_admin((select auth.uid())));

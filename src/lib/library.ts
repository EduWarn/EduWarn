import { supabase } from '@/integrations/supabase/client';

export type LibraryItem = {
  id: string;
  title: string;
  summary: string;
  type: 'Course' | 'Article' | 'Video';
  external?: boolean;
  subject: string;
  imageUrl: string | null;
  publishedAt: string | null;
  href: string;
  tags: string[];
};

export async function fetchLibraryItems(): Promise<LibraryItem[]> {
  const [coursesResult, articlesResult, videosResult] = await Promise.all([
    supabase
      .from('courses')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('blog_posts')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('eduwarn_youtube_videos')
      .select('video_id,title,description,thumbnail_url,video_url,published_at,tags')
      .eq('is_public', true)
      .order('published_at', { ascending: false })
      .limit(100),
  ]);

  if (coursesResult.error) throw coursesResult.error;
  if (articlesResult.error) throw articlesResult.error;
  if (videosResult.error) throw videosResult.error;

  const courses = ((coursesResult.data ?? []) as unknown as Record<string, unknown>[]).map((item) => ({
    id: String(item.id),
    title: String(item.title ?? 'Untitled course'),
    summary: String(item.description ?? ''),
    type: 'Course' as const,
    subject: String(item.subject ?? 'Learning'),
    imageUrl: typeof item.image_url === 'string' ? item.image_url : null,
    publishedAt: typeof item.updated_at === 'string' ? item.updated_at : typeof item.created_at === 'string' ? item.created_at : null,
    href: `/course/${String(item.id)}`,
    tags: [String(item.subject ?? 'Learning')].filter(Boolean),
  }));

  const articles = ((articlesResult.data ?? []) as unknown as Record<string, unknown>[]).map((item) => ({
    id: String(item.id),
    title: String(item.title ?? 'Untitled article'),
    summary: String(item.excerpt ?? ''),
    type: 'Article' as const,
    subject: Array.isArray(item.tags) && item.tags.length ? String(item.tags[0]) : 'Ideas & knowledge',
    imageUrl: typeof item.featured_image === 'string' ? item.featured_image : null,
    publishedAt: typeof item.updated_at === 'string' ? item.updated_at : typeof item.created_at === 'string' ? item.created_at : null,
    href: `/blog/${String(item.slug)}`,
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
  }));

  const videos = ((videosResult.data ?? []) as unknown as Record<string, unknown>[]).map((item) => ({
    id: String(item.video_id),
    title: String(item.title ?? 'Untitled video'),
    summary: String(item.description ?? ''),
    type: 'Video' as const,
    subject: 'EduWarn YouTube',
    imageUrl: typeof item.thumbnail_url === 'string' ? item.thumbnail_url : null,
    publishedAt: typeof item.published_at === 'string' ? item.published_at : null,
    href: String(item.video_url ?? ''),
    external: true,
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
  })).filter((item) => item.href.startsWith('https://'));

  return [...courses, ...articles, ...videos].sort((a, b) =>
    new Date(b.publishedAt ?? 0).getTime() - new Date(a.publishedAt ?? 0).getTime()
  );
}

export function searchLibrary(items: LibraryItem[], query: string): LibraryItem[] {
  const term = query.trim().toLocaleLowerCase();
  if (!term) return items;

  return items.filter((item) => [
    item.title,
    item.summary,
    item.subject,
    item.type,
    ...item.tags,
  ].join(' ').toLocaleLowerCase().includes(term));
}

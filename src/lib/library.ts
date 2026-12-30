import { supabase } from '@/integrations/supabase/client';

export type ResourceKind = 'model_question_set' | 'solution' | 'formula_sheet' | 'research_paper' | 'exam_kit' | 'notes' | 'worksheet' | 'reference';
export type LibraryItem = {
  id: string;
  title: string;
  summary: string;
  type: string;
  resourceType: ResourceKind;
  subject: string;
  gradeLevel: string;
  imageUrl: string | null;
  publishedAt: string | null;
  href: string;
  tags: string[];
  featured: boolean;
  external?: boolean;
};

export const resourceLabels: Record<ResourceKind,string> = {
  model_question_set: 'Model question sets',
  solution: 'Solved papers & solutions',
  formula_sheet: 'Formula sheets',
  research_paper: 'Research papers',
  exam_kit: 'Exam kits',
  notes: 'Study notes',
  worksheet: 'Worksheets',
  reference: 'Reference material',
};

export async function fetchLibraryItems(): Promise<LibraryItem[]> {
  const { data, error } = await (supabase as any).from('resource_items')
    .select('id,title,slug,summary,resource_type,subject,grade_level,file_url,thumbnail_url,tags,featured,created_at')
    .eq('published', true)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((item: any) => {
    let href = String(item.file_url ?? '');
    try {
      const fileUrl = new URL(href);
      if (fileUrl.pathname.includes('/storage/v1/object/public/resources/')) {
        fileUrl.searchParams.set('download', String(item.title ?? 'resource'));
      }
      href = fileUrl.toString();
    } catch { return null; }
    return ({
    id: String(item.id),
    title: String(item.title),
    summary: String(item.summary ?? ''),
    type: resourceLabels[item.resource_type as ResourceKind] || 'Learning resource',
    resourceType: item.resource_type as ResourceKind,
    subject: String(item.subject ?? ''),
    gradeLevel: String(item.grade_level ?? ''),
    imageUrl: typeof item.thumbnail_url === 'string' ? item.thumbnail_url : null,
    publishedAt: typeof item.created_at === 'string' ? item.created_at : null,
    href,
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
    featured: Boolean(item.featured),
    external: true,
  });
  }).filter((item: LibraryItem | null): item is LibraryItem => !!item && (item.href.startsWith('https://') || item.href.startsWith('http://')));
}

export function searchLibrary(items: LibraryItem[], query: string): LibraryItem[] {
  const term = query.trim().toLocaleLowerCase();
  if (!term) return items;
  return items.filter(item => [item.title,item.summary,item.subject,item.gradeLevel,item.type,...item.tags].join(' ').toLocaleLowerCase().includes(term));
}

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Youtube, Search, AlertCircle, CheckCircle2, Link2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type Video = {
  video_id: string; title: string; thumbnail_url: string | null; video_url: string;
  published_at: string | null; matched_lesson_id: string | null; mapping_status: string;
  mapping_score: number | null; mapping_reason: string | null;
};
type Lesson = { id: string; title: string; module_id: string };
type Module = { id: string; title: string; course_id: string };
type Course = { id: string; title: string; subject: string | null };

const AdminYouTube: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-youtube-library'],
    queryFn: async () => {
      const [videos, lessons, modules, courses] = await Promise.all([
        supabase.from('eduwarn_youtube_videos').select('*').order('published_at', { ascending: false }),
        supabase.from('course_lessons').select('id,title,module_id'),
        supabase.from('course_modules').select('id,title,course_id'),
        supabase.from('courses').select('id,title,subject'),
      ]);
      for (const result of [videos, lessons, modules, courses]) if (result.error) throw result.error;
      return { videos: (videos.data ?? []) as Video[], lessons: (lessons.data ?? []) as Lesson[], modules: (modules.data ?? []) as Module[], courses: (courses.data ?? []) as Course[] };
    },
  });

  const sync = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('youtube-videos', { body: { action: 'sync' } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (result) => {
      toast.success(`YouTube sync complete: ${result.total} videos imported, ${result.matched} mapped.`);
      queryClient.invalidateQueries({ queryKey: ['admin-youtube-library'] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const mapping = useMutation({
    mutationFn: async ({ videoId, lessonId }: { videoId: string; lessonId: string }) => {
      const { error } = await supabase.from('eduwarn_youtube_videos').update({
        matched_lesson_id: lessonId || null,
        mapping_status: lessonId ? 'manual' : 'unmatched',
        mapping_reason: lessonId ? 'Manually assigned by an EduWarn editor' : 'Removed manual assignment',
        mapping_score: null,
      }).eq('video_id', videoId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-youtube-library'] }),
    onError: (error: Error) => toast.error(error.message),
  });

  const lessonLabels = useMemo(() => {
    const modules = new Map((data?.modules ?? []).map((item) => [item.id, item]));
    const courses = new Map((data?.courses ?? []).map((item) => [item.id, item]));
    return new Map((data?.lessons ?? []).map((lesson) => {
      const module = modules.get(lesson.module_id);
      const course = module ? courses.get(module.course_id) : null;
      return [lesson.id, [course?.title, module?.title, lesson.title].filter(Boolean).join(' / ')];
    }));
  }, [data]);

  const groupedLessons = useMemo(() => {
    const groups = new Map<string, Lesson[]>();
    for (const lesson of data?.lessons ?? []) {
      const module = data?.modules.find(item => item.id === lesson.module_id);
      const course = module ? data?.courses.find(item => item.id === module.course_id) : null;
      const label = [course?.title || 'Course', module?.title || 'Chapter'].join(' / ');
      groups.set(label, [...(groups.get(label) ?? []), lesson]);
    }
    return [...groups.entries()].map(([label, lessons]) => ({ label, lessons }));
  }, [data]);

  const videos = (data?.videos ?? []).filter((video) => {
    const matchesSearch = !search || video.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || video.mapping_status === filter;
    return matchesSearch && matchesFilter;
  });

  const summary = {
    total: data?.videos.length ?? 0,
    matched: data?.videos.filter((v) => ['matched', 'manual'].includes(v.mapping_status)).length ?? 0,
    review: data?.videos.filter((v) => v.mapping_status === 'needs_review').length ?? 0,
    unmatched: data?.videos.filter((v) => v.mapping_status === 'unmatched').length ?? 0,
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Content connections</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">YouTube library</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Import channel videos, then attach each one to the correct course lesson. You can also choose videos directly while creating a lesson.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline"><Link to="/admin/courses">Courses & lessons</Link></Button>
          <Button onClick={() => sync.mutate()} disabled={sync.isPending} className="shrink-0">
            <RefreshCw className={`mr-2 h-4 w-4 ${sync.isPending ? 'animate-spin' : ''}`}/>
            {sync.isPending ? 'Importing channel archive…' : 'Sync channel videos'}
          </Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-4">
        {[['Imported', summary.total, Youtube], ['Mapped', summary.matched, CheckCircle2], ['Needs review', summary.review, AlertCircle], ['Unmatched', summary.unmatched, Link2]].map(([label, value, Icon]: any) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between text-muted-foreground"><span className="text-xs font-medium">{label}</span><Icon size={16}/></div>
            <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search videos…" className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm"/></label>
        <select value={filter} onChange={(e)=>setFilter(e.target.value)} className="h-11 rounded-lg border border-border bg-card px-3 text-sm">
          <option value="all">All videos</option><option value="matched">Automatically mapped</option><option value="manual">Manually mapped</option><option value="needs_review">Needs review</option><option value="unmatched">Unmatched</option>
        </select>
      </div>

      {!isLoading && !data?.lessons.length && <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">No course lessons yet</p><p className="mt-1 text-sm text-muted-foreground">Create a course, add chapters and lessons, then map videos to the topics they teach.</p></div><Button asChild><Link to="/admin/courses">Create a course</Link></Button></div>}

      {isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading YouTube library…</p> : !data?.videos.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center"><Youtube className="mx-auto h-8 w-8 text-primary"/><h2 className="mt-3 font-semibold">No videos imported yet</h2><p className="mt-1 text-sm text-muted-foreground">Run the first sync to import all public uploads from the official channel.</p></div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="divide-y divide-border">
            {videos.map((video) => (
              <article key={video.video_id} className="grid gap-3 p-4 md:grid-cols-[160px_1fr_1fr] md:items-center">
                <a href={video.video_url} target="_blank" rel="noreferrer" className="relative block aspect-video overflow-hidden rounded-lg bg-muted">
                  {video.thumbnail_url && <img src={video.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover"/>}
                  <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-[10px] font-semibold text-white">{video.mapping_status.replace('_',' ')}</span>
                </a>
                <div className="min-w-0">
                  <a href={video.video_url} target="_blank" rel="noreferrer" className="line-clamp-2 text-sm font-semibold hover:text-primary">{video.title}</a>
                  <p className="mt-1 text-xs text-muted-foreground">{video.published_at ? new Date(video.published_at).toLocaleDateString() : 'Publication date unavailable'}</p>
                  {video.mapping_reason && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{video.mapping_reason}</p>}
                </div>
                <label className="block min-w-0">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Course topic</span>
                  <select value={video.matched_lesson_id ?? ''} disabled={mapping.isPending} onChange={(e)=>mapping.mutate({videoId:video.video_id,lessonId:e.target.value})} className="h-10 w-full rounded-lg border border-border bg-background px-2 text-xs">
                    <option value="">Not assigned</option>
                    {groupedLessons.map(group => <optgroup key={group.label} label={group.label}>{group.lessons.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}</optgroup>)}
                  </select>
                </label>
              </article>
            ))}
            {!videos.length && <p className="p-8 text-center text-sm text-muted-foreground">No videos match this filter.</p>}
          </div>
        </div>
      )}
      <p className="text-xs leading-5 text-muted-foreground">Automatic matching uses video titles, descriptions, tags and your course structure. Ambiguous matches remain in the review queue rather than being silently attached to the wrong lesson.</p>
    </div>
  );
};

export default AdminYouTube;

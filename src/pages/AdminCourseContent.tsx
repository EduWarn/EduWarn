import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  useCourseContent, useSaveModule, useDeleteModule, useSaveLesson, useDeleteLesson, CourseLesson,
} from '@/hooks/useCourseContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, BookOpen, Clock3, Image as ImageIcon, Pencil, PlayCircle, Plus, Trash2, Video, ListPlus, Youtube, X, CheckCircle2 } from 'lucide-react';
import CourseInstructorAssignment from '@/components/admin/CourseInstructorAssignment';
import LessonInstructorAssignment from '@/components/admin/LessonInstructorAssignment';
import { toast } from 'sonner';

type ModuleForm = { id?: string; title: string; description: string };
type LessonEditor = Partial<CourseLesson> & { module_id: string; youtube_video_id?: string };
type BulkLessonForm = { module_id: string; titles: string };
type YouTubeLibraryVideo = { video_id: string; title: string; thumbnail_url: string | null; video_url: string; published_at: string | null; matched_lesson_id: string | null; mapping_status: string };

const AdminCourseContent: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { data: course } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const { data, error } = await supabase.from('courses').select('id,title,published').eq('id', courseId!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });
  const { data: modules, isLoading } = useCourseContent(courseId);
  const queryClient = useQueryClient();
  const { data: youtubeVideos = [], isLoading: youtubeLoading, isError: youtubeError } = useQuery<YouTubeLibraryVideo[]>({
    queryKey: ['course-editor-youtube-library'],
    queryFn: async () => {
      const { data, error } = await supabase.from('eduwarn_youtube_videos')
        .select('video_id,title,thumbnail_url,video_url,published_at,matched_lesson_id,mapping_status')
        .eq('is_public', true)
        .order('published_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as YouTubeLibraryVideo[];
    },
  });
  const saveModule = useSaveModule();
  const deleteModule = useDeleteModule();
  const saveLesson = useSaveLesson();
  const deleteLesson = useDeleteLesson();

  const [moduleForm, setModuleForm] = useState<ModuleForm | null>(null);
  const [lessonForm, setLessonForm] = useState<LessonEditor | null>(null);
  const [bulkLessonForm, setBulkLessonForm] = useState<BulkLessonForm | null>(null);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [youtubeSearch, setYoutubeSearch] = useState('');

  const filteredYoutubeVideos = useMemo(() => {
    const term = youtubeSearch.trim().toLowerCase();
    if (!term) return youtubeVideos.slice(0, 6);
    return youtubeVideos.filter(video => video.title.toLowerCase().includes(term)).slice(0, 10);
  }, [youtubeVideos, youtubeSearch]);

  const updateLessonVideo = (value: string) => {
    if (!lessonForm) return;
    const previousAuto = getYouTubeThumbnail(lessonForm.video_url || '');
    const nextAuto = getYouTubeThumbnail(value);
    const currentThumbnail = lessonForm.thumbnail_url || '';
    const shouldReplace = !currentThumbnail || currentThumbnail === previousAuto;
    setLessonForm({
      ...lessonForm,
      video_url: value,
      thumbnail_url: shouldReplace ? (nextAuto || '') : currentThumbnail,
      youtube_video_id: '',
    });
  };

  const chooseYoutubeVideo = (video: YouTubeLibraryVideo) => {
    if (!lessonForm) return;
    setLessonForm({
      ...lessonForm,
      video_url: video.video_url,
      thumbnail_url: video.thumbnail_url || getYouTubeThumbnail(video.video_url) || '',
      youtube_video_id: video.video_id,
    });
  };

  const handleBulkLessonSave = async () => {
    if (!bulkLessonForm || !courseId) return;
    const titles = bulkLessonForm.titles.split(/\r?\n/).map(title => title.trim()).filter(Boolean);
    if (!titles.length) {
      toast.error('Enter at least one lesson title.');
      return;
    }
    if (titles.length > 100) {
      toast.error('Add no more than 100 lessons at a time.');
      return;
    }
    const module = modules?.find(item => item.id === bulkLessonForm.module_id);
    setBulkSaving(true);
    try {
      const { error } = await supabase.from('course_lessons').insert(titles.map((title, index) => ({
        module_id: bulkLessonForm.module_id,
        title,
        sort_order: (module?.lessons.length ?? 0) + index,
      })));
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['course-content', courseId] });
      toast.success(`${titles.length} lesson${titles.length === 1 ? '' : 's'} added.`);
      setBulkLessonForm(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not add these lessons.');
    } finally {
      setBulkSaving(false);
    }
  };

  if (!courseId) return null;

  const totalLessons = modules?.reduce((count, module) => count + module.lessons.length, 0) ?? 0;

  const handlePublishToggle = async () => {
    if (!course) return;
    const nextPublished = !course.published;
    if (nextPublished && totalLessons === 0) {
      toast.error('Add at least one lesson before publishing this course.');
      return;
    }
    setPublishing(true);
    try {
      const { error } = await supabase.from('courses').update({ published: nextPublished, updated_at: new Date().toISOString() }).eq('id', courseId);
      if (error) throw error;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['course', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['admin-courses'] }),
        queryClient.invalidateQueries({ queryKey: ['courses-published'] }),
        queryClient.invalidateQueries({ queryKey: ['courses-count'] }),
      ]);
      toast.success(nextPublished ? 'Course published. It is now visible to learners.' : 'Course unpublished.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update course publishing status.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <Link to="/admin/courses" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Back to courses</Link>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-secondary">Course editor / Curriculum</p>
          <h1 className="mt-2 truncate text-2xl font-bold text-foreground md:text-3xl">{course?.title || 'Course curriculum'}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{modules?.length ?? 0} chapters · {totalLessons} lessons · {course?.published ? 'Live for learners' : 'Draft — only editors can see it'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {course && <CourseInstructorAssignment courseId={courseId} courseTitle={course.title} />}
          <Link to="/admin/courses" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-3 text-xs font-semibold text-muted-foreground hover:bg-subtle">Course settings</Link>
          <Button variant={course?.published ? 'outline' : 'default'} onClick={handlePublishToggle} disabled={publishing || !course || (!course.published && totalLessons === 0)}>{publishing ? 'Saving…' : course?.published ? 'Unpublish' : 'Publish course'}</Button>
          <Button onClick={() => setModuleForm({ title: '', description: '' })}><Plus className="mr-1.5 h-4 w-4" /> Add chapter</Button>
        </div>
      </header>

      {isLoading && <div className="space-y-4">{[1,2].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}</div>}

      {modules?.map((module, moduleIndex) => (
        <Card key={module.id} className="overflow-hidden border-border shadow-none">
          <CardHeader className="flex-row items-start justify-between gap-3 bg-[#F8F7F3] px-4 py-4 sm:px-5">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAE9F7] text-xs font-bold text-[#7375D8]">{String(moduleIndex + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <CardTitle className="text-base sm:text-lg">{module.title}</CardTitle>
                {module.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{module.description}</p>}
                <p className="mt-1 text-[11px] text-muted-foreground">{module.lessons.length} lessons</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button size="icon" variant="outline" className="h-9 w-9" onClick={() => setModuleForm({ id: module.id, title: module.title, description: module.description || '' })} aria-label="Edit chapter"><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="outline" className="h-9 w-9 text-destructive" onClick={() => {
                if (window.confirm('Delete this chapter and all its lessons?')) deleteModule.mutate({ id: module.id, course_id: courseId });
              }} aria-label="Delete chapter"><Trash2 className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 p-3 sm:p-5">
            {module.lessons.map((lesson, lessonIndex) => {
              const thumbnail = lesson.thumbnail_url || getYouTubeThumbnail(lesson.video_url || '');
              return (
                <div key={lesson.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-2.5 sm:p-3">
                  <span className="relative h-[54px] w-20 shrink-0 overflow-hidden rounded-lg bg-[#202436] sm:h-[64px] sm:w-28">
                    {thumbnail ? <img src={thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-white/60"><ImageIcon className="h-5 w-5" /></span>}
                    {lesson.video_url && <span className="absolute bottom-1 right-1 rounded bg-black/70 p-1 text-white"><PlayCircle className="h-3 w-3" /></span>}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 text-[10px] font-bold text-muted-foreground">{String(lessonIndex + 1).padStart(2, '0')}</span>
                      <p className="truncate text-sm font-semibold text-foreground">{lesson.title}</p>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      {lesson.duration_minutes ? <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{lesson.duration_minutes} min</span> : <span>Duration not set</span>}
                      {lesson.video_url && <span className="inline-flex items-center gap-1"><Video className="h-3 w-3" />Video added</span>}
                      {lesson.content?.trim() && <span>Notes added</span>}
                    </div>
                  </div>
                  <LessonInstructorAssignment lessonId={lesson.id} lessonTitle={lesson.title} compact />
                  <Button size="icon" variant="ghost" className="h-9 w-9 shrink-0" onClick={() => { setYoutubeSearch(''); setLessonForm({ ...lesson, module_id: module.id, youtube_video_id: youtubeLoading || youtubeError ? undefined : (youtubeVideos.find(video => video.matched_lesson_id === lesson.id)?.video_id || '') }); }} aria-label={'Edit ' + lesson.title}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 shrink-0 text-destructive" onClick={() => {
                    if (window.confirm('Delete this lesson?')) deleteLesson.mutate({ id: lesson.id, course_id: courseId });
                  }} aria-label={'Delete ' + lesson.title}><Trash2 className="h-4 w-4" /></Button>
                </div>
              );
            })}
            {module.lessons.length === 0 && <div className="rounded-xl border border-dashed border-border px-4 py-7 text-center text-xs text-muted-foreground">No lessons in this chapter yet.</div>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => setLessonForm({ module_id: module.id, title: '', video_url: '', thumbnail_url: '', content: '', attachment_url: '', duration_minutes: null, sort_order: module.lessons.length, youtube_video_id: '' })}><Plus className="mr-1.5 h-4 w-4" /> Add lesson</Button>
              <Button size="sm" variant="ghost" className="w-full sm:w-auto" onClick={() => setBulkLessonForm({ module_id: module.id, titles: '' })}><ListPlus className="mr-1.5 h-4 w-4" /> Add multiple lessons</Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {!isLoading && !modules?.length && <Card className="border-dashed border-border shadow-none"><CardContent className="py-14 text-center"><BookOpen className="mx-auto h-8 w-8 text-secondary" /><h2 className="mt-3 font-semibold">Start building the curriculum</h2><p className="mt-1 text-sm text-muted-foreground">Add the first chapter, then create lessons with videos, thumbnails and notes.</p><Button className="mt-5" onClick={() => setModuleForm({ title: '', description: '' })}><Plus className="mr-2 h-4 w-4" /> Add first chapter</Button></CardContent></Card>}

      <Dialog open={!!moduleForm} onOpenChange={open => { if (!open) setModuleForm(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{moduleForm?.id ? 'Edit chapter' : 'Add chapter'}</DialogTitle></DialogHeader>
          {moduleForm && <div className="space-y-4">
            <div><Label>Chapter title *</Label><Input value={moduleForm.title} onChange={e => setModuleForm({ ...moduleForm, title: e.target.value })} placeholder="e.g. Chapter 1 — Measurement" /></div>
            <div><Label>Short chapter description</Label><Textarea rows={3} value={moduleForm.description} onChange={e => setModuleForm({ ...moduleForm, description: e.target.value })} placeholder="What this chapter covers" /></div>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setModuleForm(null)}>Cancel</Button><Button disabled={!moduleForm?.title.trim() || saveModule.isPending} onClick={() => {
            if (!moduleForm) return;
            saveModule.mutate({ id: moduleForm.id, course_id: courseId, title: moduleForm.title.trim(), description: moduleForm.description, sort_order: moduleForm.id ? (modules?.findIndex(m => m.id === moduleForm.id) ?? 0) : (modules?.length ?? 0) }, { onSuccess: () => setModuleForm(null) });
          }}>Save chapter</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!bulkLessonForm} onOpenChange={open => { if (!open) setBulkLessonForm(null); }}>
        <DialogContent className="max-w-xl">
          <DialogHeader><DialogTitle>Add several lessons at once</DialogTitle></DialogHeader>
          {bulkLessonForm && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Paste or type lesson titles. Put each lesson on a separate line. The order here becomes the order learners see.</p>
              <Textarea rows={9} value={bulkLessonForm.titles} onChange={e => setBulkLessonForm({ ...bulkLessonForm, titles: e.target.value })} placeholder={'Introduction to the topic\nKey concepts\nWorked examples\nPractice questions'} />
              <p className="text-xs text-muted-foreground">{bulkLessonForm.titles.split(/\r?\n/).map(v => v.trim()).filter(Boolean).length} lesson titles detected · maximum 100 per batch</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkLessonForm(null)}>Cancel</Button>
            <Button onClick={handleBulkLessonSave} disabled={bulkSaving || !bulkLessonForm?.titles.trim()}>{bulkSaving ? 'Adding lessons…' : 'Add lessons'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!lessonForm} onOpenChange={open => { if (!open) setLessonForm(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{lessonForm?.id ? 'Edit lesson' : 'Add lesson'}</DialogTitle></DialogHeader>
          {lessonForm && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
                <div><Label>Lesson title *</Label><Input value={lessonForm.title || ''} onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })} placeholder="e.g. Understanding acceleration" /></div>
                <div><Label>Duration (minutes)</Label><Input type="number" min="0" max="1000" value={lessonForm.duration_minutes ?? ''} onChange={e => setLessonForm({ ...lessonForm, duration_minutes: e.target.value ? Number(e.target.value) : null })} /></div>
              </div>
              <div className="rounded-xl border border-border bg-subtle/40 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold"><Youtube className="h-4 w-4 text-red-600" /> Choose from EduWarn YouTube library</div>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Select an imported channel video. Its link and thumbnail will be added automatically and the video will be attached to this lesson.</p>
                {lessonForm.youtube_video_id && (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-2">
                    <span className="min-w-0 truncate text-xs font-medium">{youtubeVideos.find(video => video.video_id === lessonForm.youtube_video_id)?.title || 'Selected YouTube video'}</span>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setLessonForm({ ...lessonForm, youtube_video_id: '', video_url: '', thumbnail_url: '' })}><X className="mr-1 h-3.5 w-3.5" /> Clear video</Button>
                  </div>
                )}
                <Input className="mt-3 bg-background" value={youtubeSearch} onChange={e => setYoutubeSearch(e.target.value)} placeholder="Search channel videos by title…" />
                <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
                  {youtubeLoading ? <p className="p-3 text-xs text-muted-foreground">Loading channel videos…</p>
                  : youtubeError ? <p className="p-3 text-xs text-muted-foreground">The YouTube library could not be loaded. You can still paste a video URL below.</p>
                  : !youtubeVideos.length ? <div className="p-3 text-xs text-muted-foreground">No imported videos yet. <Link className="font-semibold text-primary underline" to="/admin/youtube">Open the YouTube library and sync your channel</Link>.</div>
                  : !filteredYoutubeVideos.length ? <p className="p-3 text-xs text-muted-foreground">No videos match this search.</p>
                  : filteredYoutubeVideos.map(video => (
                    <button key={video.video_id} type="button" onClick={() => chooseYoutubeVideo(video)} className={'flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-background ' + (lessonForm.youtube_video_id === video.video_id ? 'bg-background ring-1 ring-primary' : '')}>
                      <img src={video.thumbnail_url || getYouTubeThumbnail(video.video_url) || ''} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-md bg-muted object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block line-clamp-2 text-xs font-medium">{video.title}</span>
                        <span className="mt-1 block text-[10px] text-muted-foreground">{video.mapping_status === 'manual' || video.mapping_status === 'matched' ? 'Already mapped · can be reassigned' : 'Available to assign'}</span>
                      </span>
                      {lessonForm.youtube_video_id === video.video_id && <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
                    </button>
                  ))}
                </div>
                {!youtubeSearch && youtubeVideos.length > 6 && <p className="mt-1 text-[10px] text-muted-foreground">Showing the 6 newest videos. Search to find another topic.</p>}
              </div>
              <div><Label>Video URL (YouTube, Vimeo or direct MP4)</Label><Input placeholder="https://youtube.com/watch?v=..." value={lessonForm.video_url || ''} onChange={e => updateLessonVideo(e.target.value)} /></div>
              <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                <div><Label>Lesson thumbnail URL</Label><Input placeholder="Optional image URL" value={lessonForm.thumbnail_url || ''} onChange={e => setLessonForm({ ...lessonForm, thumbnail_url: e.target.value })} /><p className="mt-1 text-[11px] text-muted-foreground">YouTube thumbnails are filled automatically when a YouTube video URL is entered. You can replace it with your own image URL.</p></div>
                <div className="overflow-hidden rounded-xl border border-border bg-subtle">
                  {lessonForm.thumbnail_url ? <img src={lessonForm.thumbnail_url} alt="Lesson thumbnail preview" className="aspect-video h-full w-full object-cover" /> : <div className="flex aspect-video h-full items-center justify-center text-muted-foreground"><ImageIcon className="h-6 w-6" /></div>}
                </div>
              </div>
              <div><Label>Lesson notes / explanation</Label><Textarea rows={7} value={lessonForm.content || ''} onChange={e => setLessonForm({ ...lessonForm, content: e.target.value })} placeholder="Add the explanation that learners will read below the lesson video." /></div>
              <div><Label>Additional resource URL (PDF or link)</Label><Input placeholder="https://..." value={lessonForm.attachment_url || ''} onChange={e => setLessonForm({ ...lessonForm, attachment_url: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter className="mt-2"><Button variant="outline" onClick={() => setLessonForm(null)}>Cancel</Button><Button disabled={!lessonForm?.title?.trim() || saveLesson.isPending} onClick={() => {
            if (!lessonForm) return;
            saveLesson.mutate({ ...lessonForm, course_id: courseId, title: lessonForm.title!.trim(), module_id: lessonForm.module_id! }, { onSuccess: () => { setLessonForm(null); setYoutubeSearch(''); } });
          }}>Save lesson</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

function getYouTubeThumbnail(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).slice(-1)[0] || '';
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? 'https://img.youtube.com/vi/' + id + '/mqdefault.jpg' : null;
  } catch {
    return null;
  }
}

export default AdminCourseContent;

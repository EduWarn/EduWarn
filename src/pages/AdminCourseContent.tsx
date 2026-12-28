import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
import { ArrowLeft, BookOpen, Clock3, Image as ImageIcon, Pencil, PlayCircle, Plus, Trash2, Video } from 'lucide-react';

type ModuleForm = { id?: string; title: string; description: string };

const AdminCourseContent: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { data: course } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const { data, error } = await supabase.from('courses').select('id,title').eq('id', courseId!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });
  const { data: modules, isLoading } = useCourseContent(courseId);
  const saveModule = useSaveModule();
  const deleteModule = useDeleteModule();
  const saveLesson = useSaveLesson();
  const deleteLesson = useDeleteLesson();

  const [moduleForm, setModuleForm] = useState<ModuleForm | null>(null);
  const [lessonForm, setLessonForm] = useState<(Partial<CourseLesson> & { module_id: string }) | null>(null);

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
    });
  };

  if (!courseId) return null;

  const totalLessons = modules?.reduce((count, module) => count + module.lessons.length, 0) ?? 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <Link to="/admin/courses" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Back to courses</Link>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-secondary">Course editor / Curriculum</p>
          <h1 className="mt-2 truncate text-2xl font-bold text-foreground md:text-3xl">{course?.title || 'Course curriculum'}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{modules?.length ?? 0} chapters · {totalLessons} lessons</p>
        </div>
        <Button onClick={() => setModuleForm({ title: '', description: '' })}><Plus className="mr-1.5 h-4 w-4" /> Add chapter</Button>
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
                  <Button size="icon" variant="ghost" className="h-9 w-9 shrink-0" onClick={() => setLessonForm({ ...lesson, module_id: module.id })} aria-label={'Edit ' + lesson.title}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 shrink-0 text-destructive" onClick={() => {
                    if (window.confirm('Delete this lesson?')) deleteLesson.mutate({ id: lesson.id, course_id: courseId });
                  }} aria-label={'Delete ' + lesson.title}><Trash2 className="h-4 w-4" /></Button>
                </div>
              );
            })}
            {module.lessons.length === 0 && <div className="rounded-xl border border-dashed border-border px-4 py-7 text-center text-xs text-muted-foreground">No lessons in this chapter yet.</div>}
            <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => setLessonForm({ module_id: module.id, title: '', video_url: '', thumbnail_url: '', content: '', attachment_url: '', duration_minutes: null, sort_order: module.lessons.length })}><Plus className="mr-1.5 h-4 w-4" /> Add lesson</Button>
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

      <Dialog open={!!lessonForm} onOpenChange={open => { if (!open) setLessonForm(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{lessonForm?.id ? 'Edit lesson' : 'Add lesson'}</DialogTitle></DialogHeader>
          {lessonForm && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
                <div><Label>Lesson title *</Label><Input value={lessonForm.title || ''} onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })} placeholder="e.g. Understanding acceleration" /></div>
                <div><Label>Duration (minutes)</Label><Input type="number" min="0" max="1000" value={lessonForm.duration_minutes ?? ''} onChange={e => setLessonForm({ ...lessonForm, duration_minutes: e.target.value ? Number(e.target.value) : null })} /></div>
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
            saveLesson.mutate({ ...lessonForm, course_id: courseId, title: lessonForm.title!.trim(), module_id: lessonForm.module_id! }, { onSuccess: () => setLessonForm(null) });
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

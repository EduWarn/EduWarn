import React, { useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight, BookOpen, ExternalLink, FileText, PlayCircle } from 'lucide-react';
import TopicVideos from '@/components/TopicVideos';

type Module = { id: string; title: string; sort_order?: number };
type Lesson = { id: string; module_id: string; title: string; sort_order?: number; duration_minutes?: number | null };
type LessonContent = { lesson_id: string; video_url?: string; content?: string; attachment_url?: string };

const CoursePlayer: React.FC<{ courseId: string }> = ({ courseId }) => {
  const [modules, setModules] = useState<Module[]>([]);
  const [lessonsByModule, setLessonsByModule] = useState<Record<string, Lesson[]>>({});
  const [contents, setContents] = useState<Record<string, LessonContent>>({});
  const [loading, setLoading] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const allLessons = useMemo(
    () => modules.flatMap((module) => lessonsByModule[module.id] || []),
    [modules, lessonsByModule],
  );

  const activeLesson = useMemo(
    () => allLessons.find((lesson) => lesson.id === activeLessonId) || null,
    [activeLessonId, allLessons],
  );

  useEffect(() => {
    if (!courseId) return;
    let mounted = true;

    const load = async () => {
      setLoading(true);

      const { data: mods, error: modErr } = await supabase
        .from('course_modules')
        .select('*')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: true });

      if (modErr) {
        console.error('modules error', modErr);
        setLoading(false);
        return;
      }

      if (!mounted) return;
      setModules(mods || []);

      const moduleIds = (mods || []).map((m: any) => m.id);
      if (moduleIds.length === 0) {
        setLessonsByModule({});
        setLoading(false);
        return;
      }

      const { data: lessons, error: lessonsErr } = await supabase
        .from('course_lessons')
        .select('*')
        .in('module_id', moduleIds)
        .order('sort_order', { ascending: true });

      if (lessonsErr) {
        console.error('lessons error', lessonsErr);
        setLoading(false);
        return;
      }

      const grouped: Record<string, Lesson[]> = {};
      (lessons || []).forEach((lesson: Lesson) => {
        grouped[lesson.module_id] = grouped[lesson.module_id] || [];
        grouped[lesson.module_id].push(lesson);
      });

      if (!mounted) return;
      setLessonsByModule(grouped);

      const lessonIds = (lessons || []).map((lesson: any) => lesson.id);
      if (lessonIds.length === 0) {
        setContents({});
        setLoading(false);
        return;
      }

      const { data: contentsData, error: contentErr } = await supabase
        .from('course_lesson_content')
        .select('*')
        .in('lesson_id', lessonIds);

      if (contentErr) {
        console.error('lesson content error', contentErr);
        setLoading(false);
        return;
      }

      const contentMap: Record<string, LessonContent> = {};
      (contentsData || []).forEach((content: any) => {
        contentMap[content.lesson_id] = content;
      });

      if (!mounted) return;
      setContents(contentMap);
      setActiveLessonId(lessonIds[0] || null);
      setLoading(false);
    };

    load();

    return () => {
      mounted = false;
    };
  }, [courseId]);

  if (!courseId) return <div className="rounded-2xl border border-border/60 bg-card p-6">Invalid course</div>;
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-6 w-1/2" />
      </div>
    );
  }

  const activeContent = activeLessonId ? contents[activeLessonId] : null;
  const totalLessons = allLessons.length;
  const safeVideoUrl = activeContent?.video_url ? convertToEmbed(activeContent.video_url) : null;
  const directVideoUrl = activeContent?.video_url ? getDirectVideoUrl(activeContent.video_url) : null;
  const safeAttachment = activeContent?.attachment_url ? getSafeHttpUrl(activeContent.attachment_url) : null;
  const safeLessonHtml = DOMPurify.sanitize(activeContent?.content || '', {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre', 'mark', 'span', 'hr', 'sub', 'sup', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'width', 'height', 'colspan', 'rowspan'],
    FORBID_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6">
      <section className="space-y-5">
        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              Learning path
            </span>
            <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
              Course material
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-foreground">
                {activeLesson?.title || 'Choose a lesson'}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Navigate lesson by lesson and open any attached PDF or study resource directly from the content panel.
              </p>
            </div>
            <div className="rounded-xl bg-primary/10 px-3 py-2 text-right">
              <p className="text-[11px] uppercase tracking-[0.2em] text-primary/70">Current lesson</p>
              <p className="text-sm font-semibold text-primary">{totalLessons} available</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
          {activeLessonId && activeContent ? (
            <>
              {safeVideoUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-black">
                  <iframe
                    title={activeLesson?.title ? activeLesson.title + ' video' : 'Lesson video'}
                    src={safeVideoUrl}
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : directVideoUrl ? (
                <video controls playsInline preload="metadata" className="aspect-video w-full rounded-2xl border border-border/60 bg-black">
                  <source src={directVideoUrl} type="video/mp4" />
                  Your browser does not support embedded video.
                </video>
              ) : (
                <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/30 px-6 text-center text-muted-foreground">
                  <div>
                    <PlayCircle size={28} className="mx-auto mb-2 text-primary" />
                    <p className="font-medium">{activeContent.video_url ? 'This video link is not supported.' : 'No video has been added for this lesson yet.'}</p>
                    <p className="mt-1 text-xs">Lesson notes and other learning materials are available below when provided.</p>
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-semibold text-foreground">{activeLesson?.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {activeLesson?.duration_minutes ? `${activeLesson.duration_minutes} min lesson` : 'Self-paced lesson'}
                    </p>
                  </div>
                  <div className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    Lesson notes
                  </div>
                </div>

                <div
                  className="prose prose-sm max-w-none text-sm leading-7 text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: safeLessonHtml || '<p>No lesson notes were added yet.</p>' }}
                />

                {safeAttachment && (
                  <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <div className="flex items-center gap-2 text-primary">
                      <FileText size={18} />
                      <span className="font-semibold">Study material</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Open the PDF or file attached to this lesson directly from Supabase.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <a
                        href={safeAttachment}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                      >
                        <ExternalLink size={16} />
                        Open resource
                      </a>
                    </div>
                    {isPdfUrl(safeAttachment) && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-border/60 bg-background">
                        <iframe
                          title={`${activeLesson?.title} resource preview`}
                          src={safeAttachment}
                          className="h-[520px] w-full"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/30 px-6 text-center text-muted-foreground">
              <div>
                <BookOpen size={28} className="mx-auto mb-2 text-primary" />
                <p className="font-medium">{activeLessonId ? 'Lesson notes have not been added yet.' : 'Select a lesson from the curriculum to begin learning.'}</p>
                {activeLessonId && <p className="mt-1 text-xs">Related videos for this topic will appear below when available.</p>}
              </div>
            </div>
          )}
          {activeLessonId && <TopicVideos lessonId={activeLessonId} />}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Course curriculum</h3>
              <p className="text-sm text-muted-foreground mt-1">{totalLessons} lessons available</p>
            </div>
            <div className="rounded-full bg-primary/10 p-2 text-primary">
              <BookOpen size={18} />
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {modules.map((module) => (
              <div key={module.id} className="rounded-xl border border-border/60 bg-background/70 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <BookOpen className="h-4 w-4 text-primary" />
                  {module.title}
                </div>
                <ul className="mt-3 space-y-2">
                  {(lessonsByModule[module.id] || []).map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    return (
                      <li key={lesson.id}>
                        <button
                          onClick={() => setActiveLessonId(lesson.id)}
                          className={`w-full rounded-xl border p-3 text-left transition ${
                            isActive
                              ? 'border-primary bg-primary/10 shadow-sm'
                              : 'border-transparent bg-muted/20 hover:border-primary/20 hover:bg-background'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{lesson.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {lesson.duration_minutes ? `${lesson.duration_minutes} min` : 'Lesson'}
                              </p>
                            </div>
                            <div className="mt-0.5 text-primary">
                              {isActive ? <PlayCircle size={16} /> : <ArrowRight size={14} />}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};

function getSafeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

function getDirectVideoUrl(value: string): string | null {
  const safeUrl = getSafeHttpUrl(value);
  if (!safeUrl) return null;
  try {
    const url = new URL(safeUrl);
    return /\.mp4$/i.test(url.pathname) ? safeUrl : null;
  } catch {
    return null;
  }
}

function convertToEmbed(value: string): string | null {
  const safeUrl = getSafeHttpUrl(value);
  if (!safeUrl) return null;

  try {
    const url = new URL(safeUrl);
    const host = url.hostname.toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
    }

    if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com' || host === 'www.youtube-nocookie.com' || host === 'youtube-nocookie.com') {
      const id = url.searchParams.get('v') ?? (url.pathname.split('/').filter(Boolean).slice(-1)[0] ?? '');
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
    }

    if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
      const id = url.pathname.split('/').filter(Boolean).find((part) => /^\d+$/.test(part));
      return id ? 'https://player.vimeo.com/video/' + id : null;
    }
  } catch {
    return null;
  }

  return null;
}

function isPdfUrl(value?: string) {
  if (!value) return false;
  try {
    return /\.pdf$/i.test(new URL(value).pathname);
  } catch {
    return false;
  }
}

export default CoursePlayer;

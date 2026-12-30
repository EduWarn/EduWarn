import { Link } from 'react-router-dom';
import React, { useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen, ChevronDown, ExternalLink, FileText, ListVideo,
  PlayCircle, Video, X,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

type CourseModule = {
  id: string;
  title: string;
  description: string | null;
  sort_order: number;
  lessons: CourseLesson[];
};

type CourseLesson = {
  id: string;
  module_id: string;
  title: string;
  duration_minutes: number | null;
  sort_order: number;
};

type LessonContent = {
  lesson_id: string;
  video_url: string | null;
  content: string | null;
  attachment_url: string | null;
  thumbnail_url: string | null;
};

type MatchedVideo = {
  video_id: string;
  matched_lesson_id: string;
  title: string;
  thumbnail_url: string | null;
  video_url: string;
  duration_seconds: number | null;
};

type CoursePlayerData = {
  modules: CourseModule[];
  contents: Record<string, LessonContent>;
  videosByLesson: Record<string, MatchedVideo[]>;
};

const CoursePlayer: React.FC<{ courseId: string; courseImageUrl?: string | null }> = ({ courseId, courseImageUrl }) => {
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [mobileCurriculumOpen, setMobileCurriculumOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery<CoursePlayerData>({
    queryKey: ['course-player-content', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data: moduleRows, error: moduleError } = await supabase
        .from('course_modules')
        .select('id,title,description,sort_order')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: true });
      if (moduleError) throw moduleError;

      const modules = moduleRows ?? [];
      const moduleIds = modules.map(module => module.id);
      if (!moduleIds.length) return { modules: [], contents: {}, videosByLesson: {} };

      const { data: lessonRows, error: lessonError } = await supabase
        .from('course_lessons')
        .select('id,module_id,title,duration_minutes,sort_order')
        .in('module_id', moduleIds)
        .order('sort_order', { ascending: true });
      if (lessonError) throw lessonError;

      const lessons = lessonRows ?? [];
      const lessonIds = lessons.map(lesson => lesson.id);
      if (!lessonIds.length) {
        return {
          modules: modules.map(module => ({ ...module, lessons: [] })),
          contents: {},
          videosByLesson: {},
        };
      }

      const [contentResult, videoResult] = await Promise.all([
        supabase
          .from('course_lesson_content')
          .select('lesson_id,video_url,content,attachment_url,thumbnail_url')
          .in('lesson_id', lessonIds),
        supabase
          .from('eduwarn_youtube_videos')
          .select('video_id,matched_lesson_id,title,thumbnail_url,video_url,duration_seconds')
          .eq('is_public', true)
          .not('matched_lesson_id', 'is', null)
          .in('matched_lesson_id', lessonIds)
          .order('published_at', { ascending: false })
          .limit(200),
      ]);

      if (contentResult.error) throw contentResult.error;
      if (videoResult.error) throw videoResult.error;

      const contents: Record<string, LessonContent> = {};
      (contentResult.data ?? []).forEach(row => { contents[row.lesson_id] = row; });

      const videosByLesson: Record<string, MatchedVideo[]> = {};
      (videoResult.data ?? []).forEach(video => {
        if (!video.matched_lesson_id) return;
        videosByLesson[video.matched_lesson_id] = videosByLesson[video.matched_lesson_id] || [];
        videosByLesson[video.matched_lesson_id].push(video as MatchedVideo);
      });

      const courseModules = modules.map(module => ({
        ...module,
        lessons: lessons.filter(lesson => lesson.module_id === module.id),
      }));

      return { modules: courseModules, contents, videosByLesson };
    },
  });

  const { data: lessonInstructors = [] } = useQuery<{ instructor_id: string; instructors: { id: string; full_name: string; professional_title: string | null; avatar_url: string | null } | null }[]>({
    queryKey: ['lesson-instructors-public', activeLessonId],
    enabled: !!activeLessonId,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('course_lesson_instructors')
        .select('instructor_id,instructors(id,full_name,professional_title,avatar_url)')
        .eq('lesson_id', activeLessonId!);
      if (error) throw error;
      return (data ?? []) as any;
    },
  });

  const modules = data?.modules ?? [];
  const allLessons = useMemo(() => modules.flatMap(module => module.lessons), [modules]);
  const activeLesson = allLessons.find(lesson => lesson.id === activeLessonId) ?? null;
  const activeContent = activeLessonId ? data?.contents[activeLessonId] ?? null : null;
  const matchedVideos = activeLessonId ? data?.videosByLesson[activeLessonId] ?? [] : [];
  const selectedMappedVideo = matchedVideos.find(video => video.video_id === selectedVideoId) ?? null;
  const primaryVideoUrl = selectedMappedVideo?.video_url || activeContent?.video_url || matchedVideos[0]?.video_url || null;
  const primaryVideoTitle = selectedMappedVideo?.title || activeLesson?.title || 'Lesson video';
  const videoEmbedUrl = primaryVideoUrl ? convertToEmbed(primaryVideoUrl) : null;
  const directVideoUrl = primaryVideoUrl ? getDirectVideoUrl(primaryVideoUrl) : null;
  const safeAttachment = activeContent?.attachment_url ? getSafeHttpUrl(activeContent.attachment_url) : null;
  const thumbnailUrl =
    activeContent?.thumbnail_url ||
    selectedMappedVideo?.thumbnail_url ||
    matchedVideos[0]?.thumbnail_url ||
    (primaryVideoUrl ? getYouTubeThumbnail(primaryVideoUrl) : null);

  useEffect(() => {
    if (!allLessons.length) {
      setActiveLessonId(null);
      return;
    }
    if (!activeLessonId || !allLessons.some(lesson => lesson.id === activeLessonId)) {
      setActiveLessonId(allLessons[0].id);
    }
  }, [allLessons, activeLessonId]);

  useEffect(() => {
    setSelectedVideoId(null);
  }, [activeLessonId]);

  const safeLessonHtml = DOMPurify.sanitize(activeContent?.content || '', {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre', 'mark', 'span', 'hr', 'sub', 'sup', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'width', 'height', 'colspan', 'rowspan'],
    FORBID_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
  });

  const lessonIndex = activeLesson ? allLessons.findIndex(lesson => lesson.id === activeLesson.id) + 1 : 0;
  const totalLessons = allLessons.length;

  const selectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setMobileCurriculumOpen(false);
    setSelectedVideoId(null);
  };

  const lessonThumbnail = (lesson: CourseLesson) => {
    const lessonContent = data?.contents[lesson.id];
    const matched = data?.videosByLesson[lesson.id]?.[0];
    return lessonContent?.thumbnail_url || matched?.thumbnail_url ||
      getYouTubeThumbnail(lessonContent?.video_url || matched?.video_url || '') ||
      courseImageUrl || null;
  };

  const curriculumList = (
    <div className="space-y-2">
      {modules.map((module, moduleIndex) => (
        <details key={module.id} open={moduleIndex === 0} className="group rounded-xl border border-border bg-card">
          <summary title={module.title} className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 hover:bg-subtle [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFA] text-[11px] font-bold text-[#7375D8]">{String(moduleIndex + 1).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="ew-reveal-tooltip block truncate text-sm font-semibold text-foreground" data-reveal={module.title} title={module.title}>{module.title}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">{module.lessons.length} lesson{module.lessons.length === 1 ? '' : 's'}</span>
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          {module.description && <p className="px-3 pb-2 text-xs leading-5 text-muted-foreground">{module.description}</p>}
          <div className="space-y-1 border-t border-border p-2">
            {module.lessons.map((lesson, lessonPosition) => {
              const isActive = lesson.id === activeLessonId;
              const thumbnail = lessonThumbnail(lesson);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => selectLesson(lesson.id)}
                  title={lesson.title}
                  aria-current={isActive ? 'step' : undefined}
                  className={'flex w-full min-w-0 items-center gap-2.5 rounded-lg p-2 text-left transition-colors ' +
                    (isActive ? 'bg-[#F0EFFA] ring-1 ring-inset ring-[#7375D8]/35' : 'hover:bg-subtle')}
                >
                  <span className="relative h-[42px] w-[72px] shrink-0 overflow-hidden rounded-md bg-[#202436]">
                    {thumbnail ? <img src={thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-white/65"><Video className="h-4 w-4" /></span>}
                    <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1 text-[9px] font-semibold text-white">{lesson.duration_minutes ? lesson.duration_minutes + 'm' : String(lessonPosition + 1).padStart(2, '0')}</span>
                    {isActive && <span className="absolute inset-0 flex items-center justify-center bg-black/25"><PlayCircle className="h-5 w-5 text-white" /></span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={'ew-reveal-tooltip line-clamp-2 block text-xs font-semibold leading-4 ' + (isActive ? 'text-[#5658BC]' : 'text-foreground')} data-reveal={lesson.title} title={lesson.title}>{lesson.title}</span>
                    <span className="mt-1 block text-[10px] text-muted-foreground">{data?.contents[lesson.id]?.video_url || data?.videosByLesson[lesson.id]?.length ? 'Video available' : 'Lesson material'}</span>
                  </span>
                </button>
              );
            })}
            {module.lessons.length === 0 && <p className="px-2 py-3 text-xs text-muted-foreground">Lessons are being prepared.</p>}
          </div>
        </details>
      ))}
    </div>
  );

  if (!courseId) return <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">Invalid course.</div>;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full rounded-xl lg:hidden" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4"><Skeleton className="aspect-video w-full rounded-2xl" /><Skeleton className="h-24 w-full rounded-2xl" /></div>
          <Skeleton className="hidden h-[620px] w-full rounded-2xl lg:block" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <BookOpen className="mx-auto h-8 w-8 text-secondary" />
        <h3 className="mt-3 font-semibold text-foreground">Course content could not be loaded</h3>
        <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
        <button type="button" onClick={() => refetch()} className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button>
      </div>
    );
  }

  if (!totalLessons) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-12 text-center">
        <ListVideo className="mx-auto h-8 w-8 text-secondary" />
        <h3 className="mt-3 text-lg font-semibold text-foreground">The curriculum is being prepared</h3>
        <p className="mt-1 text-sm text-muted-foreground">Lessons and videos will appear here when they are added.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="min-w-0 space-y-3">
        <div className="sticky top-[66px] z-20 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileCurriculumOpen(open => !open)}
            title={activeLesson?.title || 'Choose a lesson'}
            aria-expanded={mobileCurriculumOpen}
            className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2 text-left shadow-sm"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFA] text-[#7375D8]"><ListVideo className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">Course curriculum</span>
                <span className="ew-reveal-tooltip mt-0.5 block truncate text-sm font-semibold text-foreground" data-reveal={activeLesson?.title || 'Choose a lesson'} title={activeLesson?.title || 'Choose a lesson'}>{activeLesson?.title || 'Choose a lesson'}</span>
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[#7375D8]">
              {lessonIndex}/{totalLessons}
              {mobileCurriculumOpen ? <X className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>
          {mobileCurriculumOpen && (
            <div className="mt-2 max-h-[min(56vh,420px)] overflow-y-auto rounded-2xl border border-[#E2DFD7] bg-white p-2 shadow-xl">
              {curriculumList}
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-[1.4rem] border border-[#252B40] bg-[#171B2A] shadow-[0_18px_48px_rgba(23,27,42,.12)]">
          <div className="aspect-video w-full bg-black">
            {videoEmbedUrl ? (
              <iframe
                key={videoEmbedUrl}
                title={primaryVideoTitle}
                src={videoEmbedUrl}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                className="h-full w-full"
              />
            ) : directVideoUrl ? (
              <video controls playsInline preload="metadata" poster={thumbnailUrl || undefined} className="h-full w-full">
                <source src={directVideoUrl} type="video/mp4" />
                Your browser does not support embedded video.
              </video>
            ) : (
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#202436] px-5 text-center">
                {thumbnailUrl && <img src={thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 blur-sm" />}
                <div className="relative z-10">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"><PlayCircle className="h-6 w-6" /></span>
                  <p className="mt-3 text-sm font-semibold text-white">{primaryVideoUrl ? 'This video link is not supported.' : 'No video has been added to this lesson yet.'}</p>
                  <p className="mt-1 text-xs text-white/60">Lesson notes and resources appear below when provided.</p>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-white sm:px-4">
            <div className="min-w-0">
              <p className="ew-reveal-tooltip truncate text-sm font-semibold" data-reveal={activeLesson?.title || ''} title={activeLesson?.title || ''}>{activeLesson?.title}</p>
              <p className="ew-reveal-tooltip mt-0.5 truncate text-[11px] text-white/75" data-reveal={selectedMappedVideo?.title || 'Lesson video'} title={selectedMappedVideo?.title || 'Lesson video'}>{selectedMappedVideo?.title || 'Lesson video'}</p>
            </div>
            <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/75">Lesson {lessonIndex} of {totalLessons}</span>
          </div>
        {lessonInstructors.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-3 py-2.5 sm:px-4">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-white/55">Lesson instructor</span>
            {lessonInstructors.filter(item=>item.instructors).map(item=>(
              <Link key={item.instructor_id} to={'/instructor/' + item.instructors!.id} className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-xs text-white transition hover:bg-white/20">
                {item.instructors!.avatar_url ? <img src={item.instructors!.avatar_url} alt="" className="h-6 w-6 rounded-full object-cover"/> : <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15"><BookOpen className="h-3 w-3"/></span>}
                <span>{item.instructors!.full_name}</span>
              </Link>
            ))}
          </div>
        )}
        </div>

        {activeContent?.content?.trim() && (
          <article className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF4F1] text-[#397C70]"><FileText className="h-4 w-4" /></span>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Lesson notes</h3>
                <p className="text-[11px] text-muted-foreground">Read after watching the lesson video.</p>
              </div>
            </div>
            <div className="prose prose-sm max-w-none break-words text-sm leading-7 text-[#485064] prose-headings:text-[#171B2A] prose-p:text-[#485064] prose-li:text-[#485064] prose-strong:text-[#171B2A] prose-a:font-semibold prose-a:text-[#5658BC] prose-blockquote:text-[#596071] prose-th:text-[#171B2A] prose-td:text-[#485064] prose-img:rounded-xl" dangerouslySetInnerHTML={{ __html: safeLessonHtml }} />
          </article>
        )}

        {safeAttachment && (
          <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F1E8] text-[#A66D38]"><FileText className="h-4 w-4" /></span>
                <div className="min-w-0"><p className="text-sm font-semibold text-foreground">Additional study material</p><p className="text-xs text-muted-foreground">PDF or resource attached to this lesson</p></div>
              </div>
              <a href={safeAttachment} target="_blank" rel="noreferrer" className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-secondary hover:bg-subtle"><ExternalLink className="h-3.5 w-3.5" /> Open resource</a>
            </div>
            {isPdfUrl(safeAttachment) && (
              <details className="mt-3 border-t border-border pt-3">
                <summary className="cursor-pointer text-xs font-semibold text-secondary">Preview PDF in this page</summary>
                <iframe title={(activeLesson?.title || 'Lesson') + ' study material'} src={safeAttachment} className="mt-3 h-[min(65vh,520px)] w-full rounded-lg border border-border" />
              </details>
            )}
          </section>
        )}

        {matchedVideos.length > 1 || (matchedVideos.length > 0 && !!activeContent?.video_url) ? (
          <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[.14em] text-secondary">More from EduWarn</p><h3 className="mt-1 text-sm font-semibold text-foreground">Other videos for this lesson</h3></div>
              <span className="text-[11px] text-muted-foreground">{matchedVideos.length} video{matchedVideos.length === 1 ? '' : 's'}</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {matchedVideos.map(video => (
                <button key={video.video_id} type="button" onClick={() => setSelectedVideoId(video.video_id)} title={video.title} className={'w-40 shrink-0 overflow-hidden rounded-lg border text-left transition-colors ' + (selectedMappedVideo?.video_id === video.video_id ? 'border-[#7375D8] bg-[#F0EFFA]' : 'border-border hover:border-secondary')}>
                  <span className="relative block aspect-video bg-[#202436]">
                    {video.thumbnail_url && <img src={video.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    <PlayCircle className="absolute left-2 bottom-2 h-5 w-5 text-white drop-shadow" />
                  </span>
                  <span className="ew-reveal-tooltip line-clamp-2 block px-2 py-2 text-[11px] font-semibold leading-4 text-foreground" data-reveal={video.title} title={video.title}>{video.title}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-3">
          <button type="button" disabled={lessonIndex <= 1} onClick={() => selectLesson(allLessons[lessonIndex - 2]?.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-muted-foreground hover:bg-subtle disabled:opacity-35">
            <ChevronDown className="h-4 w-4 rotate-90" /> Previous
          </button>
          <span className="text-[11px] font-medium text-muted-foreground">{lessonIndex} / {totalLessons}</span>
          <button type="button" disabled={lessonIndex >= totalLessons} onClick={() => selectLesson(allLessons[lessonIndex]?.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#171B2A] px-3 text-xs font-semibold text-white hover:bg-[#30364A] disabled:opacity-35">
            Next lesson <ChevronDown className="h-4 w-4 -rotate-90" />
          </button>
        </div>
      </section>

      <aside className="hidden min-w-0 lg:block">
        <div className="sticky top-24 rounded-2xl border border-[#E2DFD7] bg-white p-3 shadow-[0_12px_36px_rgba(23,27,42,.06)]">
          <div className="flex items-center justify-between gap-2 px-2 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAE9F7] text-[#7375D8]"><BookOpen className="h-5 w-5" /></span>
              <div><h3 className="text-sm font-bold text-foreground">Course curriculum</h3><p className="mt-0.5 text-[11px] text-muted-foreground">{totalLessons} lessons across {modules.length} chapters</p></div>
            </div>
            <span className="text-xs font-semibold text-secondary">{lessonIndex}/{totalLessons}</span>
          </div>
          <div className="max-h-[calc(100vh-12rem)] space-y-2 overflow-y-auto px-1 pb-1">
            {curriculumList}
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

function getYouTubeId(value: string): string | null {
  const safeUrl = getSafeHttpUrl(value);
  if (!safeUrl) return null;
  try {
    const url = new URL(safeUrl);
    const host = url.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') {
      id = url.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).find(part => ['embed', 'shorts', 'live'].includes(part)) && url.pathname.split('/').filter(Boolean).slice(-1)[0] || '';
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function getYouTubeThumbnail(value: string): string | null {
  const id = getYouTubeId(value);
  return id ? 'https://img.youtube.com/vi/' + id + '/mqdefault.jpg' : null;
}

function convertToEmbed(value: string): string | null {
  const safeUrl = getSafeHttpUrl(value);
  if (!safeUrl) return null;
  const youtubeId = getYouTubeId(safeUrl);
  if (youtubeId) return 'https://www.youtube-nocookie.com/embed/' + youtubeId;

  try {
    const url = new URL(safeUrl);
    const host = url.hostname.toLowerCase();
    if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
      const id = url.pathname.split('/').filter(Boolean).find(part => /^\d+$/.test(part));
      return id ? 'https://player.vimeo.com/video/' + id : null;
    }
  } catch {
    return null;
  }
  return null;
}

function getDirectVideoUrl(value: string): string | null {
  const safeUrl = getSafeHttpUrl(value);
  if (!safeUrl) return null;
  try {
    const url = new URL(safeUrl);
    return /\.(mp4|webm|ogg)$/i.test(url.pathname) ? safeUrl : null;
  } catch {
    return null;
  }
}

function isPdfUrl(value: string): boolean {
  try {
    return /\.pdf$/i.test(new URL(value).pathname);
  } catch {
    return false;
  }
}

export default CoursePlayer;

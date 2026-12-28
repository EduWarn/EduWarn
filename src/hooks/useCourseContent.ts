import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CourseLesson {
  id: string;
  module_id: string;
  title: string;
  duration_minutes: number | null;
  sort_order: number;
  // Lesson content is fetched separately from the lesson metadata.
  content?: string | null;
  video_url?: string | null;
  attachment_url?: string | null;
  thumbnail_url?: string | null;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  lessons: CourseLesson[];
}

export const useCourseContent = (courseId?: string) => {
  return useQuery({
    queryKey: ['course-content', courseId],
    enabled: !!courseId,
    queryFn: async (): Promise<CourseModule[]> => {
      const { data: modules, error } = await supabase
        .from('course_modules')
        .select('*')
        .eq('course_id', courseId!)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      if (!modules?.length) return [];
      const moduleIds = modules.map((m: any) => m.id);
      const { data: lessons, error: le } = await supabase
        .from('course_lessons')
        .select('id, module_id, title, duration_minutes, sort_order')
        .in('module_id', moduleIds)
        .order('sort_order', { ascending: true });
      if (le) throw le;

      const lessonIds = (lessons ?? []).map(lesson => lesson.id);
      const { data: lessonContent, error: contentError } = lessonIds.length
        ? await supabase
            .from('course_lesson_content')
            .select('lesson_id,content,video_url,attachment_url,thumbnail_url')
            .in('lesson_id', lessonIds)
        : { data: [], error: null };
      if (contentError) throw contentError;

      const contentByLesson = new Map((lessonContent ?? []).map(content => [content.lesson_id, content]));
      return modules.map((m: any) => ({
        ...m,
        lessons: (lessons ?? []).filter((l: any) => l.module_id === m.id).map(lesson => ({
          ...lesson,
          ...(contentByLesson.get(lesson.id) || {}),
        })),
      }));
    },
  });
};

// Fetch full lesson content for published courses; RLS controls public read access.
export const useLessonDetail = (lessonId?: string, enabled = true) => {
  return useQuery({
    queryKey: ['lesson-detail', lessonId],
    enabled: !!lessonId && enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_lesson_content')
        .select('lesson_id, video_url, content, attachment_url, thumbnail_url')
        .eq('lesson_id', lessonId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
};

export const useSaveModule = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id?: string; course_id: string; title: string; description?: string; sort_order?: number }) => {
      if (input.id) {
        const { error } = await supabase.from('course_modules').update({
          title: input.title, description: input.description, sort_order: input.sort_order,
        }).eq('id', input.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('course_modules').insert(input);
        if (error) throw error;
      }
    },
    onSuccess: (_, v) => {
      toast.success('Module saved');
      qc.invalidateQueries({ queryKey: ['course-content', v.course_id] });
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useDeleteModule = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string; course_id: string }) => {
      const { error } = await supabase.from('course_modules').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      toast.success('Module deleted');
      qc.invalidateQueries({ queryKey: ['course-content', v.course_id] });
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useSaveLesson = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<CourseLesson> & { course_id: string; module_id: string; title: string; youtube_video_id?: string }) => {
      const { course_id, content, video_url, attachment_url, thumbnail_url, youtube_video_id, ...meta } = input;
      let lessonId = input.id as string | undefined;

      if (lessonId) {
        const { id, ...upd } = meta;
        const { error } = await supabase
          .from('course_lessons')
          .update({
            title: upd.title,
            module_id: upd.module_id,
            duration_minutes: upd.duration_minutes ?? null,
            sort_order: upd.sort_order ?? 0,
          })
          .eq('id', lessonId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('course_lessons')
          .insert({
            title: meta.title,
            module_id: meta.module_id,
            duration_minutes: meta.duration_minutes ?? null,
            sort_order: meta.sort_order ?? 0,
          })
          .select('id')
          .single();
        if (error) throw error;
        lessonId = data.id;
      }

      // Upsert content row
      const { error: ce } = await supabase
        .from('course_lesson_content')
        .upsert({
          lesson_id: lessonId!,
          content: content ?? null,
          video_url: video_url ?? null,
          attachment_url: attachment_url ?? null,
          thumbnail_url: thumbnail_url ?? null,
        }, { onConflict: 'lesson_id' });
      if (ce) throw ce;

      if (youtube_video_id !== undefined && !youtube_video_id) {
        const { error: unmapError } = await supabase.from('eduwarn_youtube_videos').update({
          matched_lesson_id: null,
          mapping_status: 'unmatched',
          mapping_reason: 'Manual lesson assignment removed in the lesson editor',
          mapping_score: null,
        }).eq('matched_lesson_id', lessonId!).eq('mapping_status', 'manual');
        if (unmapError) throw unmapError;
      }

      if (youtube_video_id) {
        const { error: videoError } = await supabase.from('eduwarn_youtube_videos').update({
          matched_lesson_id: lessonId!,
          mapping_status: 'manual',
          mapping_reason: 'Selected from the EduWarn YouTube library in the lesson editor',
          mapping_score: null,
        }).eq('video_id', youtube_video_id);
        if (videoError) throw videoError;
      }

      return lessonId!;
    },
    onSuccess: (lessonId, v) => {
      toast.success('Lesson saved');
      qc.invalidateQueries({ queryKey: ['course-content', v.course_id] });
      qc.invalidateQueries({ queryKey: ['lesson-detail', lessonId] });
      qc.invalidateQueries({ queryKey: ['admin-youtube-library'] });
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useDeleteLesson = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string; course_id: string }) => {
      const { error } = await supabase.from('course_lessons').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      toast.success('Lesson deleted');
      qc.invalidateQueries({ queryKey: ['course-content', v.course_id] });
    },
    onError: (e: any) => toast.error(e.message),
  });
};

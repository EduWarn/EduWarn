import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PlayCircle, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

type TopicVideo = {
  video_id: string;
  title: string;
  thumbnail_url: string | null;
  video_url: string;
  duration_seconds: number | null;
};

const TopicVideos: React.FC<{ lessonId: string }> = ({ lessonId }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['youtube-topic-videos', lessonId],
    enabled: !!lessonId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('eduwarn_youtube_videos')
        .select('video_id,title,thumbnail_url,video_url,duration_seconds')
        .eq('matched_lesson_id', lessonId)
        .eq('is_public', true)
        .order('published_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as TopicVideo[];
    },
  });

  const selected = videos.find((video) => video.video_id === activeId) ?? videos[0];
  if (isLoading) return <Skeleton className="mt-5 h-32 w-full rounded-xl" />;
  if (!videos.length) return null;

  return (
    <section className="mt-6 border-t border-border pt-5">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.18em] text-primary">Related videos</p>
          <h4 className="mt-1 text-lg font-semibold text-foreground">Watch this topic</h4>
        </div>
        <span className="text-xs text-muted-foreground">{videos.length} video{videos.length === 1 ? '' : 's'}</span>
      </div>
      {selected && (
        <div className="mb-4 overflow-hidden rounded-xl border border-border bg-black">
          <div className="aspect-video">
            <iframe
              key={selected.video_id}
              title={selected.title}
              src={`https://www.youtube-nocookie.com/embed/${selected.video_id}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {videos.map((video) => (
          <button
            key={video.video_id}
            type="button"
            onClick={() => setActiveId(video.video_id)}
            aria-pressed={selected?.video_id === video.video_id}
            className={`flex min-w-0 items-center gap-3 rounded-xl border p-2 text-left transition ${selected?.video_id === video.video_id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
          >
            <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
              {video.thumbnail_url && <img src={video.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
              <PlayCircle className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 block text-xs font-semibold text-foreground">{video.title}</span>
              <span className="mt-1 block text-[11px] text-muted-foreground">EduWarn on YouTube</span>
            </span>
          </button>
        ))}
      </div>
      <a href={selected?.video_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
        Open on YouTube <ExternalLink size={12}/>
      </a>
    </section>
  );
};

export default TopicVideos;

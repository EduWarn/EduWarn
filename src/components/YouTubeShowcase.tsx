import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Play, Youtube } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const CHANNEL_URL = 'https://www.youtube.com/@EduWarn-Nepal';

type Video = { id: string; title: string; thumbnail: string; url: string };
type Payload = { videos?: Array<{ video_id: string; title: string; thumbnail_url: string; video_url: string }>; error?: string };

const YouTubeShowcase: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.functions.invoke('youtube-videos')
      .then(({ data, error }) => {
        if (error) throw error;
        const payload = data as Payload;
        if (payload.error) throw new Error(payload.error);
        const rows = (payload.videos ?? []).slice(0, 3).map((v) => ({
          id: v.video_id, title: v.title, thumbnail: v.thumbnail_url, url: v.video_url,
        }));
        if (active) setVideos(rows);
      })
      .catch((error) => console.error('EduWarn YouTube library unavailable:', error))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading || !videos.length) return null;

  return (
    <section className="bg-[#F4F1EA] py-14 md:py-20">
      <div className="container mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.2em] text-[#5865E8]"><Youtube size={15}/> From the EduWarn channel</p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-[-.055em] text-[#171B2A] md:text-4xl">Watch. Understand. Apply.</h2>
          </div>
          <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-[#5865E8] hover:text-[#3F4BC2]">Visit YouTube channel <ArrowUpRight size={16}/></a>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {videos.map((video) => (
            <a key={video.id} href={video.url} target="_blank" rel="noreferrer" className="group min-w-0">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-[#171B2A]">
                <img src={video.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"/>
                <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#5865E8] shadow-lg"><Play size={17} fill="currentColor"/></span>
              </div>
              <h3 className="mt-3 line-clamp-2 font-heading text-base font-bold leading-snug text-[#171B2A] group-hover:text-[#5865E8]">{video.title}</h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
export default YouTubeShowcase;

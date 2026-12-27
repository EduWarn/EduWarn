// Syncs every public upload from the official EduWarn channel and maps videos to course lessons.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const CHANNEL_HANDLE = 'EduWarn-Nepal';
const CHANNEL_URL = 'https://www.youtube.com/@EduWarn-Nepal';
const YT = 'https://www.googleapis.com/youtube/v3';
const jsonHeaders = { ...corsHeaders, 'Content-Type': 'application/json' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

async function youtube(path: string, key: string) {
  const separator = path.includes('?') ? '&' : '?';
  const response = await fetch(`${YT}/${path}${separator}key=${encodeURIComponent(key)}`);
  const payload = await response.json();
  if (!response.ok) throw new Error(`YouTube API ${response.status}: ${payload?.error?.message ?? 'Request failed'}`);
  return payload;
}

function words(value: string): string[] {
  const stop = new Set(['the','and','for','with','from','this','that','into','your','you','are','was','what','how','why','part','class','grade','chapter','lesson','nepal','eduwarn','complete','full']);
  return [...new Set(value.toLocaleLowerCase().normalize('NFKC')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').split(/\s+/)
    .filter((word) => word.length > 1 && !stop.has(word)))];
}

function matchLesson(video: any, lessons: any[], modules: Map<string, any>, courses: Map<string, any>) {
  const source = words([video.title, video.description, ...(video.tags ?? [])].join(' '));
  const sourceSet = new Set(source);
  const ranked = lessons.map((lesson) => {
    const module = modules.get(lesson.module_id);
    const course = module ? courses.get(module.course_id) : null;
    const lessonWords = words(lesson.title);
    const contextWords = words([module?.title, course?.title, course?.subject].filter(Boolean).join(' '));
    const target = [...new Set([...lessonWords, ...contextWords])];
    if (!target.length || !source.length) return { lesson, score: 0, reason: 'Insufficient descriptive metadata' };
    const lessonHits = lessonWords.filter((word) => sourceSet.has(word)).length;
    const contextHits = contextWords.filter((word) => sourceSet.has(word)).length;
    const score = Math.min(1, (lessonHits / Math.max(lessonWords.length, 1)) * 0.78 +
      (contextHits / Math.max(contextWords.length, 1)) * 0.22);
    const exactPhrase = video.title.toLocaleLowerCase().includes(lesson.title.toLocaleLowerCase());
    return { lesson, score: exactPhrase ? Math.max(score, 0.96) : score,
      reason: `Matched lesson: ${lesson.title}; course: ${course?.title ?? 'unknown'}` };
  }).sort((a, b) => b.score - a.score);

  const best = ranked[0];
  const second = ranked[1];
  if (!best || best.score < 0.48) return { lessonId: null, status: 'unmatched', score: best?.score ?? 0, reason: 'No sufficiently confident topic match' };
  if (second && best.score - second.score < 0.12 && best.score < 0.9) {
    return { lessonId: null, status: 'needs_review', score: best.score, reason: 'Several course topics have similar relevance' };
  }
  return { lessonId: best.lesson.id, status: 'matched', score: best.score, reason: best.reason };
}

function isoDurationSeconds(value = ''): number | null {
  const match = value.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return null;
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

async function requireEditor(req: Request, admin: ReturnType<typeof createClient>, anon: ReturnType<typeof createClient>) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new Error('Sign in with an EduWarn editor account to synchronise videos.');
  const { data: userData, error: userError } = await anon.auth.getUser(token);
  if (userError || !userData.user) throw new Error('Your session is invalid. Please sign in again.');
  const { data: role, error } = await admin.from('admins').select('role').eq('id', userData.user.id).maybeSingle();
  if (error || !role || !['super_admin', 'content_editor', 'admin'].includes(role.role)) {
    throw new Error('Only EduWarn content editors can synchronise YouTube videos.');
  }
}

async function syncAllVideos(admin: ReturnType<typeof createClient>, key: string) {
  const channelResponse = await youtube(`channels?part=contentDetails,snippet&forHandle=${encodeURIComponent(CHANNEL_HANDLE)}`, key);
  const channel = channelResponse.items?.[0];
  if (!channel) throw new Error(`YouTube channel @${CHANNEL_HANDLE} was not found. Check the channel handle and API key.`);

  const uploadsPlaylist = channel.contentDetails.relatedPlaylists.uploads;
  const uploads: any[] = [];
  let pageToken = '';
  do {
    const page = await youtube(`playlistItems?part=contentDetails&playlistId=${encodeURIComponent(uploadsPlaylist)}&maxResults=50${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`, key);
    uploads.push(...(page.items ?? []).map((item: any) => item.contentDetails?.videoId).filter(Boolean));
    pageToken = page.nextPageToken ?? '';
  } while (pageToken);

  const videos: any[] = [];
  for (let index = 0; index < uploads.length; index += 50) {
    const ids = uploads.slice(index, index + 50);
    const batch = await youtube(`videos?part=snippet,contentDetails,statistics&id=${ids.join(',')}`, key);
    videos.push(...(batch.items ?? []));
  }

  const [lessonResult, moduleResult, courseResult, existingResult] = await Promise.all([
    admin.from('course_lessons').select('id,title,module_id'),
    admin.from('course_modules').select('id,title,course_id'),
    admin.from('courses').select('id,title,subject'),
    admin.from('eduwarn_youtube_videos').select('video_id,matched_lesson_id,mapping_status'),
  ]);
  for (const result of [lessonResult, moduleResult, courseResult, existingResult]) {
    if (result.error) throw result.error;
  }
  const modules = new Map((moduleResult.data ?? []).map((item: any) => [item.id, item]));
  const courses = new Map((courseResult.data ?? []).map((item: any) => [item.id, item]));
  const existing = new Map((existingResult.data ?? []).map((item: any) => [item.video_id, item]));

  const rows = videos.map((video: any) => {
    const snippet = video.snippet ?? {};
    const old = existing.get(video.id);
    const mapping = old?.mapping_status === 'manual'
      ? { lessonId: old.matched_lesson_id, status: 'manual', score: null, reason: 'Manually assigned by an EduWarn editor' }
      : matchLesson({ title: snippet.title ?? '', description: snippet.description ?? '', tags: snippet.tags ?? [] }, lessonResult.data ?? [], modules, courses);
    const thumbnails = snippet.thumbnails ?? {};
    return {
      video_id: video.id,
      title: snippet.title ?? 'Untitled video',
      description: snippet.description ?? '',
      thumbnail_url: thumbnails.maxres?.url ?? thumbnails.standard?.url ?? thumbnails.high?.url ?? thumbnails.medium?.url ?? thumbnails.default?.url ?? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
      video_url: `https://www.youtube.com/watch?v=${video.id}`,
      published_at: snippet.publishedAt ?? null,
      duration_seconds: isoDurationSeconds(video.contentDetails?.duration),
      tags: snippet.tags ?? [],
      channel_id: channel.id,
      channel_title: channel.snippet?.title ?? 'EduWarn Nepal',
      matched_lesson_id: mapping.lessonId,
      mapping_status: mapping.status,
      mapping_score: mapping.score,
      mapping_reason: mapping.reason,
      is_public: true,
      synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  });

  for (let index = 0; index < rows.length; index += 100) {
    const { error } = await admin.from('eduwarn_youtube_videos').upsert(rows.slice(index, index + 100), { onConflict: 'video_id' });
    if (error) throw error;
  }

  const matched = rows.filter((row) => row.mapping_status === 'matched' || row.mapping_status === 'manual').length;
  const review = rows.filter((row) => row.mapping_status === 'needs_review').length;
  const unmatched = rows.filter((row) => row.mapping_status === 'unmatched').length;
  return { channelTitle: channel.snippet?.title ?? 'EduWarn Nepal', total: rows.length, matched, needsReview: review, unmatched, syncedAt: new Date().toISOString() };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!url || !serviceKey || !anonKey) return json({ error: 'Supabase function environment is incomplete.' }, 500);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const anon = createClient(url, anonKey, { auth: { persistSession: false } });

  try {
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    if (body?.action === 'sync') {
      const expectedSecret = Deno.env.get('YOUTUBE_SYNC_SECRET');
      const suppliedSecret = req.headers.get('x-youtube-sync-secret');
      if (!expectedSecret || suppliedSecret !== expectedSecret) {
        await requireEditor(req, admin, anon);
      }
      const key = Deno.env.get('YOUTUBE_API_KEY');
      if (!key) return json({ error: 'YOUTUBE_API_KEY is not configured in Supabase Edge Function secrets.' }, 503);
      const result = await syncAllVideos(admin, key);
      return json({ ok: true, ...result });
    }

    const { data, error } = await admin.from('eduwarn_youtube_videos')
      .select('video_id,title,description,thumbnail_url,video_url,published_at,duration_seconds,tags,matched_lesson_id,mapping_status')
      .eq('is_public', true).order('published_at', { ascending: false }).range(0, 9999);
    if (error) throw error;
    const videos = data ?? [];
    return json({
      channelTitle: 'EduWarn Nepal',
      channelUrl: CHANNEL_URL,
      videos,
      latest: videos.slice(0, 3).map((v: any) => ({ id: v.video_id, title: v.title, thumbnail: v.thumbnail_url, publishedAt: v.published_at, url: v.video_url, label: 'latest' })),
      total: videos.length,
    });
  } catch (error: any) {
    console.error('youtube-videos error:', error);
    return json({ error: error?.message ?? 'YouTube integration failed.' }, 500);
  }
});

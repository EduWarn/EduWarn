import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import ImageUploader from '@/components/ImageUploader';
import InstructorBadge from '@/components/InstructorBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type InstructorProfileData = {
  id: string;
  user_id: string;
  full_name: string;
  professional_title: string | null;
  headline: string | null;
  bio: string;
  avatar_url: string | null;
  qualifications: string[];
  subjects: string[];
  specializations: string[];
  experience_years: number | null;
  teaching_languages: string[];
  public_email: string | null;
  public_phone: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  youtube_url: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  admin_notes: string | null;
};

type FormState = Omit<InstructorProfileData, 'id' | 'user_id' | 'status' | 'admin_notes'>;

const splitList = (value: string) => value.split(/[\n,]/).map(item => item.trim()).filter(Boolean);
const joinList = (items: string[] | null | undefined) => (items || []).join(', ');

const InstructorDashboard: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, isError } = useQuery<InstructorProfileData | null>({
    queryKey: ['my-instructor-profile', user?.id],
    enabled: !!user,
    retry: false,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_my_instructor_profile');
      if (error) throw error;
      return ((data ?? [])[0] ?? null) as InstructorProfileData | null;
    },
  });

  const { data: teachingAssignments } = useQuery({
    queryKey: ['instructor-teaching-assignments', profile?.id],
    enabled: !!profile?.id && profile.status === 'approved',
    queryFn: async () => {
      const [courseResult, lessonResult] = await Promise.all([
        (supabase as any).from('course_instructors').select('course_id,is_primary').eq('instructor_id', profile!.id),
        (supabase as any).from('course_lesson_instructors').select('lesson_id,is_primary').eq('instructor_id', profile!.id),
      ]);
      if (courseResult.error) throw courseResult.error;
      if (lessonResult.error) throw lessonResult.error;
      const courseIds = [...new Set((courseResult.data ?? []).map((row: any) => row.course_id))];
      const lessonIds = [...new Set((lessonResult.data ?? []).map((row: any) => row.lesson_id))];
      const [coursesResult, lessonsResult] = await Promise.all([
        courseIds.length ? (supabase as any).from('courses').select('id,title,subject,image_url').in('id', courseIds) : Promise.resolve({data:[],error:null}),
        lessonIds.length ? (supabase as any).from('course_lessons').select('id,title,module_id').in('id', lessonIds) : Promise.resolve({data:[],error:null}),
      ]);
      if (coursesResult.error) throw coursesResult.error;
      if (lessonsResult.error) throw lessonsResult.error;
      const moduleIds = [...new Set((lessonsResult.data ?? []).map((row: any) => row.module_id))];
      const modulesResult = moduleIds.length ? await (supabase as any).from('course_modules').select('id,title,course_id').in('id', moduleIds) : {data:[],error:null};
      if (modulesResult.error) throw modulesResult.error;
      const linkedCourseIds = [...new Set((modulesResult.data ?? []).map((row: any) => row.course_id))];
      const linkedCoursesResult = linkedCourseIds.length ? await (supabase as any).from('courses').select('id,title').in('id', linkedCourseIds) : {data:[],error:null};
      if (linkedCoursesResult.error) throw linkedCoursesResult.error;
      const courseNames = new Map<string, string>((linkedCoursesResult.data ?? []).map((row: any) => [row.id, row.title] as [string, string]));
      const moduleMap = new Map<string, { id: string; title: string; course_id: string }>((modulesResult.data ?? []).map((row: any) => [row.id, row] as [string, { id: string; title: string; course_id: string }]));
      return {
        courses: coursesResult.data ?? [],
        lessons: (lessonsResult.data ?? []).map((lesson: any) => {
          const module = moduleMap.get(lesson.module_id);
          return {...lesson,module_title:module?.title ?? 'Course module',course_title:module ? courseNames.get(module.course_id) ?? 'Course' : 'Course'};
        }),
      };
    },
  });

  const initial = useMemo<FormState>(() => ({
    full_name: user?.user_metadata?.full_name || user?.email?.split('@')[0] || '',
    professional_title: '',
    headline: '',
    bio: '',
    avatar_url: null,
    qualifications: [],
    subjects: [],
    specializations: [],
    experience_years: null,
    teaching_languages: [],
    public_email: '',
    public_phone: '',
    website_url: '',
    linkedin_url: '',
    youtube_url: '',
  }), [user]);

  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) {
      setForm(initial);
      return;
    }
    setForm({
      full_name: profile.full_name,
      professional_title: profile.professional_title,
      headline: profile.headline,
      bio: profile.bio,
      avatar_url: profile.avatar_url,
      qualifications: profile.qualifications || [],
      subjects: profile.subjects || [],
      specializations: profile.specializations || [],
      experience_years: profile.experience_years,
      teaching_languages: profile.teaching_languages || [],
      public_email: profile.public_email,
      public_phone: profile.public_phone,
      website_url: profile.website_url,
      linkedin_url: profile.linkedin_url,
      youtube_url: profile.youtube_url,
    });
  }, [profile, initial]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !profile) return;
    if (form.full_name.trim().length < 2 || form.bio.trim().length < 50) {
      toast.error('Enter your full name and a biography of at least 50 characters.');
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      full_name: form.full_name.trim(),
      professional_title: form.professional_title || null,
      headline: form.headline || null,
      bio: form.bio.trim(),
      experience_years: form.experience_years === null ? null : Number(form.experience_years),
      qualifications: form.qualifications,
      subjects: form.subjects,
      specializations: form.specializations,
      teaching_languages: form.teaching_languages,
      public_email: form.public_email || null,
      public_phone: form.public_phone || null,
      website_url: form.website_url || null,
      linkedin_url: form.linkedin_url || null,
      youtube_url: form.youtube_url || null,
      updated_at: new Date().toISOString(),
    };
    try {
      const query = (supabase as any).from('instructors');
      const response = await query.update(payload).eq('id', profile.id).eq('user_id', user.id).select('id').maybeSingle();
      if (response.error) throw response.error;
      if (!response.data?.id) throw new Error('No instructor profile was updated. Sign in with the account assigned to this instructor profile, then try again.');
      toast.success('Instructor profile updated.');
      await queryClient.invalidateQueries({ queryKey: ['my-instructor-profile', user.id] });
      await queryClient.invalidateQueries({ queryKey: ['admin-instructor-applications'] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save your instructor profile.');
    } finally {
      setSaving(false);
    }
  };

  // The workspace route is not a public entry point. Only accounts provisioned by an administrator can reach it.
  if (authLoading || (user && isLoading)) return null;
  if (!user || isError || !profile || profile.status !== 'approved') return <Navigate to="/profile" replace />;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="Instructor workspace | EduWarn Nepal" description="Manage the teaching profile assigned to your EduWarn account." path="/instructor/dashboard" noindex />
      <Navbar />
      <main className="container mx-auto w-full max-w-5xl flex-1 px-4 py-10 md:py-14">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Instructor workspace</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground">Your teaching profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Maintain the public teaching profile assigned to your account by the EduWarn team.</p>
        </div>
        <section className="mb-7 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#DCE7E2] bg-[#F1F7F4] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#397C70]">Course responsibilities</p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#171B2A]">{teachingAssignments?.courses.length ?? 0}</p>
            <p className="mt-1 text-sm text-[#66736F]">Courses assigned to you</p>
            <div className="mt-4 space-y-2">{(teachingAssignments?.courses ?? []).map((course: any)=><Link key={course.id} to={'/course/'+course.id} className="flex items-center justify-between gap-3 border-t border-[#DCE7E2] py-2 text-sm font-semibold text-[#171B2A] hover:text-[#397C70]"><span className="min-w-0 truncate">{course.title}</span><span className="shrink-0 text-[10px] text-[#397C70]">View course →</span></Link>)}{teachingAssignments && teachingAssignments.courses.length===0&&<p className="border-t border-[#DCE7E2] pt-3 text-xs text-[#66736F]">No course-level assignments yet.</p>}</div>
          </div>
          <div className="rounded-2xl border border-[#E8DFD1] bg-[#FBF6EF] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#A66D38]">Lesson responsibilities</p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#171B2A]">{teachingAssignments?.lessons.length ?? 0}</p>
            <p className="mt-1 text-sm text-[#827363]">Individual lessons assigned to you</p>
            <div className="mt-4 max-h-44 space-y-2 overflow-y-auto">{(teachingAssignments?.lessons ?? []).map((lesson: any)=><div key={lesson.id} className="border-t border-[#E8DFD1] py-2"><p className="truncate text-sm font-semibold text-[#171B2A]">{lesson.title}</p><p className="mt-0.5 text-[11px] text-[#827363]">{lesson.course_title} · {lesson.module_title}</p></div>)}{teachingAssignments && teachingAssignments.lessons.length===0&&<p className="border-t border-[#E8DFD1] pt-3 text-xs text-[#827363]">No lesson-level assignments yet.</p>}</div>
          </div>
        </section>
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Instructor access</p>
              <div className="mt-2 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <span className="font-semibold text-emerald-700">Approved instructor</span>
                <InstructorBadge />
              </div>
              {profile.admin_notes && <p className="mt-2 text-sm text-muted-foreground">Admin note: {profile.admin_notes}</p>}
            </div>
            <Button asChild variant="outline"><Link to={'/instructor/' + profile.id}>View public profile</Link></Button>
          </div>
            <form onSubmit={handleSubmit} className="space-y-7 rounded-2xl border border-border bg-card p-5 md:p-8">
              <section>
                <h2 className="text-lg font-semibold">Profile identity</h2>
                <p className="mt-1 text-sm text-muted-foreground">These details help learners understand who will guide them.</p>
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium">Full name <Input value={form.full_name} onChange={e => setField('full_name', e.target.value)} required maxLength={120} /></label>
                  <label className="space-y-2 text-sm font-medium">Professional title <Input value={form.professional_title || ''} onChange={e => setField('professional_title', e.target.value)} placeholder="e.g. Science Educator" /></label>
                  <label className="space-y-2 text-sm font-medium md:col-span-2">Teaching headline <Input value={form.headline || ''} onChange={e => setField('headline', e.target.value)} placeholder="A concise line about your teaching approach" maxLength={180} /></label>
                </div>
                <div className="mt-5 space-y-2 text-sm font-medium"><span>Profile photo</span><ImageUploader type="tutor" currentImage={form.avatar_url} onImageUploaded={url => setField('avatar_url', url || null)} /></div>
              </section>
              <section className="border-t border-border pt-6">
                <h2 className="text-lg font-semibold">Professional background</h2>
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium md:col-span-2">Biography <Textarea rows={6} value={form.bio} onChange={e => setField('bio', e.target.value)} placeholder="Explain your teaching experience, subject knowledge, approach and what learners can expect." required /></label>
                  <label className="space-y-2 text-sm font-medium">Years of experience <Input type="number" min="0" max="70" value={form.experience_years ?? ''} onChange={e => setField('experience_years', e.target.value === '' ? null : Number(e.target.value))} /></label>
                  <label className="space-y-2 text-sm font-medium">Qualifications <Textarea rows={3} value={joinList(form.qualifications)} onChange={e => setField('qualifications', splitList(e.target.value))} placeholder="One per line or comma-separated" /></label>
                  <label className="space-y-2 text-sm font-medium">Subjects taught <Textarea rows={3} value={joinList(form.subjects)} onChange={e => setField('subjects', splitList(e.target.value))} placeholder="Science, Mathematics, Computer…" /></label>
                  <label className="space-y-2 text-sm font-medium">Specialisations <Textarea rows={3} value={joinList(form.specializations)} onChange={e => setField('specializations', splitList(e.target.value))} placeholder="Physics, SEE preparation, conceptual teaching…" /></label>
                  <label className="space-y-2 text-sm font-medium">Teaching languages <Input value={joinList(form.teaching_languages)} onChange={e => setField('teaching_languages', splitList(e.target.value))} placeholder="Nepali, English" /></label>
                </div>
              </section>
              <section className="border-t border-border pt-6">
                <h2 className="text-lg font-semibold">Public contact and links</h2>
                <p className="mt-1 text-sm text-muted-foreground">Only provide contact details you are comfortable displaying publicly.</p>
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium">Public email <Input type="email" value={form.public_email || ''} onChange={e => setField('public_email', e.target.value)} /></label>
                  <label className="space-y-2 text-sm font-medium">Public phone <Input value={form.public_phone || ''} onChange={e => setField('public_phone', e.target.value)} /></label>
                  <label className="space-y-2 text-sm font-medium">Website <Input type="url" value={form.website_url || ''} onChange={e => setField('website_url', e.target.value)} /></label>
                  <label className="space-y-2 text-sm font-medium">LinkedIn <Input type="url" value={form.linkedin_url || ''} onChange={e => setField('linkedin_url', e.target.value)} /></label>
                  <label className="space-y-2 text-sm font-medium">YouTube <Input type="url" value={form.youtube_url || ''} onChange={e => setField('youtube_url', e.target.value)} /></label>
                </div>
              </section>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
                <p className="max-w-xl text-xs leading-5 text-muted-foreground">Changes to your profile are saved to your existing instructor record.</p>
                <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile changes'}</Button>
              </div>
            </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default InstructorDashboard;

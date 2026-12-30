import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, BriefcaseBusiness, Globe, GraduationCap, Mail, Youtube } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import InstructorBadge from '@/components/InstructorBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';

type Instructor = {
  id: string;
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
};

const InstructorProfile: React.FC = () => {
  const { instructorId } = useParams<{ instructorId: string }>();
  const { data: instructor, isLoading, isError } = useQuery<Instructor | null>({
    queryKey: ['public-instructor', instructorId],
    enabled: !!instructorId,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('instructors')
        .select('id,full_name,professional_title,headline,bio,avatar_url,qualifications,subjects,specializations,experience_years,teaching_languages,public_email,public_phone,website_url,linkedin_url,youtube_url')
        .eq('id', instructorId)
        .eq('status', 'approved')
        .maybeSingle();
      if (error) throw error;
      return data as Instructor | null;
    },
  });

  const { data: teaching = [] } = useQuery<{id:string;title:string;subject:string|null}[]>({
    queryKey: ['public-instructor-courses', instructor?.id],
    enabled: !!instructor?.id,
    queryFn: async () => {
      const [courseAssignments, lessonAssignments] = await Promise.all([
        (supabase as any).from('course_instructors').select('course_id').eq('instructor_id', instructor!.id),
        (supabase as any).from('course_lesson_instructors').select('lesson_id').eq('instructor_id', instructor!.id),
      ]);
      if (courseAssignments.error) throw courseAssignments.error;
      if (lessonAssignments.error) throw lessonAssignments.error;
      const lessonIds = (lessonAssignments.data ?? []).map((row:any)=>row.lesson_id);
      let lessonCourseIds:string[]=[];
      if (lessonIds.length) {
        const lessonRows=await (supabase as any).from('course_lessons').select('module_id').in('id',lessonIds);
        if(lessonRows.error) throw lessonRows.error;
        const moduleIds=[...new Set((lessonRows.data??[]).map((row:any)=>row.module_id))];
        if(moduleIds.length){
          const moduleRows=await (supabase as any).from('course_modules').select('course_id').in('id',moduleIds);
          if(moduleRows.error) throw moduleRows.error;
          lessonCourseIds=(moduleRows.data??[]).map((row:any)=>row.course_id);
        }
      }
      const ids=[...new Set([...(courseAssignments.data??[]).map((row:any)=>row.course_id),...lessonCourseIds])];
      if(!ids.length) return [];
      const courses=await (supabase as any).from('courses').select('id,title,subject').eq('published',true).in('id',ids).order('title');
      if(courses.error) throw courses.error;
      return (courses.data??[]) as {id:string;title:string;subject:string|null}[];
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title={instructor ? instructor.full_name + ' | EduWarn Nepal' : 'Instructor Profile | EduWarn Nepal'} description={instructor?.headline || 'Learn about an EduWarn instructor.'} path={'/instructor/' + (instructorId || '')} image={instructor?.avatar_url || undefined} keywords={instructor ? [instructor.full_name, ...(instructor.subjects || []), ...(instructor.specializations || []), 'EduWarn Nepal instructor'].join(', ') : 'EduWarn Nepal instructor'} jsonLd={instructor ? {'@context':'https://schema.org','@type':'Person','name':instructor.full_name,'jobTitle':instructor.professional_title || 'Educator','description':instructor.headline || instructor.bio,'image':instructor.avatar_url || undefined,'knowsAbout':[...(instructor.subjects || []),...(instructor.specializations || [])],'worksFor':{'@type':'Organization','name':'EduWarn Nepal','url':'https://www.eduwarnnepal.com'}} : undefined} />
      <Navbar />
      <main className="container mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
        <Link to="/instructors" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All instructors</Link>
        {isLoading ? <div className="space-y-5"><Skeleton className="h-56 w-full rounded-2xl" /><Skeleton className="h-32 w-full rounded-2xl" /></div>
        : isError ? <div className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">This instructor profile could not be loaded.</div>
        : !instructor ? <div className="rounded-xl border border-border p-8 text-center"><h1 className="text-xl font-semibold">Instructor not found</h1><p className="mt-2 text-sm text-muted-foreground">This profile may not be public or may have been removed.</p><Button asChild className="mt-5"><Link to="/instructors">Browse instructors</Link></Button></div>
        : (
          <div className="space-y-6">
            <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#171B2A] text-white shadow-[0_24px_70px_rgba(23,27,42,.14)]">
              <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border-[48px] border-[#7375D8]/20"/>
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-[30%] h-72 w-72 rounded-full border border-[#8DCBC0]/20"/>
              <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[280px_1fr] md:items-center md:gap-10 md:p-10">
                <div className="mx-auto w-full max-w-[280px]">
                  <div className="overflow-hidden rounded-[1.6rem] border border-white/15 bg-white/10 p-2 shadow-2xl">
                    {instructor.avatar_url ? <img src={instructor.avatar_url} alt={instructor.full_name} className="aspect-[4/5] w-full rounded-[1.1rem] object-cover" /> : <div className="flex aspect-[4/5] items-center justify-center rounded-[1.1rem] bg-white/10 text-[#8DCBC0]"><GraduationCap className="h-20 w-20" /></div>}
                  </div>
                  <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-[.2em] text-white/55">Verified EduWarn educator</p>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3"><InstructorBadge /><span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8DCBC0]">Teaching profile</span></div>
                  <h1 className="mt-5 break-words font-heading text-4xl font-extrabold leading-[.98] tracking-[-.06em] text-white md:text-6xl">{instructor.full_name}</h1>
                  <p className="mt-3 text-lg font-semibold text-[#C9C8F2]">{instructor.professional_title || 'EduWarn Instructor'}</p>
                  {instructor.headline && <p className="mt-5 max-w-2xl text-base leading-7 text-white/80">{instructor.headline}</p>}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {instructor.experience_years !== null && <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/80"><BriefcaseBusiness className="h-4 w-4 text-[#8DCBC0]" /> {instructor.experience_years} years experience</span>}
                    {instructor.teaching_languages?.length > 0 && <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/80"><Globe className="h-4 w-4 text-[#8DCBC0]" /> {instructor.teaching_languages.join(', ')}</span>}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3">
                    {instructor.public_email && <a href={'mailto:' + instructor.public_email} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#8DCBC0] px-4 text-sm font-bold text-[#171B2A] transition hover:bg-[#A8DCCF]"><Mail className="h-4 w-4" /> Contact instructor</a>}
                    {instructor.public_phone && <a href={'tel:' + instructor.public_phone} className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10">Call</a>}
                    {instructor.website_url && <a href={instructor.website_url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10">Website</a>}
                    {instructor.linkedin_url && <a href={instructor.linkedin_url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10">LinkedIn</a>}
                    {instructor.youtube_url && <a href={instructor.youtube_url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10"><Youtube className="h-4 w-4" /> YouTube</a>}
                  </div>
                </div>
              </div>
            </section>
            {teaching.length > 0 && <section className="rounded-2xl border border-[#DCE7E2] bg-[#F1F7F4] p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#397C70]">Teaching at EduWarn</p><h2 className="mt-2 text-xl font-bold text-[#171B2A]">Courses and learning paths</h2></div><span className="text-xs text-[#66736F]">{teaching.length} assigned course{teaching.length===1?'':'s'}</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{teaching.map(course=><Link key={course.id} to={'/course/'+course.id} className="rounded-xl border border-[#DCE7E2] bg-white p-4 transition-colors hover:border-[#397C70]"><p className="font-semibold text-[#171B2A]">{course.title}</p><p className="mt-1 text-xs text-[#66736F]">{course.subject || 'EduWarn course'}</p><span className="mt-3 inline-block text-xs font-bold text-[#397C70]">Explore course →</span></Link>)}</div></section>}
            <section className="grid gap-6 md:grid-cols-[1.2fr_.8fr]">
              <article className="rounded-2xl border border-[#E2DFD7] bg-white p-6 shadow-[0_12px_36px_rgba(23,27,42,.05)] md:p-8">
                <h2 className="text-xl font-semibold text-foreground">About the instructor</h2>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{instructor.bio || 'No biography has been added yet.'}</p>
              </article>
              <div className="space-y-6">
                <section className="rounded-2xl border border-[#E2DFD7] bg-white p-6 shadow-[0_12px_36px_rgba(23,27,42,.05)]">
                  <h2 className="flex items-center gap-2 text-lg font-semibold"><GraduationCap className="h-5 w-5 text-secondary" /> Qualifications</h2>
                  {instructor.qualifications?.length ? <ul className="mt-4 space-y-2 text-sm text-muted-foreground">{instructor.qualifications.map(item => <li key={item}>{item}</li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">Not listed.</p>}
                </section>
                <section className="rounded-2xl border border-border bg-card p-6">
                  <h2 className="flex items-center gap-2 text-lg font-semibold"><BookOpen className="h-5 w-5 text-secondary" /> Teaching areas</h2>
                  <div className="mt-4 flex flex-wrap gap-2">{[...(instructor.subjects || []), ...(instructor.specializations || [])].map(item => <span key={item} className="rounded-full bg-subtle px-3 py-1.5 text-xs text-muted-foreground">{item}</span>)}</div>
                </section>
              </div>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default InstructorProfile;

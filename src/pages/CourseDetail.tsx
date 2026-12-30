import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Star, Users, ArrowLeft, BookOpen, Clock3, Languages, Award, CheckCircle2, GraduationCap } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import InstructorBadge from '@/components/InstructorBadge';
import { Button } from '../components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import CoursePlayer from '@/components/CoursePlayer';

type CourseInstructor = {
  instructor_id: string;
  is_primary: boolean;
  display_order: number;
  instructors: {
    id: string;
    full_name: string;
    professional_title: string | null;
    headline: string | null;
    bio: string;
    avatar_url: string | null;
    subjects: string[];
    experience_years: number | null;
  } | null;
};

const CourseDetail: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const { data: course, isLoading, isError, refetch } = useQuery({
    queryKey: ['course-detail', courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });

  const { data: instructorAssignments = [] } = useQuery<CourseInstructor[]>({
    queryKey: ['course-instructors', courseId],
    queryFn: async () => {
      const { data, error } = await supabase.from('course_instructors')
        .select('instructor_id,is_primary,display_order,instructors(id,full_name,professional_title,headline,bio,avatar_url,subjects,experience_years)')
        .eq('course_id', courseId!)
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data ?? []) as CourseInstructor[];
    },
    enabled: !!courseId,
  });

  const assignedInstructors = instructorAssignments
    .filter(item => item.instructors)
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order)
    .map(item => ({ ...item.instructors!, is_primary: item.is_primary }));

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col"><Navbar /><main className="container mx-auto flex-1 max-w-6xl space-y-4 px-4 py-10"><Skeleton className="h-36 w-full rounded-2xl" /><Skeleton className="aspect-video w-full rounded-2xl" /><Skeleton className="h-40 w-full rounded-2xl" /></main><Footer /></div>
    );
  }

  if (isError || !course) {
    return (
      <div className="flex min-h-screen flex-col"><Navbar /><main className="flex flex-1 items-center justify-center px-4 py-12"><div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center"><h2 className="text-xl font-bold text-foreground">Course could not be loaded</h2><p className="mt-2 text-sm text-muted-foreground">The course may have moved or the connection may have failed.</p><div className="mt-5 flex justify-center gap-2"><Button variant="outline" onClick={() => refetch()}>Try again</Button><Button onClick={() => navigate('/courses')}>Browse courses</Button></div></div></main><Footer /></div>
    );
  }

  const description = course.short_description || course.description || `Explore ${course.title} on EduWarn Nepal.`;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title={`${course.title} — EduWarn Nepal`}
        description={description.slice(0, 155)}
        path={`/course/${course.id}`}
        image={course.image_url || undefined}
        jsonLd={{
          '@context': 'https://schema.org', '@type': 'Course', name: course.title,
          description: course.description,
          provider: { '@type': 'EducationalOrganization', name: 'EduWarn Nepal', sameAs: 'https://www.eduwarnnepal.com' },
          ...(assignedInstructors.length ? { instructor: assignedInstructors.map(person => ({ '@type': 'Person', name: person.full_name })) } : course.instructor ? { instructor: { '@type': 'Person', name: course.instructor } } : {}),
          ...(course.image_url ? { image: course.image_url } : {}),
        }}
      />
      <Navbar />
      <section className="border-b border-[#E5E2DB] bg-[#F5F4F0] py-7 md:py-10">
        <div className="container mx-auto max-w-7xl px-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/courses')} className="-ml-2 mb-4 text-muted-foreground"><ArrowLeft className="mr-2 h-4 w-4" /> Back to courses</Button>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#7375D8]">
            {course.category && <span>{course.category}</span>}
            {course.subject && <><span className="text-[#B8B4AA]">/</span><span>{course.subject}</span></>}
            {course.level && <><span className="text-[#B8B4AA]">/</span><span>{course.level}</span></>}
          </div>
          <h1 title={course.title} className="mt-2 max-w-4xl font-heading text-3xl font-extrabold leading-[1.04] tracking-[-.055em] text-[#171B2A] md:text-5xl">{course.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#697080] md:text-base">{description}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            {course.duration_label && <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD9D0] bg-white px-3 py-1.5 text-[#626A79]"><Clock3 className="h-3.5 w-3.5"/>{course.duration_label}</span>}
            {course.language && <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD9D0] bg-white px-3 py-1.5 text-[#626A79]"><Languages className="h-3.5 w-3.5"/>{course.language}</span>}
            {typeof course.students_count === 'number' && course.students_count > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD9D0] bg-white px-3 py-1.5 text-[#626A79]"><Users className="h-3.5 w-3.5"/>{course.students_count} learners</span>}
            {typeof course.rating === 'number' && course.rating > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD9D0] bg-white px-3 py-1.5 text-[#626A79]"><Star className="h-3.5 w-3.5" fill="#D8C49A" stroke="#A88743"/>{course.rating.toFixed(1)} rating</span>}
            {course.certificate_available && <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD9D0] bg-white px-3 py-1.5 text-[#626A79]"><Award className="h-3.5 w-3.5"/>Certificate available</span>}
          </div>
        </div>
      </section>

      <main className="flex-grow py-6 md:py-10">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-secondary">Your learning space</p><h2 className="mt-1 text-xl font-bold text-foreground md:text-2xl">Choose a lesson. Start learning.</h2></div>
            <p className="text-xs text-muted-foreground">Video first · Notes below · Curriculum beside it</p>
          </div>

          <CoursePlayer courseId={courseId!} courseImageUrl={course.image_url} />

          <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <article className="rounded-2xl border border-border bg-card p-5 md:p-7">
                <div className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-secondary"/><h2 className="text-xl font-bold text-foreground">About this course</h2></div>
                {course.image_url && <img src={course.image_url} alt={course.title} loading="lazy" className="mt-5 max-h-72 w-full rounded-xl object-cover" />}
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{course.description}</p>
              </article>

              {(course.learning_outcomes?.length > 0 || course.requirements?.length > 0) && (
                <section className="grid gap-4 sm:grid-cols-2">
                  {course.learning_outcomes?.length > 0 && <article className="rounded-2xl border border-border bg-card p-5"><h2 className="text-base font-bold text-foreground">What you will learn</h2><ul className="mt-4 space-y-3">{course.learning_outcomes.map((item, index) => <li key={index} className="flex gap-2 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-secondary"/>{item}</li>)}</ul></article>}
                  {course.requirements?.length > 0 && <article className="rounded-2xl border border-border bg-card p-5"><h2 className="text-base font-bold text-foreground">Before you begin</h2><ul className="mt-4 space-y-3">{course.requirements.map((item, index) => <li key={index} className="flex gap-2 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-secondary"/>{item}</li>)}</ul></article>}
                </section>
              )}
            </div>

            <aside className="space-y-5">
              <section className="rounded-2xl border border-border bg-card p-5">
                <h2 className="text-base font-bold text-foreground">Course information</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Subject</dt><dd className="text-right font-medium text-foreground">{course.subject || 'General'}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Level</dt><dd className="text-right font-medium text-foreground">{course.level || 'All levels'}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Duration</dt><dd className="text-right font-medium text-foreground">{course.duration_label || 'Self-paced'}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Language</dt><dd className="text-right font-medium text-foreground">{course.language || 'Not specified'}</dd></div>
                  {course.target_audience && <div className="border-t border-border pt-3"><dt className="text-muted-foreground">Designed for</dt><dd className="mt-1 font-medium text-foreground">{course.target_audience}</dd></div>}
                </dl>
              </section>

              {assignedInstructors.length > 0 ? (
                <section className="rounded-2xl border border-border bg-card p-5">
                  <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-[.15em] text-secondary">Your educators</p><h2 className="mt-1 text-base font-bold text-foreground">Meet your instructors</h2></div>
                  <div className="space-y-3">
                    {assignedInstructors.map(instructor => (
                      <Link key={instructor.id} to={'/instructor/' + instructor.id} className="group flex gap-3 rounded-xl border border-border p-3 transition-colors hover:border-secondary">
                        {instructor.avatar_url ? <img src={instructor.avatar_url} alt={instructor.full_name} loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover"/> : <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F0EFFA] text-secondary"><GraduationCap className="h-7 w-7"/></span>}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground group-hover:underline">{instructor.full_name}</span>
                          <span className="mt-1 block truncate text-xs text-muted-foreground">{instructor.professional_title || 'EduWarn Instructor'}</span>
                          <span className="mt-2 block"><InstructorBadge /></span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link to="/instructors" className="mt-4 inline-block text-xs font-semibold text-secondary hover:underline">See all instructors</Link>
                </section>
              ) : course.instructor ? <section className="rounded-2xl border border-border bg-card p-5"><h2 className="text-base font-bold">Course instructor</h2><p className="mt-2 text-sm text-muted-foreground">{course.instructor}</p></section> : null}
            </aside>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CourseDetail;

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

  const { data: course, isLoading } = useQuery({
    queryKey: ['course-detail', courseId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });

  const { data: instructorAssignments = [] } = useQuery<CourseInstructor[]>({
    queryKey: ['course-instructors', courseId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('course_instructors')
        .select('instructor_id,is_primary,display_order,instructors(id,full_name,professional_title,headline,bio,avatar_url,subjects,experience_years)')
        .eq('course_id', courseId)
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
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="bg-primary py-12"><div className="container mx-auto px-4"><Skeleton className="mb-4 h-10 w-2/3" /><Skeleton className="h-6 w-1/2" /></div></div>
        <div className="flex-grow bg-background py-12"><div className="container mx-auto max-w-4xl space-y-6 px-4">{[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full" />)}</div></div>
        <Footer />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col"><Navbar /><div className="flex flex-grow items-center justify-center bg-background py-12"><div className="text-center"><h2 className="mb-4 text-2xl font-bold text-primary">Course Not Found</h2><Button onClick={() => navigate('/courses')}>Browse Courses</Button></div></div><Footer /></div>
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
      <section className="bg-primary py-12 text-primary-foreground">
        <div className="container mx-auto max-w-7xl px-4">
          <Button variant="outline" onClick={() => navigate('/courses')} className="mb-5 border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20">
            <ArrowLeft size={16} className="mr-2" /> Back to Courses
          </Button>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground/70">
            {course.category && <span>{course.category}</span>}
            {course.subject && <><span>·</span><span>{course.subject}</span></>}
            {course.level && <><span>·</span><span>{course.level}</span></>}
          </div>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold md:text-5xl">{course.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 opacity-90 md:text-lg">{description}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            {course.duration_label && <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2"><Clock3 size={16}/>{course.duration_label}</span>}
            {course.language && <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2"><Languages size={16}/>{course.language}</span>}
            {typeof course.students_count === 'number' && course.students_count > 0 && <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2"><Users size={16}/>{course.students_count} learners</span>}
            {typeof course.rating === 'number' && course.rating > 0 && <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2"><Star size={16} fill="#D8C49A" stroke="#D8C49A"/>{course.rating.toFixed(1)} rating</span>}
            {course.certificate_available && <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2"><Award size={16}/>Certificate available</span>}
          </div>
        </div>
      </section>

      <main className="flex-grow py-10 md:py-14">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_.65fr]">
            <div className="space-y-7">
              {course.image_url && <img src={course.image_url} alt={course.title} className="max-h-[420px] w-full rounded-2xl border border-border/60 object-cover" />}
              <section className="rounded-2xl border border-border/60 bg-card p-6 md:p-8">
                <div className="mb-3 flex items-center gap-2"><BookOpen size={18} className="text-secondary"/><h2 className="text-2xl font-bold text-foreground">About this course</h2></div>
                <p className="whitespace-pre-wrap text-base leading-7 text-muted-foreground">{course.description}</p>
              </section>

              {(course.learning_outcomes?.length > 0 || course.requirements?.length > 0) && (
                <section className="grid gap-5 md:grid-cols-2">
                  {course.learning_outcomes?.length > 0 && <div className="rounded-2xl border border-border/60 bg-card p-6"><h2 className="text-lg font-semibold">What you will learn</h2><ul className="mt-4 space-y-3">{course.learning_outcomes.map((item: string, index: number) => <li key={index} className="flex gap-2 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-secondary"/>{item}</li>)}</ul></div>}
                  {course.requirements?.length > 0 && <div className="rounded-2xl border border-border/60 bg-card p-6"><h2 className="text-lg font-semibold">Before you begin</h2><ul className="mt-4 space-y-3">{course.requirements.map((item: string, index: number) => <li key={index} className="flex gap-2 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-secondary"/>{item}</li>)}</ul></div>}
                </section>
              )}

              {assignedInstructors.length > 0 ? (
                <section className="rounded-2xl border border-border/60 bg-card p-6 md:p-8">
                  <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-secondary">Meet your educators</p><h2 className="mt-2 text-2xl font-bold text-foreground">Your instructors</h2></div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {assignedInstructors.map(instructor => (
                      <Link key={instructor.id} to={'/instructor/' + instructor.id} className="group flex gap-4 rounded-xl border border-border p-4 transition-colors hover:border-secondary">
                        {instructor.avatar_url ? <img src={instructor.avatar_url} alt={instructor.full_name} className="h-20 w-20 shrink-0 rounded-xl object-cover"/> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-subtle text-secondary"><GraduationCap className="h-8 w-8"/></div>}
                        <div className="min-w-0">
                          <h3 className="font-semibold text-foreground group-hover:underline">{instructor.full_name}</h3>
                          <p className="mt-1 text-sm text-muted-foreground">{instructor.professional_title || 'EduWarn Instructor'}</p>
                          <div className="mt-2"><InstructorBadge /></div>
                          {instructor.is_primary && <p className="mt-2 text-xs font-medium text-secondary">Lead instructor</p>}
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : course.instructor ? (
                <section className="rounded-2xl border border-border/60 bg-card p-6">
                  <h2 className="text-xl font-bold text-foreground">Course instructor</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{course.instructor}</p>
                </section>
              ) : null}
            </div>
            <aside className="h-fit rounded-2xl border border-border/60 bg-card p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-foreground">Course details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Subject</dt><dd className="text-right font-medium">{course.subject || 'General'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Level</dt><dd className="text-right font-medium">{course.level || 'All levels'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Duration</dt><dd className="text-right font-medium">{course.duration_label || 'Self-paced'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Language</dt><dd className="text-right font-medium">{course.language || 'Not specified'}</dd></div>
                {course.target_audience && <div className="border-t border-border pt-4"><dt className="text-muted-foreground">Designed for</dt><dd className="mt-1 font-medium">{course.target_audience}</dd></div>}
              </dl>
              <div className="mt-6 border-t border-border pt-5"><Link to="/instructors" className="text-sm font-semibold text-secondary hover:underline">Meet all EduWarn instructors</Link></div>
            </aside>
          </div>
          <section className="mt-12">
            <h2 className="mb-5 text-2xl font-bold text-foreground">Curriculum</h2>
            <CoursePlayer courseId={courseId!} />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CourseDetail;

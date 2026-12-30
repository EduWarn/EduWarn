import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { Button } from '../components/ui/button';
import { Star, Clock, Users, BookOpen, Filter } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

type CourseItem = {
  id: string;
  title?: string;
  description?: string;
  subject?: string;
  image_url?: string;
  duration?: string;
  students_count?: number;
  rating?: number;
  instructors?: Array<{ id: string; full_name: string; avatar_url: string | null; professional_title: string | null }>;
};

const Courses: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>(searchParams.get('search') || '');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  const { data: courses = [], isLoading, isError, refetch } = useQuery<CourseItem[]>({
    queryKey: ['all-courses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      const rows = (data || []) as CourseItem[];
      if (!rows.length) return rows;

      const { data: assignments, error: instructorError } = await (supabase as any)
        .from('course_instructors')
        .select('course_id,is_primary,display_order,instructors(id,full_name,avatar_url,professional_title)')
        .in('course_id', rows.map(course => course.id))
        .order('display_order', { ascending: true });
      if (instructorError) throw instructorError;

      return rows.map(course => ({
        ...course,
        instructors: (assignments ?? [])
          .filter((assignment: any) => assignment.course_id === course.id && assignment.instructors)
          .sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order)
          .map((assignment: any) => assignment.instructors),
      }));
    },
  });

  const filteredCourses = (courses || [])
    .filter((course: CourseItem) => {
      if (filter === 'all') return true;
      return course.subject === filter;
    })
    .filter((course: CourseItem) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        (course.title || '').toLowerCase().includes(q) ||
        (course.description || '').toLowerCase().includes(q) ||
        ((course.subject || '') as string).toLowerCase().includes(q)
      );
    });

  const subjects = Array.from(new Set((courses || []).map((course: CourseItem) => course.subject).filter(Boolean)));
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Learning Paths | EduWarn Nepal"
        description="Explore concept-first learning paths and academic support systems built to help students understand deeply and prepare with clarity."
        path="/courses"
        keywords="online courses Nepal, free learning courses, science courses, mathematics courses, structured learning, EduWarn Nepal"
        jsonLd={{"@context":"https://schema.org","@type":"CollectionPage","name":"EduWarn Nepal Courses","description":"Structured learning paths and courses from EduWarn Nepal.","url":"https://www.eduwarnnepal.com/courses"}}
      />
      <Navbar />

      <section className="border-b border-[#E5E2DB] bg-[#F4F1EA] py-14 md:py-20">
        <div className="container mx-auto grid max-w-7xl items-end gap-8 px-5 sm:px-8 md:grid-cols-[1fr_.8fr]">
          <div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#5865E8]">Courses</p><h1 className="mt-4 max-w-3xl font-heading text-5xl font-extrabold leading-[.98] tracking-[-.07em] text-[#171B2A] md:text-7xl">Learn with<br/>a clear path.</h1></div>
          <p className="max-w-lg text-lg leading-8 text-[#707785] md:justify-self-end">Structured learning for when you want a guided route through a subject. Start with the foundations and build from there.</p>
        </div>
      </section>

      <main className="flex-grow py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-8">
            <button
              className="md:hidden flex items-center justify-center gap-2 bg-card p-4 rounded-xl shadow-sm border border-border/60 mb-4"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={20} />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>

            <div className={`md:w-1/4 ${showFilters ? 'block' : 'hidden md:block'}`}>
              <div className="bg-card rounded-2xl shadow-sm border border-border/60 p-6 sticky top-20">
                <div className="mb-6">
                  <h3 className="font-semibold text-lg mb-3">Search Courses</h3>
                  <input
                    type="text"
                    placeholder="Search for courses..."
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Filter by Subject</h3>
                  <div className="mb-2 flex items-center">
                    <input type="radio" id="subject-all" name="subject" checked={filter === 'all'} onChange={() => setFilter('all')} className="mr-2" />
                    <label htmlFor="subject-all" className="text-sm">All subjects</label>
                  </div>
                  <div className="space-y-2">
                    {subjects.map((subject: string) => (
                      <div key={subject} className="flex items-center">
                        <input
                          type="radio"
                          id={`subject-${subject}`}
                          name="subject"
                          checked={filter === subject}
                          onChange={() => setFilter(subject)}
                          className="mr-2"
                        />
                        <label htmlFor={`subject-${subject}`}>{subject}</label>
                      </div>
                    ))}
                  </div>
                </div>

                {filter !== 'all' && (
                  <button
                    onClick={() => {
                      setFilter('all');
                      setSearchTerm('');
                    }}
                    className="mt-6 w-full py-2 px-4 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div className="md:w-3/4">
              <h2 className="text-2xl font-bold mb-6">
                {isLoading ? 'Loading...' : `${filteredCourses.length} ${filteredCourses.length === 1 ? 'Course' : 'Courses'} Available`}
              </h2>

              {isError ? (
                <div role="alert" className="rounded-2xl border border-border bg-card p-8 text-center">
                  <h3 className="text-lg font-semibold">Courses could not be loaded</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Check your connection and try again.</p>
                  <Button className="mt-4" onClick={() => refetch()}>Try again</Button>
                </div>
              ) : isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-card rounded-2xl overflow-hidden border border-border/60">
                      <Skeleton className="w-full h-48" />
                      <div className="p-5 space-y-3">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="bg-card rounded-2xl p-8 text-center border border-border/60">
                  <BookOpen size={48} className="mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-semibold mb-2">No courses found</h3>
                  <p className="text-muted-foreground mb-4">We couldn't find any courses matching your current filters.</p>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setFilter('all');
                      setSearchTerm('');
                    }}
                  >
                    Clear All Filters
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredCourses.map((course: CourseItem) => (
                    <Link
                      key={course.id}
                      to={'/course/' + course.id}
                      className="group course-card flex flex-col h-full relative bg-card rounded-2xl overflow-hidden border border-border/60 transition-colors duration-200 hover:border-primary/50"
                    >
                      <div className="relative">
                        <img
                          src={
                            course.image_url ||
                            `https://placehold.co/600x400/1E2A78/FFFFFF?text=${encodeURIComponent(course.title || 'Course')}`
                          }
                          alt={course.title || 'Course'}
                          className="w-full h-48 object-cover"
                        />
                      </div>

                      <div className="p-5 flex flex-col flex-grow">
                        <h3 className="ew-reveal-tooltip text-lg font-semibold text-primary mb-2 group-hover:underline" data-reveal={course.title || "Course"} title={course.title || "Course"}>
                          {course.title}
                        </h3>

                        <p className="ew-reveal-tooltip text-muted-foreground text-sm mb-4 line-clamp-2" data-reveal={course.description || ""} title={course.description || ""}>{course.description}</p>

                        {course.instructors && course.instructors.length > 0 && (
                          <div className="mb-4 flex items-center gap-2.5">
                            <div className="flex -space-x-2">
                              {course.instructors.slice(0, 3).map(instructor => (
                                instructor.avatar_url
                                  ? <img key={instructor.id} src={instructor.avatar_url} alt="" className="h-8 w-8 rounded-full border-2 border-card object-cover" />
                                  : <span key={instructor.id} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-subtle text-[10px] font-semibold text-secondary">{instructor.full_name.split(' ').map(part => part[0]).join('').slice(0,2)}</span>
                              ))}
                            </div>
                            <div className="min-w-0">
                              <p className="ew-reveal-tooltip text-xs font-semibold text-foreground" data-reveal={course.instructors.map(person => person.full_name).join(', ')} title={course.instructors.map(person => person.full_name).join(', ')}>{course.instructors.map(person => person.full_name).join(', ')}</p>
                              <p className="text-[11px] text-muted-foreground">Verified course instructors</p>
                            </div>
                          </div>
                        )}

                        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                          {course.duration && <span className="inline-flex items-center gap-1.5"><Clock size={16} />{course.duration}</span>}
                          {typeof course.students_count === 'number' && course.students_count > 0 && (
                            <span className="inline-flex items-center gap-1.5"><Users size={16} />{course.students_count} learners</span>
                          )}
                        </div>

                        {typeof course.rating === 'number' && course.rating > 0 && (
                          <div className="mb-4 flex items-center">
                            <div className="flex text-accent">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} size={16} fill={i < Math.floor(course.rating || 0) ? '#D8C49A' : 'none'} stroke="#D8C49A" />
                              ))}
                            </div>
                            <span className="ml-2 text-sm text-muted-foreground">{course.rating.toFixed(1)}</span>
                          </div>
                        )}

                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-border/60">
                          <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-primary/70">Open course</p>
                            <p className="text-sm text-muted-foreground">Browse lessons instantly</p>
                          </div>
                          <span className="text-sm font-semibold text-primary">Open course</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Courses;

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, GraduationCap, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import InstructorBadge from '@/components/InstructorBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';

type Instructor = {
  id: string;
  full_name: string;
  professional_title: string | null;
  headline: string | null;
  bio: string;
  avatar_url: string | null;
  subjects: string[];
  experience_years: number | null;
  is_featured: boolean;
};

const InstructorDirectory: React.FC = () => {
  const [search,setSearch] = useState('');
  const [subject,setSubject] = useState('all');
  const { data: instructors = [], isLoading, isError } = useQuery<Instructor[]>({
    queryKey: ['public-instructors'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('instructors')
        .select('id,full_name,professional_title,headline,bio,avatar_url,subjects,experience_years,is_featured')
        .eq('status', 'approved')
        .order('is_featured', { ascending: false })
        .order('full_name', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Instructor[];
    },
  });
  const subjects = Array.from(new Set(instructors.flatMap(item => item.subjects ?? []))).sort();
  const visible = useMemo(() => instructors.filter(item =>
    (subject === 'all' || (item.subjects ?? []).includes(subject)) &&
    (!search.trim() || [item.full_name, item.professional_title, item.headline, item.bio, ...(item.subjects ?? [])].join(' ').toLowerCase().includes(search.toLowerCase()))
  ), [instructors, search, subject]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="Our Instructors | EduWarn Nepal" description="Meet the verified educators who teach and guide learners at EduWarn Nepal." path="/instructors" keywords="EduWarn instructors Nepal, online teachers Nepal, science mathematics educators, verified instructors" jsonLd={{"@context":"https://schema.org","@type":"CollectionPage","name":"EduWarn Nepal Instructors","url":"https://www.eduwarnnepal.com/instructors"}}/>
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E5E2DB] bg-[#F5F4F0] py-14 md:py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7375D8]">Our educators</p>
            <h1 className="mt-4 max-w-3xl font-heading text-4xl font-extrabold tracking-[-.06em] text-[#171B2A] md:text-6xl">Learn with people who care about understanding.</h1>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <p className="max-w-2xl text-base leading-7 text-[#697080]">Explore educator backgrounds, teaching areas and experience before choosing a course.</p>
            </div>
          </div>
        </section>
        <section className="container mx-auto max-w-7xl px-4 py-12 sm:px-8">
          <div className="mb-7 flex flex-col gap-3 border-b border-[#E5E2DB] pb-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs text-muted-foreground">{isLoading ? "Loading educators" : visible.length+" educators"}</p><h2 className="mt-1 text-xl font-semibold text-[#171B2A]">Meet the teaching team</h2></div><div className="flex flex-col gap-2 sm:flex-row"><label className="flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-3"><Search className="h-4 w-4 text-muted-foreground"/><span className="sr-only">Search instructors</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, subject or expertise" className="w-full bg-transparent text-sm outline-none sm:w-56"/></label><select value={subject} onChange={e=>setSubject(e.target.value)} className="h-11 rounded-lg border border-border bg-card px-3 text-sm"><option value="all">All subjects</option>{subjects.map(value=><option key={value} value={value}>{value}</option>)}</select></div></div>
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(n => <Skeleton key={n} className="h-80 rounded-2xl" />)}</div>
          ) : isError ? (
            <div className="rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">Instructor profiles could not be loaded. Please refresh the page.</div>
          ) : instructors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
              <GraduationCap className="mx-auto h-9 w-9 text-secondary" />
              <h2 className="mt-4 text-xl font-semibold text-foreground">Instructor profiles are being prepared</h2>
              <p className="mt-2 text-sm text-muted-foreground">Verified instructor profiles will appear here once approved.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map(instructor => (
                <Link key={instructor.id} to={'/instructor/' + instructor.id} className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-[#7375D8]">
                  <div className="flex items-center gap-4 p-5">
                    {instructor.avatar_url ? <img src={instructor.avatar_url} alt={instructor.full_name} loading="lazy" className="h-20 w-20 shrink-0 rounded-2xl object-cover" /> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#F0EFFA] text-[#7375D8]"><GraduationCap className="h-8 w-8" /></div>}
                    <div className="min-w-0">
                      <h2 className="ew-reveal-tooltip truncate text-lg font-semibold text-[#171B2A] group-hover:underline" data-reveal={instructor.full_name} title={instructor.full_name}>{instructor.full_name}</h2>
                      <p className="ew-reveal-tooltip mt-1 line-clamp-2 text-sm text-muted-foreground" data-reveal={instructor.professional_title || 'EduWarn Instructor'} title={instructor.professional_title || 'EduWarn Instructor'}>{instructor.professional_title || 'EduWarn Instructor'}</p>
                      <div className="mt-2"><InstructorBadge /></div>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    {instructor.headline && <p className="mb-2 text-sm font-medium text-foreground">{instructor.headline}</p>}
                    <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{instructor.bio || 'Instructor profile.'}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(instructor.subjects ?? []).slice(0,3).map(subject => <span key={subject} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-muted-foreground">{subject}</span>)}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                      <span>{instructor.experience_years === null ? 'Experience not listed' : instructor.experience_years + ' years teaching'}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#7375D8]"><BookOpen className="h-3.5 w-3.5" /> View profile</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {!isLoading && !isError && instructors.length > 0 && visible.length === 0 && <p className="mt-5 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No instructors match these filters. Clear your search or choose another subject.</p>}
          <div className="mt-12 flex flex-col justify-between gap-5 rounded-2xl bg-[#171B2A] p-6 text-white md:flex-row md:items-center md:p-8"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#8DCBC0]">For educators</p><h2 className="mt-2 text-2xl font-bold">Want to contribute to better learning?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/65">Tell us what you teach and how you would like to support learners.</p></div><Link to="/contact?subject=contribution" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#8DCBC0] px-5 text-sm font-bold text-[#171B2A]">Talk to EduWarn</Link></div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default InstructorDirectory;

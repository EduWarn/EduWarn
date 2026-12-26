import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems } from '@/lib/library';
import { ArrowRight, BookOpen, Compass, GraduationCap } from 'lucide-react';

const Index: React.FC = () => {
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['public-library'],
    queryFn: fetchLibraryItems,
  });

  const subjects = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((item) => counts.set(item.subject, (counts.get(item.subject) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [items]);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="EduWarn | Understand deeply. Learn continuously."
        description="Explore clear learning resources, build understanding and connect knowledge to the world around you. Built in Nepal, for learners everywhere."
        path="/"
      />
      <Navbar />
      <main>
        <Hero />

        {(items.length > 0 || isLoading) && (
          <section className="container mx-auto max-w-6xl px-4 py-14 md:py-20">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">From the library</p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground md:text-3xl">Start with something worth understanding.</h2>
              </div>
              <Link to="/library" className="hidden items-center gap-2 text-sm font-semibold text-secondary hover:underline sm:inline-flex">
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((value) => <div key={value} className="h-72 animate-pulse rounded-2xl bg-subtle" />)}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.slice(0, 3).map((item) => <LibraryItemCard key={item.type + item.id} item={item} />)}
              </div>
            )}
          </section>
        )}

        {subjects.length > 0 && (
          <section className="border-y border-border bg-subtle py-14 md:py-16">
            <div className="container mx-auto max-w-6xl px-4">
              <div className="mb-7">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">Find your direction</p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground md:text-3xl">Explore by subject.</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {subjects.map(([subject, count]) => (
                  <Link key={subject} to={'/search?q=' + encodeURIComponent(subject)} className="flex items-center justify-between rounded-xl border border-border bg-card p-5 hover:border-secondary/50">
                    <div>
                      <h3 className="font-semibold text-foreground">{subject}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{count} {count === 1 ? 'resource' : 'resources'}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-secondary" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="container mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-1">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">The EduWarn approach</p>
              <h2 className="mt-2 text-2xl font-semibold leading-tight text-foreground md:text-3xl">Learning should make the world more understandable.</h2>
            </div>
            <div className="grid gap-7 sm:grid-cols-2 md:col-span-2">
              <div>
                <BookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
                <h3 className="mt-4 font-semibold text-foreground">Understand, not memorise.</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Build ideas from clear foundations, follow the reasoning and practise until you can explain what you know.</p>
              </div>
              <div>
                <Compass className="h-6 w-6 text-secondary" aria-hidden="true" />
                <h3 className="mt-4 font-semibold text-foreground">Connect what you learn.</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">See how concepts relate across subjects and how knowledge helps explain real situations.</p>
              </div>
              <div>
                <GraduationCap className="h-6 w-6 text-secondary" aria-hidden="true" />
                <h3 className="mt-4 font-semibold text-foreground">Support learners and educators.</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Create useful resources for independent learning, classrooms and learning beyond formal education.</p>
              </div>
              <div>
                <ArrowRight className="h-6 w-6 text-secondary" aria-hidden="true" />
                <h3 className="mt-4 font-semibold text-foreground">Keep learning for life.</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">School and examinations matter, but curiosity, capability and understanding should continue far beyond them.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-primary py-12 text-white md:py-16">
          <div className="container mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-white/70">For educators and collaborators</p>
              <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Help make good learning easier to access.</h2>
              <p className="mt-3 text-sm leading-6 text-white/80">We welcome thoughtful collaboration with educators, subject specialists and institutions that share this purpose.</p>
            </div>
            <Link to="/contact" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary hover:bg-ivory">
              Get in touch <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems } from '@/lib/library';
import { ArrowRight, Compass, Search } from 'lucide-react';

const Explore: React.FC = () => {
  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['public-library'],
    queryFn: fetchLibraryItems,
  });

  const subjects = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((item) => counts.set(item.subject, (counts.get(item.subject) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const featured = items.slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="Explore | EduWarn"
        description="Discover learning resources and ideas across the EduWarn library."
        path="/explore"
      />
      <Navbar />
      <main className="flex-1">
        <section className="bg-ivory py-14 md:py-20">
          <div className="container mx-auto max-w-6xl px-4">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Explore EduWarn</p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-foreground md:text-5xl">Follow your curiosity.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
              Start with a subject, a practical problem or a question you have always wanted to understand.
            </p>
            <Link to="/search" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary/90">
              <Search className="h-4 w-4" aria-hidden="true" /> Search all resources
            </Link>
          </div>
        </section>

        <section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="mb-7">
            <p className="text-sm font-medium text-secondary">Browse what is available</p>
            <h2 className="mt-1 text-2xl font-semibold text-foreground">Subjects and areas</h2>
          </div>
          {isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((value) => <div key={value} className="h-20 animate-pulse rounded-xl bg-subtle" />)}
            </div>
          ) : isError ? (
            <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">Subject discovery is temporarily unavailable. Browse the library instead.</p>
          ) : subjects.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map(([subject, count]) => (
                <Link key={subject} to={`/search?q=${encodeURIComponent(subject)}`} className="group flex items-center justify-between rounded-xl border border-border bg-card p-5 hover:border-secondary/50">
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-secondary">{subject}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{count} {count === 1 ? 'resource' : 'resources'}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-secondary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border px-6 py-10 text-center">
              <Compass className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
              <p className="mt-3 font-semibold text-foreground">The library is being built.</p>
              <p className="mt-2 text-sm text-muted-foreground">As reviewed resources are published, subject collections will appear here.</p>
            </div>
          )}
        </section>

        {featured.length > 0 && (
          <section className="border-t border-border bg-subtle py-12 md:py-16">
            <div className="container mx-auto max-w-6xl px-4">
              <div className="mb-7 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-secondary">Recently published</p>
                  <h2 className="mt-1 text-2xl font-semibold text-foreground">A few places to begin</h2>
                </div>
                <Link to="/library" className="hidden items-center gap-2 text-sm font-semibold text-secondary hover:underline sm:inline-flex">View library <ArrowRight className="h-4 w-4" /></Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((item) => <LibraryItemCard key={`${item.type}-${item.id}`} item={item} />)}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Explore;

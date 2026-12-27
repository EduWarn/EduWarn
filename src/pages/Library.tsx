import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems, searchLibrary } from '@/lib/library';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';

const Library: React.FC = () => {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'All' | 'Article' | 'Course'>('All');
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['public-library'],
    queryFn: fetchLibraryItems,
  });

  const filtered = useMemo(() => {
    const searched = searchLibrary(items, query);
    return type === 'All' ? searched : searched.filter((item) => item.type === type);
  }, [items, query, type]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="Library | EduWarn"
        description="Explore learning resources, clear explanations and structured learning materials across EduWarn."
        path="/library"
      />
      <Navbar />
      <main className="flex-1">
        <section className="relative isolate overflow-hidden bg-[#171B2A] py-14 text-white md:py-20">
          <div className="absolute -right-20 -top-24 -z-0 h-80 w-80 rounded-full bg-[#5865E8]/20 blur-3xl"/>
          <div className="container relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#C8CBD8]">EduWarn Library</p>
              <h1 className="mt-4 max-w-3xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-.05em] md:text-6xl">Ideas, explained.<br/><span className="text-[#83BFAE]">Knowledge, connected.</span></h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#E4E5EB]">Find an explanation, explore a subject or follow a question.</p>
            </div>
            <div className="hidden h-40 w-40 items-center justify-center rounded-[34px] border border-white/15 bg-white/[.06] md:flex"><BookOpen className="h-20 w-20 text-[#D8C49A]"/></div>
            <div className="md:col-span-2">
              <div className="flex max-w-3xl flex-col gap-3 sm:flex-row">
                <label className="flex min-h-14 flex-1 items-center gap-3 rounded-full border border-white/15 bg-white/[.08] px-5 backdrop-blur focus-within:border-[#9CB2F2]">
                  <Search className="h-5 w-5 shrink-0 text-[#C8CBD8]" aria-hidden="true"/>
                  <span className="sr-only">Search the library</span>
                  <input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search topics, subjects or questions" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#BFC3D1]"/>
                </label>
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.08] px-4">
                  <SlidersHorizontal className="h-4 w-4 text-[#C8CBD8]" aria-hidden="true"/>
                  <label htmlFor="library-type" className="sr-only">Filter by resource type</label>
                  <select id="library-type" value={type} onChange={(event)=>setType(event.target.value as 'All'|'Article'|'Course')} className="min-h-12 bg-transparent pr-2 text-sm font-medium text-white outline-none">
                    <option className="text-[#171B2A]" value="All">All resources</option><option className="text-[#171B2A]" value="Article">Articles</option><option className="text-[#171B2A]" value="Course">Courses</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{isLoading ? 'Loading resources' : `${filtered.length} resources`}</p>
              <h2 className="mt-1 text-2xl font-semibold text-foreground">Explore the library</h2>
            </div>
            {(query || type !== 'All') && (
              <button onClick={() => { setQuery(''); setType('All'); }} className="text-sm font-semibold text-secondary underline-offset-4 hover:underline">
                Clear filters
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((value) => <div key={value} className="h-72 animate-pulse rounded-2xl bg-subtle" />)}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-border p-8 text-center">
              <p className="font-semibold text-foreground">The library could not be loaded.</p>
              <p className="mt-2 text-sm text-muted-foreground">Please check your connection and try again.</p>
              <button onClick={() => void refetch()} className="mt-4 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90">Try again</button>
            </div>
          ) : filtered.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => <LibraryItemCard key={`${item.type}-${item.id}`} item={item} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center">
              <BookOpen className="mx-auto h-9 w-9 text-secondary" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">No matching resources yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Try a different search or clear your filters. New material will appear here as it is reviewed and published.</p>
              <button onClick={() => { setQuery(''); setType('All'); }} className="mt-5 text-sm font-semibold text-secondary underline-offset-4 hover:underline">Show all resources</button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Library;

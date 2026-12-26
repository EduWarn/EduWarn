import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems, searchLibrary } from '@/lib/library';
import { Search as SearchIcon, ArrowLeft } from 'lucide-react';

const Search: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['public-library'],
    queryFn: fetchLibraryItems,
  });
  const results = useMemo(() => searchLibrary(items, initialQuery), [items, initialQuery]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    setParams(value ? { q: value } : {});
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title={initialQuery ? `Search: ${initialQuery} | EduWarn` : 'Search | EduWarn'}
        description="Search across learning resources and knowledge published by EduWarn."
        path="/search"
      />
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-border bg-ivory py-12 md:py-16">
          <div className="container mx-auto max-w-4xl px-4">
            <Link to="/library" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-secondary hover:underline">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Library
            </Link>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Search EduWarn</p>
            <h1 className="text-3xl font-semibold text-foreground md:text-4xl">What would you like to understand?</h1>
            <form onSubmit={submit} className="mt-7 flex flex-col gap-3 sm:flex-row">
              <label className="flex min-h-14 flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-secondary">
                <SearchIcon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">Search query</span>
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try photosynthesis, algebra or digital literacy"
                  className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
                />
              </label>
              <button type="submit" className="min-h-14 rounded-xl bg-primary px-7 text-sm font-semibold text-white hover:bg-primary/90">Search</button>
            </form>
          </div>
        </section>

        <section className="container mx-auto max-w-6xl px-4 py-10 md:py-14">
          {!initialQuery ? (
            <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
              <SearchIcon className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold text-foreground">Search the learning library</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Enter a subject, concept, question or keyword. Results will include matching articles and courses currently published on EduWarn.</p>
            </div>
          ) : isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((value) => <div key={value} className="h-64 animate-pulse rounded-2xl bg-subtle" />)}
            </div>
          ) : isError ? (
            <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">Search is temporarily unavailable. Please try again.</p>
          ) : results.length ? (
            <>
              <p className="mb-6 text-sm text-muted-foreground">{results.length} {results.length === 1 ? 'result' : 'results'} for <strong className="text-foreground">“{initialQuery}”</strong></p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((item) => <LibraryItemCard key={`${item.type}-${item.id}`} item={item} />)}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
              <h2 className="text-lg font-semibold text-foreground">No results found</h2>
              <p className="mt-2 text-sm text-muted-foreground">Try a broader term or a different spelling.</p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Search;

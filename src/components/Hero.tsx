import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Sparkles } from 'lucide-react';

const Hero: React.FC = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? '/search?q=' + encodeURIComponent(term) : '/library');
  };

  return (
    <section className="relative overflow-hidden border-b border-border bg-ivory">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 left-[28%] h-96 w-96 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
      <div className="container relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/20 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wide text-secondary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            A learning initiative from Nepal
          </div>
          <h1 className="max-w-3xl font-heading text-4xl font-semibold leading-[1.12] tracking-tight text-foreground md:text-6xl">
            A clearer way to <span className="text-secondary">understand</span> the world.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            Explore ideas, understand concepts step by step and connect what you learn to the world around you. For curious minds, at every stage of life.
          </p>
          <form onSubmit={submitSearch} className="mt-9 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <label className="flex min-h-14 flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 shadow-sm transition-colors focus-within:border-secondary">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">What would you like to learn?</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="What would you like to understand?"
                className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <button type="submit" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
              Explore <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="text-muted-foreground">Start browsing:</span>
            <button onClick={() => navigate('/library')} className="font-medium text-secondary underline-offset-4 hover:underline">the library</button>
            <button onClick={() => navigate('/explore')} className="font-medium text-secondary underline-offset-4 hover:underline">explore subjects</button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_24px_80px_rgba(25,54,83,0.10)]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">A simple learning journey</p>
            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-4 rounded-2xl bg-subtle p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white">01</span>
                <div><h2 className="font-semibold text-foreground">Ask a question</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">Start with something you want to understand.</p></div>
              </div>
              <div className="ml-5 h-4 border-l border-dashed border-secondary/40" />
              <div className="flex items-start gap-4 rounded-2xl bg-subtle p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-semibold text-white">02</span>
                <div><h2 className="font-semibold text-foreground">Build understanding</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">Follow clear explanations, examples and connections.</p></div>
              </div>
              <div className="ml-5 h-4 border-l border-dashed border-secondary/40" />
              <div className="flex items-start gap-4 rounded-2xl bg-subtle p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-foreground">03</span>
                <div><h2 className="font-semibold text-foreground">Use what you learn</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">Practise, explain and apply ideas beyond the page.</p></div>
              </div>
            </div>
            <p className="mt-6 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Learning is a process of understanding and application—not just finishing a lesson.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems } from '@/lib/library';
import {
  ArrowUpRight, Atom, BookOpen, Brain, Calculator, Compass, FlaskConical,
  Globe2, Lightbulb, Microscope, Palette, Shapes, Sparkles, Users, PenTool,
} from 'lucide-react';

const subjectArt = [
  { name: 'Science', sub: 'See what makes the world work.', icon: Atom, tone: 'bg-[#DDF0E7] text-[#148A45]', query: 'Science', size: 'lg:row-span-2', number: '01' },
  { name: 'Mathematics', sub: 'Find the pattern. Make it make sense.', icon: Calculator, tone: 'bg-[#FCE4E4] text-[#C8102E]', query: 'Mathematics', size: '', number: '02' },
  { name: 'Technology', sub: 'Understand what we build.', icon: Lightbulb, tone: 'bg-[#E1E9FF] text-[#2454B8]', query: 'Technology', size: '', number: '03' },
  { name: 'People & society', sub: 'Explore people, places and change.', icon: Globe2, tone: 'bg-[#F8EACD] text-[#93620B]', query: 'Social Studies', size: '', number: '04' },
  { name: 'Ideas & language', sub: 'Read, express and connect.', icon: BookOpen, tone: 'bg-[#EDE6FF] text-[#7250B5]', query: 'English', size: '', number: '05' },
  { name: 'Creative thinking', sub: 'Imagine. Make. Experiment.', icon: Palette, tone: 'bg-[#DDF1F3] text-[#267A83]', query: 'Creative', size: '', number: '06' },
];

const Index: React.FC = () => {
  const { data: items = [], isLoading } = useQuery({ queryKey: ['public-library'], queryFn: fetchLibraryItems });
  const subjects = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach(item => counts.set(item.subject, (counts.get(item.subject) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [items]);
  const featured = items.slice(0, 3);

  return (
    <div className="min-h-screen overflow-hidden bg-[#F8F8F4]">
      <SEO title="EduWarn | Learn. Grow. Decide." description="Ideas worth understanding. Knowledge worth using. Explore learning resources from EduWarn Nepal." path="/" />
      <Navbar />
      <main>
        <Hero />

        <section className="relative bg-[#F8F8F4] py-16 md:py-24">
          <div className="container mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#148A45]">Find your next question</p>
                <h2 className="mt-3 max-w-2xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-.055em] text-[#142342] md:text-6xl">One curiosity.<br /><span className="text-[#2454B8]">A thousand directions.</span></h2>
              </div>
              <p className="max-w-xs text-sm leading-6 text-[#5D6980]">Start with a subject. Follow the connections wherever they lead.</p>
            </div>

            <div className="grid auto-rows-[150px] gap-3 sm:grid-cols-2 lg:auto-rows-[170px] lg:grid-cols-3">
              {subjectArt.map(({ name, sub, icon: Icon, tone, query, size, number }) => {
                const count = subjects.find(([subject]) => subject.toLowerCase().includes(query.toLowerCase()));
                return (
                  <Link key={name} to={'/search?q=' + encodeURIComponent(query)} className={'group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[26px] border border-[#E2E5E9] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#AAB9D4] hover:shadow-[0_18px_42px_rgba(20,45,91,.11)] ' + size}>
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] font-bold tracking-[.18em] text-[#9AA3B2]">{number}</span>
                      <span className={'flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 ' + tone}><Icon size={25} strokeWidth={1.8} /></span>
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-heading text-xl font-extrabold tracking-tight text-[#142342]">{name}</h3>
                      <p className="mt-1 text-sm text-[#69758A]">{sub}</p>
                      {count && <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#148A45]">{count[1]} resources</p>}
                    </div>
                    <span className="absolute -bottom-12 -right-8 h-32 w-32 rounded-full border-[18px] border-[#2454B8]/[.045] transition duration-500 group-hover:scale-125" />
                    <ArrowUpRight className="absolute bottom-5 right-5 h-5 w-5 text-[#2454B8] transition group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </Link>
                );
              })}
            </div>
            <div className="mt-7 flex justify-end">
              <Link to="/explore" className="inline-flex items-center gap-2 rounded-full bg-[#142F70] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2454B8]">Explore all areas <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="bg-[#142F70] py-16 text-white md:py-24">
          <div className="container mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#B9D6C6]">The EduWarn approach</p>
                <h2 className="mt-3 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-.055em] md:text-6xl">Knowledge should<br />take you <span className="text-[#F4C95D]">somewhere.</span></h2>
                <p className="mt-5 max-w-sm text-base leading-7 text-white/75">Not just to the next exam. To better questions, stronger skills and more thoughtful choices.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="relative min-h-[218px] overflow-hidden rounded-[25px] bg-[#C8102E] p-6">
                  <span className="absolute -right-4 -top-9 font-heading text-[120px] font-black leading-none text-white/[.12]">1</span>
                  <BookOpen className="relative h-8 w-8" strokeWidth={1.8} />
                  <h3 className="relative mt-12 font-heading text-3xl font-extrabold">Learn.</h3>
                  <p className="relative mt-2 max-w-[170px] text-sm leading-5 text-white/85">Understand the why, not only the answer.</p>
                </div>
                <div className="relative min-h-[218px] overflow-hidden rounded-[25px] bg-[#148A45] p-6">
                  <span className="absolute -right-4 -top-9 font-heading text-[120px] font-black leading-none text-white/[.12]">2</span>
                  <Brain className="relative h-8 w-8" strokeWidth={1.8} />
                  <h3 className="relative mt-12 font-heading text-3xl font-extrabold">Grow.</h3>
                  <p className="relative mt-2 max-w-[170px] text-sm leading-5 text-white/85">Practise, create and stretch what you can do.</p>
                </div>
                <div className="relative min-h-[218px] overflow-hidden rounded-[25px] bg-[#F4C95D] p-6 text-[#142342]">
                  <span className="absolute -right-4 -top-9 font-heading text-[120px] font-black leading-none text-[#142342]/[.09]">3</span>
                  <Compass className="relative h-8 w-8" strokeWidth={1.8} />
                  <h3 className="relative mt-12 font-heading text-3xl font-extrabold">Decide.</h3>
                  <p className="relative mt-2 max-w-[170px] text-sm leading-5 text-[#142342]/75">Put knowledge to work in real life.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24">
          <div className="container mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#C8102E]">Worth your time</p>
                <h2 className="mt-3 font-heading text-4xl font-extrabold tracking-[-.055em] text-[#142342] md:text-5xl">Explore the library.</h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-[#68748A]">Clear explanations and useful resources. Pick up an idea and take it further.</p>
              </div>
              <Link to="/library" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#2454B8] hover:text-[#C8102E]">See everything <ArrowUpRight size={17} /></Link>
            </div>
            {isLoading ? (
              <div className="mt-9 grid gap-5 md:grid-cols-3">{[1, 2, 3].map(n => <div key={n} className="h-64 animate-pulse rounded-2xl bg-[#EEF0F4]" />)}</div>
            ) : featured.length > 0 ? (
              <div className="mt-9 grid gap-5 md:grid-cols-3">{featured.map(item => <LibraryItemCard key={item.type + item.id} item={item} />)}</div>
            ) : (
              <div className="relative mt-9 overflow-hidden rounded-[30px] bg-[#EEF2FB] p-8 md:p-12">
                <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border-[34px] border-[#2454B8]/[.08]" />
                <div className="relative max-w-xl">
                  <Microscope className="h-9 w-9 text-[#2454B8]" />
                  <h3 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-[#142342]">A good place to begin.</h3>
                  <p className="mt-3 text-sm leading-6 text-[#68748A]">Explore the library and see the learning resources currently available.</p>
                  <Link to="/library" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C8102E] px-6 text-sm font-bold text-white hover:bg-[#A80D26]">Browse the library <ArrowUpRight size={16} /></Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#F1F3F8] py-16 md:py-24">
          <div className="container mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div className="relative">
              <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#148A45]">From Nepal, with curiosity</p>
              <h2 className="mt-3 max-w-xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-.055em] text-[#142342] md:text-6xl">Made for learners.<br /><span className="text-[#2454B8]">Open to everyone.</span></h2>
              <p className="mt-5 max-w-lg text-base leading-7 text-[#5F6B80]">EduWarn began with a simple belief: where you come from should never decide how far your learning can go. We are building an open place for knowledge, understanding and growth.</p>
              <Link to="/about" className="mt-7 inline-flex items-center gap-2 rounded-full border-2 border-[#142F70] px-5 py-3 text-sm font-extrabold text-[#142F70] transition hover:bg-[#142F70] hover:text-white">Our story <ArrowUpRight size={16} /></Link>
            </div>
            <div className="relative min-h-[340px] overflow-hidden rounded-[30px] bg-[#DDE6F4] p-7 md:p-10">
              <div className="absolute -right-14 -top-16 h-64 w-64 rounded-full bg-[#C8102E]/10" />
              <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-[#148A45]/15" />
              <div className="relative grid h-full min-h-[280px] grid-cols-2 gap-3">
                <div className="flex flex-col justify-between rounded-[24px] bg-white p-5 shadow-sm"><Microscope className="h-8 w-8 text-[#2454B8]" /><div><p className="font-heading text-2xl font-extrabold text-[#142342]">Discover</p><p className="mt-1 text-xs text-[#68748A]">Ask a better question.</p></div></div>
                <div className="mt-8 flex flex-col justify-between rounded-[24px] bg-[#148A45] p-5 text-white"><Shapes className="h-8 w-8" /><div><p className="font-heading text-2xl font-extrabold">Connect</p><p className="mt-1 text-xs text-white/80">See how ideas fit.</p></div></div>
                <div className="flex flex-col justify-between rounded-[24px] bg-[#C8102E] p-5 text-white"><Sparkles className="h-8 w-8" /><div><p className="font-heading text-2xl font-extrabold">Create</p><p className="mt-1 text-xs text-white/80">Make something matter.</p></div></div>
                <div className="mt-8 flex flex-col justify-between rounded-[24px] bg-[#F4C95D] p-5 text-[#142342]"><Users className="h-8 w-8" /><div><p className="font-heading text-2xl font-extrabold">Share</p><p className="mt-1 text-xs text-[#142342]/70">Grow together.</p></div></div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#142342] py-14 text-white md:py-16">
          <div className="container mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#A9CDB7]">For educators, creators and institutions</p>
              <h2 className="mt-2 max-w-2xl font-heading text-2xl font-extrabold tracking-tight md:text-3xl">Bring your knowledge. Build something useful.</h2>
            </div>
            <Link to="/partnership" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#F4C95D] px-6 text-sm font-extrabold text-[#142342] transition hover:bg-white">Work with EduWarn <ArrowUpRight size={16} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;

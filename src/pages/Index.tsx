import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Atom, Calculator, Code2, Globe2, Languages, Microscope, Palette } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import YouTubeShowcase from '@/components/YouTubeShowcase';
import { fetchLibraryItems } from '@/lib/library';

const areas = [
  { name: 'Science', note: 'The natural world', icon: Atom, query: 'Science', accent: '#7375D8' },
  { name: 'Mathematics', note: 'Patterns and reasoning', icon: Calculator, query: 'Mathematics', accent: '#8DCBC0' },
  { name: 'Technology', note: 'Systems and invention', icon: Code2, query: 'Technology', accent: '#E8A36E' },
  { name: 'Society', note: 'People and places', icon: Globe2, query: 'Social Studies', accent: '#A4A7C9' },
  { name: 'Language', note: 'Words and expression', icon: Languages, query: 'English', accent: '#B5A17C' },
  { name: 'Creative practice', note: 'Ideas made tangible', icon: Palette, query: 'Creative', accent: '#8DCBC0' },
];

const Index: React.FC = () => {
  const { data: items = [], isLoading } = useQuery({ queryKey: ['public-library'], queryFn: fetchLibraryItems });
  const featured = items.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F5F4F0]">
      <SEO title="EduWarn | Learn. Grow. Decide." description="Understand ideas, build useful skills and put knowledge to work with EduWarn." path="/" />
      <Navbar />
      <main>
        <Hero />

        <section className="bg-[#F5F4F0] py-16 md:py-24">
          <div className="container mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-8 border-b border-[#DCD9D1] pb-8 md:grid-cols-[.8fr_1.2fr] md:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">Find a direction</p>
                <h2 className="mt-3 max-w-lg font-heading text-4xl font-extrabold leading-[1.02] tracking-[-.065em] text-[#171B2A] md:text-5xl">Start with what<br/>interests you.</h2>
              </div>
              <p className="max-w-md text-base leading-7 text-[#707785] md:justify-self-end">Explore a subject, follow a question, or move between ideas. Learning is not a set of disconnected boxes.</p>
            </div>

            <div className="mt-8 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
              {areas.map((area, index) => {
                const Icon = area.icon;
                return (
                  <Link key={area.name} to={'/library?search=' + encodeURIComponent(area.query)} className="group flex items-center gap-4 border-b border-[#DCD9D1] py-5 transition-colors hover:border-[#7375D8]">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_4px_14px_rgba(23,27,42,.05)] transition-transform duration-300 group-hover:-translate-y-1" style={{ color: area.accent }}>
                      <Icon size={22} strokeWidth={1.7}/>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-lg font-bold tracking-tight text-[#171B2A]">{area.name}</span>
                      <span className="mt-1 block text-sm text-[#7A7F89]">{area.note}</span>
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-[#A1A3AA]">0{index + 1}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#7375D8] opacity-0 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100"/>
                  </Link>
                );
              })}
            </div>
            <div className="mt-7">
              <Link to="/courses" className="inline-flex items-center gap-2 text-sm font-bold text-[#7375D8] hover:text-[#3F4BC2]">Explore learning paths <ArrowUpRight size={16}/></Link>
            </div>
          </div>
        </section>

        <section className="overflow-hidden bg-[#171B2A] py-16 text-white md:py-20">
          <div className="container mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#AEB3C2]">The EduWarn principle</p>
                <h2 className="mt-3 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-.06em] md:text-5xl">Knowledge is<br/>meant to be <span className="text-[#9BA3FF]">used.</span></h2>
              </div>
              <div className="grid gap-7 border-t border-white/15 pt-6 sm:grid-cols-3 lg:gap-8">
                <div><p className="font-heading text-2xl font-extrabold text-white">01 <span className="text-[#9BA3FF]">Learn</span></p><p className="mt-3 text-sm leading-6 text-[#B9BBC6]">Understand the idea, not just the answer.</p></div>
                <div><p className="font-heading text-2xl font-extrabold text-white">02 <span className="text-[#A8CFC2]">Grow</span></p><p className="mt-3 text-sm leading-6 text-[#B9BBC6]">Practise, build capability and keep asking.</p></div>
                <div><p className="font-heading text-2xl font-extrabold text-white">03 <span className="text-[#D8C49A]">Decide</span></p><p className="mt-3 text-sm leading-6 text-[#B9BBC6]">Apply knowledge to choices and real problems.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24">
          <div className="container mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">Selected resources</p>
                <h2 className="mt-3 font-heading text-4xl font-extrabold tracking-[-.06em] text-[#171B2A] md:text-5xl">A good place to begin.</h2>
              </div>
              <Link to="/library" className="inline-flex items-center gap-2 text-sm font-bold text-[#7375D8] hover:text-[#3F4BC2]">Open the library <ArrowUpRight size={16}/></Link>
            </div>
            {isLoading ? (
              <div className="mt-9 grid gap-5 md:grid-cols-3">{[1,2,3].map(n => <div key={n} className="h-64 animate-pulse rounded-xl bg-[#F0EFEA]"/>)}</div>
            ) : featured.length > 0 ? (
              <div className="mt-9 grid gap-5 md:grid-cols-3">{featured.map(item => <LibraryItemCard key={item.type + item.id} item={item}/>)}</div>
            ) : (
              <div className="mt-8 border-y border-[#E5E2DB] py-10">
                <div className="flex items-center gap-4 text-[#7375D8]"><Microscope size={28}/><p className="text-sm text-[#707785]">New learning resources are being prepared. Browse the library to see what is available.</p></div>
                <Link to="/library" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#7375D8]">Browse the library <ArrowUpRight size={16}/></Link>
              </div>
            )}
          </div>
        </section>

        <YouTubeShowcase />

        <section className="bg-[#E9E8F5] py-16 md:py-20">
          <div className="container mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">Make something meaningful</p>
              <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight tracking-[-.05em] text-[#171B2A] md:text-4xl">Good education is a shared effort.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#707785]">Educators, creators and institutions can help build learning resources that are accurate, useful and accessible.</p>
            </div>
            <Link to="/partnership" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7375D8] px-6 text-sm font-bold text-white transition hover:bg-[#4652CF]">Work with EduWarn <ArrowUpRight size={16}/></Link>
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  );
};

export default Index;

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems, searchLibrary, resourceLabels, type ResourceKind } from '@/lib/library';
import { useQuery } from '@tanstack/react-query';
import { Search, BookOpen, SlidersHorizontal, FileQuestion, Calculator, FlaskConical, ClipboardList, FileText } from 'lucide-react';

const icons: Record<string,React.ElementType> = { model_question_set:FileQuestion, solution:ClipboardList, formula_sheet:Calculator, research_paper:FlaskConical, exam_kit:BookOpen, notes:FileText, worksheet:ClipboardList, reference:FileText };
const Library: React.FC = () => {
  const [params] = useSearchParams();
  const [query,setQuery] = useState(params.get('search') ?? '');
  const [kind,setKind] = useState<'all'|ResourceKind>('all');
  const [subject,setSubject] = useState('all');
  useEffect(()=>setQuery(params.get('search') ?? ''),[params]);
  const {data:items=[],isLoading,isError,refetch}=useQuery({queryKey:['public-library'],queryFn:fetchLibraryItems});
  const searched=useMemo(()=>searchLibrary(items,query),[items,query]);
  const filtered=searched.filter(item=>(kind==='all'||item.resourceType===kind)&&(subject==='all'||item.subject===subject));
  const subjects=Array.from(new Set(items.map(item=>item.subject).filter(Boolean))).sort();
  const kinds=Object.keys(resourceLabels) as ResourceKind[];
  return <div className="flex min-h-screen flex-col bg-[#F5F4F0]">
    <SEO title="Free Study Resources, Model Questions & Exam Kits | EduWarn Nepal" description="Find curated study resources from EduWarn Nepal: SEE model question sets, solved papers, formula sheets, exam kits, worksheets, research papers and notes." path="/library" keywords="SEE model questions Nepal, solved question papers, formula sheets, exam preparation, study notes, research papers, EduWarn resources" jsonLd={{"@context":"https://schema.org","@type":"CollectionPage","name":"EduWarn Nepal Study Resources","description":"Curated model question sets, solved papers, formula sheets, research papers and exam kits.","url":"https://www.eduwarnnepal.com/library","inLanguage":["en","ne"]}}/>
    <Navbar/>
    <main className="flex-1">
      <section className="relative overflow-hidden bg-[#171B2A] text-white">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[1px] border-white/10"/><div className="absolute -right-4 -top-8 h-52 w-52 rounded-full border border-[#8DCBC0]/30"/>
        <div className="container relative mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
          <p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#8DCBC0]">The resource room · EduWarn Nepal</p>
          <div className="mt-4 grid gap-8 md:grid-cols-[1.2fr_.8fr] md:items-end">
            <div><h1 className="max-w-3xl font-heading text-5xl font-extrabold leading-[.98] tracking-[-.07em] md:text-7xl">The material<br/>to move forward.</h1><p className="mt-5 max-w-xl text-base leading-7 text-white/65">Practical documents for study, revision, research and exam preparation. Find the right material, then get straight to using it.</p></div>
            <div className="border-l border-white/15 pl-6 md:justify-self-end"><p className="font-heading text-4xl font-bold tabular-nums">{items.length.toString().padStart(2,'0')}</p><p className="mt-1 text-xs uppercase tracking-[.15em] text-white/55">Published resources</p><p className="mt-4 max-w-xs text-sm leading-6 text-white/65">Courses teach in sequence. This room gives you the tools and documents to study independently.</p></div>
          </div>
        </div>
      </section>
      <section className="container mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-14">
        <div className="grid gap-7 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit rounded-2xl border border-[#E2DED5] bg-white p-5 lg:sticky lg:top-24">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#7375D8]">Browse by type</p>
            <div className="mt-3 space-y-1">
              <button onClick={()=>setKind('all')} className={'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm '+(kind==='all'?'bg-[#171B2A] font-semibold text-white':'text-[#626977] hover:bg-[#F5F4F0]')}><span>All resources</span><span>{items.length}</span></button>
              {kinds.map(key=>{const Icon=icons[key]||FileText;const count=items.filter(item=>item.resourceType===key).length;return <button key={key} onClick={()=>setKind(key)} className={'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm '+(kind===key?'bg-[#EAE9F7] font-semibold text-[#5658BC]':'text-[#626977] hover:bg-[#F5F4F0]')}><Icon className="h-4 w-4 shrink-0"/><span className="min-w-0 flex-1">{resourceLabels[key]}</span><span className="text-xs tabular-nums text-[#969AA3]">{count}</span></button>})}
            </div>
            {subjects.length>0&&<div className="mt-6 border-t border-[#EAE7E0] pt-5"><label htmlFor="resource-subject" className="text-[10px] font-bold uppercase tracking-[.18em] text-[#7375D8]">Subject</label><select id="resource-subject" value={subject} onChange={e=>setSubject(e.target.value)} className="mt-3 h-11 w-full rounded-lg border border-[#E2DED5] bg-white px-3 text-sm text-[#171B2A]"><option value="all">All subjects</option>{subjects.map(s=><option key={s} value={s}>{s}</option>)}</select></div>}
          </aside>
          <div className="min-w-0">
            <div className="mb-6 flex flex-col gap-4 border-b border-[#E2DED5] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div><p className="text-xs text-[#858A94]">{isLoading?'Loading collection':filtered.length+' matching resources'}</p><h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#171B2A]">{kind==='all'?'Explore the collection':resourceLabels[kind]}</h2></div>
              <label className="flex h-12 w-full items-center gap-3 rounded-xl border border-[#E2DED5] bg-white px-4 sm:max-w-sm"><Search className="h-4 w-4 shrink-0 text-[#858A94]"/><span className="sr-only">Search resources</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search title, topic or grade…" className="w-full bg-transparent text-sm outline-none placeholder:text-[#9A9EA6]"/></label>
            </div>
            {isLoading?<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3,4,5,6].map(n=><div key={n} className="h-72 animate-pulse rounded-2xl bg-white"/>)}</div>
            :isError?<div className="rounded-2xl border border-[#E2DED5] bg-white p-10 text-center"><h3 className="font-semibold text-[#171B2A]">The resource collection could not be loaded.</h3><p className="mt-2 text-sm text-[#777D8A]">Please try again.</p><button onClick={()=>void refetch()} className="mt-4 text-sm font-semibold text-[#5658BC] underline">Reload resources</button></div>
            :filtered.length?<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(item=><LibraryItemCard key={item.id} item={item}/>)}</div>
            :<div className="rounded-2xl border border-dashed border-[#D8D4CA] bg-white px-6 py-16 text-center"><BookOpen className="mx-auto h-9 w-9 text-[#7375D8]"/><h3 className="mt-4 text-lg font-bold text-[#171B2A]">Nothing published here yet</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777D8A]">Try another category or search term. EduWarn will add reviewed resources as they are ready.</p><button onClick={()=>{setQuery('');setKind('all');setSubject('all');}} className="mt-5 text-sm font-semibold text-[#5658BC] underline">Clear filters</button></div>}
          </div>
        </div>
      </section>
    </main>
    <Footer/>
  </div>;
};
export default Library;

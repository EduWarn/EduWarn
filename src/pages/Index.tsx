import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import LibraryItemCard from '@/components/LibraryItemCard';
import { fetchLibraryItems } from '@/lib/library';
import { ArrowUpRight, Atom, BookOpen, Brain, Calculator, Compass, FlaskConical, Globe2, Lightbulb, Microscope, Palette, Shapes, Sparkles, Users } from 'lucide-react';

const subjectArt=[
 {name:'Science',sub:'Explore how the world works',icon:Atom,style:'bg-[#EAF1FF] text-[#3155A4]',query:'Science'},
 {name:'Mathematics',sub:'Find patterns. Solve problems.',icon:Calculator,style:'bg-[#FCE9E8] text-[#B84150]',query:'Mathematics'},
 {name:'Technology',sub:'Understand what we create',icon:Lightbulb,style:'bg-[#E8F3EC] text-[#347858]',query:'Technology'},
 {name:'People & society',sub:'Understand people and places',icon:Globe2,style:'bg-[#F8EEDB] text-[#9A6C27]',query:'Social Studies'},
 {name:'Ideas & language',sub:'Read, write and communicate',icon:BookOpen,style:'bg-[#F0EAF8] text-[#70519A]',query:'English'},
 {name:'Creative thinking',sub:'Imagine. Make. Experiment.',icon:Palette,style:'bg-[#E7F1F2] text-[#397B83]',query:'Creative'},
];

const Index:React.FC=()=>{
 const {data:items=[],isLoading}=useQuery({queryKey:['public-library'],queryFn:fetchLibraryItems});
 const subjects=useMemo(()=>{
  const counts=new Map<string,number>();
  items.forEach(item=>counts.set(item.subject,(counts.get(item.subject)??0)+1));
  return [...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6);
 },[items]);
 const featured=items.slice(0,3);

 return <div className="min-h-screen bg-background">
  <SEO title="EduWarn | Learn. Grow. Decide." description="A learning and knowledge initiative from Nepal. Explore ideas, understand concepts and use knowledge to shape what comes next." path="/"/>
  <Navbar/>
  <main>
   <Hero/>

   <section className="relative overflow-hidden bg-[#F7F5EF] py-16 md:py-24">
    <div className="container mx-auto max-w-7xl px-5 sm:px-8">
     <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div><p className="eyebrow">A world of things to understand</p><h2 className="mt-3 max-w-2xl font-heading text-3xl font-extrabold leading-tight tracking-[-.045em] text-[#17233E] md:text-5xl">Curiosity doesn't fit<br className="hidden sm:block"/> into one subject.</h2></div>
      <p className="max-w-sm text-sm leading-6 text-[#647087]">Move between ideas, follow questions and discover how knowledge connects.</p>
     </div>
     <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {subjectArt.map(({name,sub,icon:Icon,style,query},i)=>{
       const count=subjects.find(([s])=>s.toLowerCase().includes(query.toLowerCase()));
       return <Link key={name} to={'/search?q='+encodeURIComponent(query)} className="group relative flex min-h-[158px] items-center gap-5 overflow-hidden rounded-[22px] border border-[#E5E2D9] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#AAB7D7] hover:shadow-[0_18px_35px_rgba(20,37,72,.08)]">
        <div className={'flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-[20px] '+style}><Icon size={31} strokeWidth={1.7}/></div>
        <div className="min-w-0"><h3 className="font-heading text-lg font-extrabold tracking-tight text-[#17233E]">{name}</h3><p className="mt-1 text-sm leading-5 text-[#68748A]">{sub}</p>{count&&<p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#4C8A70]">{count[1]} published resources</p>}</div>
        <ArrowUpRight className="absolute right-5 top-5 h-4 w-4 text-[#9BA5B6] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#E14D62]"/>
       </Link>;
      })}
     </div>
     {subjects.length>0&&<div className="mt-7 flex justify-end"><Link to="/explore" className="inline-flex items-center gap-2 text-sm font-bold text-[#294A82] hover:text-[#E14D62]">Explore all subjects <ArrowUpRight size={16}/></Link></div>}
    </div>
   </section>

   <section className="bg-white py-16 md:py-24">
    <div className="container mx-auto max-w-7xl px-5 sm:px-8">
     <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="eyebrow">The library</p><h2 className="mt-3 font-heading text-3xl font-extrabold tracking-[-.045em] text-[#17233E] md:text-5xl">Good questions deserve<br className="hidden sm:block"/> good explanations.</h2></div>
      <Link to="/library" className="inline-flex items-center gap-2 text-sm font-bold text-[#294A82] hover:text-[#E14D62]">Enter the library <ArrowUpRight size={16}/></Link>
     </div>
     {isLoading?<div className="mt-10 grid gap-5 md:grid-cols-3">{[1,2,3].map(n=><div key={n} className="h-64 animate-pulse rounded-2xl bg-[#F0F1F4]"/>)}</div>
      :featured.length>0?<div className="mt-10 grid gap-5 md:grid-cols-3">{featured.map(item=><LibraryItemCard key={item.type+item.id} item={item}/>)}</div>
      :<div className="mt-10 grid gap-6 rounded-[28px] bg-[#101E3C] p-7 text-white md:grid-cols-[1fr_auto] md:items-center md:p-10">
       <div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#A8B7DA]">Start exploring</p><h3 className="mt-3 max-w-xl font-heading text-2xl font-extrabold tracking-tight md:text-3xl">Every big idea begins with a question.</h3><p className="mt-3 max-w-lg text-sm leading-6 text-white/65">Browse the library and discover the resources currently available.</p></div>
       <Link to="/library" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#E14D62] px-6 text-sm font-bold text-white hover:bg-[#F05C70]">Browse resources <ArrowUpRight size={16}/></Link>
      </div>}
    </div>
   </section>

   <section className="overflow-hidden bg-[#101E3C] py-16 text-white md:py-24">
    <div className="container mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr]">
     <div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#A9B9DC]">The EduWarn idea</p><h2 className="mt-4 font-heading text-4xl font-extrabold leading-[1.04] tracking-[-.05em] md:text-6xl">Learning is not<br/>the finish line.</h2><p className="mt-5 max-w-md text-base leading-7 text-[#C3CDE0]">What matters is what you understand, what you become able to do, and the choices you can make with it.</p></div>
     <div className="grid gap-3 sm:grid-cols-3">
      <div className="relative min-h-[230px] overflow-hidden rounded-[24px] bg-[#E14D62] p-6 text-white"><span className="font-heading text-6xl font-extrabold opacity-25">01</span><BookOpen className="mt-5 h-8 w-8"/><h3 className="mt-4 font-heading text-2xl font-extrabold">Learn</h3><p className="mt-2 text-sm leading-5 text-white/85">Meet ideas. Ask why. Build understanding.</p></div>
      <div className="relative min-h-[230px] overflow-hidden rounded-[24px] bg-[#3E8969] p-6 text-white"><span className="font-heading text-6xl font-extrabold opacity-25">02</span><Brain className="mt-5 h-8 w-8"/><h3 className="mt-4 font-heading text-2xl font-extrabold">Grow</h3><p className="mt-2 text-sm leading-5 text-white/85">Practise, create and develop your abilities.</p></div>
      <div className="relative min-h-[230px] overflow-hidden rounded-[24px] bg-[#D7A94F] p-6 text-[#17233E]"><span className="font-heading text-6xl font-extrabold opacity-25">03</span><Compass className="mt-5 h-8 w-8"/><h3 className="mt-4 font-heading text-2xl font-extrabold">Decide</h3><p className="mt-2 text-sm leading-5 text-[#17233E]/80">Use what you know to choose your next step.</p></div>
     </div>
    </div>
   </section>

   <section className="bg-[#F7F5EF] py-16 md:py-24">
    <div className="container mx-auto max-w-7xl px-5 sm:px-8">
     <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <div><p className="eyebrow">More than a classroom</p><h2 className="mt-3 max-w-xl font-heading text-3xl font-extrabold leading-tight tracking-[-.045em] text-[#17233E] md:text-5xl">Knowledge belongs<br/>to everyone.</h2><p className="mt-5 max-w-lg text-base leading-7 text-[#667187]">From school science to the questions shaping our world, EduWarn is being built for learners, educators and lifelong explorers.</p><Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#294A82] hover:text-[#E14D62]">Get to know EduWarn <ArrowUpRight size={16}/></Link></div>
      <div className="relative min-h-[320px] overflow-hidden rounded-[30px] bg-[#DDE6F4] p-7 md:p-10">
       <div className="absolute -right-12 -top-14 h-64 w-64 rounded-full border-[38px] border-white/60"/>
       <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-[#4A9877]/20 blur-2xl"/>
       <div className="relative grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/90 p-5 shadow-sm"><Microscope className="h-7 w-7 text-[#3155A4]"/><p className="mt-8 font-heading text-lg font-extrabold text-[#17233E]">Discover</p><p className="mt-1 text-xs text-[#667187]">Explore how things work.</p></div>
        <div className="mt-8 rounded-2xl bg-[#172B50] p-5 text-white shadow-sm"><Shapes className="h-7 w-7 text-[#E9B85D]"/><p className="mt-8 font-heading text-lg font-extrabold">Connect</p><p className="mt-1 text-xs text-white/65">See the bigger picture.</p></div>
        <div className="rounded-2xl bg-[#E14D62] p-5 text-white shadow-sm"><Sparkles className="h-7 w-7"/><p className="mt-8 font-heading text-lg font-extrabold">Create</p><p className="mt-1 text-xs text-white/80">Turn ideas into something real.</p></div>
        <div className="mt-8 rounded-2xl bg-white/90 p-5 shadow-sm"><Users className="h-7 w-7 text-[#3E8969]"/><p className="mt-8 font-heading text-lg font-extrabold text-[#17233E]">Share</p><p className="mt-1 text-xs text-[#667187]">Learn better, together.</p></div>
       </div>
      </div>
     </div>
    </div>
   </section>

   <section className="bg-[#E9E5DA] py-14 md:py-18">
    <div className="container mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
     <div><p className="eyebrow">For educators, creators and institutions</p><h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#17233E] md:text-3xl">Help shape what learning can become.</h2></div>
     <Link to="/partnership" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#172B50] px-6 text-sm font-bold text-white transition hover:bg-[#263E6A]">Work with EduWarn <ArrowUpRight size={16}/></Link>
    </div>
   </section>
  </main>
  <Footer/>
 </div>;
};
export default Index;

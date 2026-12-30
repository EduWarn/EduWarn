import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownRight, ArrowUpRight, BookOpen, Brain, Compass,
  GraduationCap, Lightbulb, Microscope, Target,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { supabase } from '@/integrations/supabase/client';
import { useSectionContent } from '@/hooks/useSectionContent';

type Founder = {
  id: string;
  name: string;
  role: string;
  image_url: string | null;
  education: string | null;
  about: string | null;
};

const principles = [
  { number: '01', title: 'Understand the idea.', description: 'Start with what a concept means and why it works before memorising a definition or procedure.' },
  { number: '02', title: 'Connect it to life.', description: 'Use examples, experiments and familiar situations to make abstract information easier to recognise.' },
  { number: '03', title: 'Use what you know.', description: 'Practise until knowledge becomes the ability to solve, explain and apply—not simply repeat.' },
  { number: '04', title: 'Ask better questions.', description: 'Good education builds curiosity and independent thought. It makes the next question possible.' },
];

const commitments = [
  { number: 'A', title: 'Clarity without distortion', description: 'We make difficult ideas easier to follow without making them less accurate.' },
  { number: 'B', title: 'Access without a price barrier', description: 'Reliable, high-quality learning should be accessible regardless of a learner’s financial circumstances.' },
  { number: 'C', title: 'Accuracy and responsibility', description: 'Educational content should be checked, corrected when needed and grounded in trustworthy sources.' },
  { number: 'D', title: 'Learning beyond examinations', description: 'Exams matter, but knowledge should remain useful in work, decisions and everyday life.' },
];

const About: React.FC = () => {
  const { data: founders = [], isLoading: foundersLoading, isError: foundersError } = useQuery({
    queryKey: ['public-founders'],
    queryFn: async (): Promise<Founder[]> => {
      const { data, error } = await supabase
        .from('team_members')
        .select('id, name, role, image_url, education, about')
        .eq('published', true)
        .eq('role', 'Founder')
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Founder[];
    },
  });

  const { data: storyContent } = useSectionContent('about_story_content');
  const story = storyContent?.content as { paragraphs?: string[] } | undefined;
  const storyParagraphs = story?.paragraphs?.filter(Boolean) ?? [];

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#171B2A]">
      <SEO
        title="About EduWarn | Education, understanding and lifelong learning"
        description="Discover EduWarn Nepal’s mission to make high-quality learning accessible, understandable and useful beyond examinations."
        path="/about"
        keywords="EduWarn Nepal mission, accessible education Nepal, lifelong learning, concept-first teaching, educational access"
        jsonLd={{"@context":"https://schema.org","@type":"AboutPage","name":"About EduWarn Nepal","description":"EduWarn Nepal works to make knowledge easier to reach, understand and apply.","url":"https://www.eduwarnnepal.com/about","about":{"@type":"EducationalOrganization","name":"EduWarn Nepal","url":"https://www.eduwarnnepal.com"}}}
      />
      <Navbar />
      <main>
        <section className="relative isolate overflow-hidden border-b border-[#E4E1D9]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-44 h-[34rem] w-[34rem] rounded-full border border-[#7375D8]/15" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 left-[34%] h-[28rem] w-[28rem] rounded-full border-[3rem] border-[#8DCBC0]/10" />
          <div className="container relative mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 md:pb-24 md:pt-14">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD9D1] pb-4">
              <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#7375D8]">About EduWarn Nepal</p>
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#767B86]">Learn / Grow / Decide</p>
            </div>
            <div className="grid items-center gap-10 pt-10 md:grid-cols-[1.08fr_.92fr] md:gap-14 md:pt-16">
              <div className="relative z-10">
                <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#626A79]"><span className="h-2 w-2 rounded-full bg-[#8DCBC0]" /> An education initiative from Nepal</p>
                <h1 className="max-w-4xl font-heading text-[clamp(3.1rem,7.6vw,6.4rem)] font-extrabold leading-[.91] tracking-[-.075em] text-[#171B2A]">
                  Education should change how you <span className="relative inline-block text-[#7375D8]">see<span className="absolute -bottom-1 left-0 h-[5px] w-full rounded-full bg-[#8DCBC0]" /></span> the world.
                </h1>
                <p className="mt-7 max-w-xl text-base leading-7 text-[#656C79] md:text-lg md:leading-8">EduWarn makes knowledge easier to reach, easier to understand and more useful in the choices people make.</p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/courses" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#171B2A] px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#30364A]">Explore learning <ArrowUpRight className="h-4 w-4" /></Link>
                  <a href="#our-approach" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D5D2C9] px-5 text-sm font-semibold text-[#3F4655] transition hover:bg-white">How we think <ArrowDownRight className="h-4 w-4" /></a>
                </div>
              </div>
              <div className="relative mx-auto w-full max-w-[520px] md:justify-self-end">
                <div className="relative aspect-[1.02/1] overflow-hidden rounded-[2rem] bg-[#20263A] p-5 text-white shadow-[0_30px_90px_rgba(23,27,42,.16)] sm:p-7">
                  <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[36px] border-[#8DCBC0]/20" />
                  <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-[#7375D8]/20 blur-2xl" />
                  <div className="absolute right-[15%] top-[22%] h-4 w-4 rounded-full bg-[#E8A36E]" />
                  <div className="absolute left-[17%] top-[17%] h-2.5 w-2.5 rounded-full bg-[#8DCBC0]" />
                  <div className="relative z-10 flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[.2em] text-white/65">The EduWarn idea</span>
                      <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-semibold text-white/75">01 — 04</span>
                    </div>
                    <div className="relative mx-auto flex w-full max-w-[340px] flex-1 items-center justify-center">
                      <div className="absolute h-[78%] w-[78%] rounded-full border border-white/10" />
                      <div className="absolute h-[58%] w-[58%] rounded-full border border-dashed border-[#8DCBC0]/40" />
                      <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-[2rem] border border-white/15 bg-white/[.07] shadow-[0_25px_70px_rgba(0,0,0,.25)] backdrop-blur sm:h-48 sm:w-48">
                        <span className="font-heading text-6xl font-extrabold tracking-[-.1em] sm:text-7xl">EW<span className="text-[#E8A36E]">.</span></span>
                        <span className="mt-2 text-[9px] font-bold uppercase tracking-[.22em] text-white/65">Think beyond answers</span>
                      </div>
                      <div className="absolute left-[4%] top-[23%] flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8DCBC0] text-[#17252D] shadow-lg"><Brain className="h-6 w-6" /></div>
                      <div className="absolute bottom-[15%] right-[4%] flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8A36E] text-[#35261D] shadow-lg"><Lightbulb className="h-6 w-6" /></div>
                      <div className="absolute right-[7%] top-[14%] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#7375D8] text-white"><Compass className="h-5 w-5" /></div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 border-t border-white/15 pt-4">
                      <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#8DCBC0]">01</p><p className="mt-1 text-xs font-semibold">Understand</p></div>
                      <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#E8A36E]">02</p><p className="mt-1 text-xs font-semibold">Apply</p></div>
                      <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#B9B8F3]">03</p><p className="mt-1 text-xs font-semibold">Grow</p></div>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-right text-[10px] font-medium uppercase tracking-[.16em] text-[#858994]">Curiosity is where understanding begins.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#171B2A] text-white">
          <div className="container mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[.65fr_1.35fr] md:gap-16 md:py-24">
            <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#8DCBC0]">01 / Why we exist</p><p className="mt-6 font-heading text-7xl font-extrabold leading-none tracking-[-.08em] text-white/15 md:text-9xl">WHY</p></div>
            <div className="max-w-4xl">
              <h2 className="font-heading text-3xl font-bold leading-[1.08] tracking-[-.05em] text-white md:text-5xl">A learner should not have to choose between passing an exam and genuinely understanding a subject.</h2>
              <div className="mt-8 grid gap-7 border-t border-white/15 pt-7 sm:grid-cols-2">
                <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8DCBC0]">Our mission</p><p className="mt-3 text-sm leading-7 text-white/80">Make reliable, high-quality learning accessible and understandable, then help people turn what they learn into knowledge, skills and informed decisions.</p></div>
                <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#E8A36E]">Our vision</p><p className="mt-3 text-sm leading-7 text-white/80">A world where a person’s income, location, language or previous academic performance does not decide their opportunity to learn and grow.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="container mx-auto grid max-w-7xl gap-9 px-5 py-16 sm:px-8 md:grid-cols-[.7fr_1.3fr] md:gap-16 md:py-24">
            <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">02 / Our story</p><h2 className="mt-4 max-w-sm font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] text-[#171B2A] md:text-5xl">{storyContent?.title || 'The problem is not a lack of information. It is the lack of understanding.'}</h2><div className="mt-7 h-1 w-20 rounded-full bg-[#8DCBC0]" /></div>
            <div className="max-w-3xl space-y-5 text-[15px] leading-8 text-[#626977]">
              {storyParagraphs.length ? storyParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>) : <>
                <p>Information is everywhere. Good explanations are harder to find. A learner may have a textbook, a video, a classroom and a search engine, yet still struggle to connect the ideas and understand why something works.</p>
                <p>Too much learning is reduced to memorising answers, copying procedures and preparing for the next examination. Those things may help in the short term, but they do not automatically create deep understanding or the ability to use knowledge independently.</p>
                <p>EduWarn is being built to make that experience better. We bring together structured learning, clear explanations, practical examples and reviewed resources to help learners understand what they study.</p>
                <p>We are starting from Nepal, where access to quality learning can vary greatly, but our purpose is not limited to one classroom, one examination or one age group. Education should remain useful throughout life.</p>
              </>}
            </div>
          </div>
        </section>

        <section id="our-approach" className="border-y border-[#E2DFD7] bg-[#EDECF5]">
          <div className="container mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">03 / How we approach learning</p><h2 className="mt-4 font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] text-[#171B2A] md:text-6xl">Not just what to learn.<br/><span className="text-[#7375D8]">How to understand it.</span></h2></div>
              <p className="max-w-sm text-sm leading-7 text-[#626977]">A good learning experience is designed in sequence. Each stage gives the next one a stronger foundation.</p>
            </div>
            <div className="mt-12 grid gap-0 border-y border-[#D0CDDC] md:grid-cols-4">
              {principles.map((principle, index) => <article key={principle.number} className="relative border-b border-[#D0CDDC] py-7 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
                <p className="font-heading text-4xl font-extrabold tracking-[-.07em] text-[#A6A3BC]">{principle.number}</p><h3 className="mt-5 max-w-[220px] text-xl font-bold leading-tight text-[#171B2A]">{principle.title}</h3><p className="mt-3 text-sm leading-6 text-[#626977]">{principle.description}</p>
                {index < principles.length - 1 && <span className="absolute -right-2 top-8 z-10 hidden h-4 w-4 rounded-full border-4 border-[#EDECF5] bg-[#7375D8] md:block" />}
              </article>)}
            </div>
          </div>
        </section>

        <section className="bg-[#F5F4F0]">
          <div className="container mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <div className="grid gap-8 md:grid-cols-[.7fr_1.3fr] md:gap-16">
              <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">04 / What guides us</p><h2 className="mt-4 font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] text-[#171B2A] md:text-5xl">The standards we hold ourselves to.</h2></div>
              <div className="grid gap-x-8 sm:grid-cols-2">
                {commitments.map((item, index) => <article key={item.number} className="border-t border-[#DCD9D1] py-6">
                  <div className="flex items-center justify-between"><span className="font-heading text-2xl font-extrabold text-[#7375D8]">{item.number}</span>{index === 0 ? <BookOpen className="h-5 w-5 text-[#397C70]" /> : index === 1 ? <Target className="h-5 w-5 text-[#397C70]" /> : index === 2 ? <Microscope className="h-5 w-5 text-[#397C70]" /> : <GraduationCap className="h-5 w-5 text-[#397C70]" />}</div>
                  <h3 className="mt-5 text-lg font-bold text-[#171B2A]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#626977]">{item.description}</p>
                </article>)}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="container mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
            <div className="grid gap-8 border-b border-[#E4E1D9] pb-8 md:grid-cols-[1fr_auto] md:items-end">
              <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">05 / Founding team</p><h2 className="mt-4 font-heading text-4xl font-extrabold tracking-[-.065em] text-[#171B2A] md:text-5xl">The people building the vision.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-[#626977]">EduWarn’s founding leadership is presented separately from its teaching faculty and instructor community.</p></div>
              <Link to="/instructors" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D5D2C9] px-5 text-sm font-semibold text-[#30364A] transition hover:border-[#7375D8] hover:bg-[#F5F4F0]">Meet our instructors <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
            {foundersLoading ? <div className="mt-8 h-44 animate-pulse rounded-2xl bg-[#F0EFEA]" /> : foundersError ? <p className="mt-8 rounded-xl border border-[#E4E1D9] p-6 text-sm text-[#626977]">Founder information is temporarily unavailable.</p> : founders.length ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {founders.map(founder => <article key={founder.id} className="group flex min-w-0 gap-5 border border-[#E4E1D9] bg-[#F8F7F3] p-5 transition-colors hover:border-[#7375D8] sm:p-7">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#EAE9F7] sm:h-28 sm:w-28">
                    {founder.image_url ? <img src={founder.image_url} alt={founder.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <span className="flex h-full w-full items-center justify-center font-heading text-3xl font-extrabold text-[#7375D8]">{founder.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span>}
                  </div>
                  <div className="min-w-0 pt-1"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#7375D8]">EduWarn Nepal</p><h3 title={founder.name} className="mt-2 break-words text-xl font-bold text-[#171B2A]">{founder.name}</h3><p className="mt-1 text-xs font-semibold uppercase tracking-[.12em] text-[#626A79]">{founder.role}</p>{founder.education && <p title={founder.education} className="mt-2 text-xs leading-5 text-[#747A86]">{founder.education}</p>}{founder.about && <p className="mt-3 text-sm leading-6 text-[#626977]">{founder.about}</p>}</div>
                </article>)}
              </div>
            ) : <p className="mt-8 rounded-xl border border-dashed border-[#DCD9D1] p-6 text-sm text-[#626977]">Founder profiles will be published here when the founding team details are ready.</p>}
          </div>
        </section>

        <section className="overflow-hidden bg-[#171B2A] text-white">
          <div className="container relative mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
            <div aria-hidden="true" className="absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border-[50px] border-[#7375D8]/15" />
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div className="max-w-3xl"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#8DCBC0]">06 / Build with us</p><h2 className="mt-4 font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] text-white md:text-6xl">Better education is work worth sharing.</h2><p className="mt-5 max-w-2xl text-sm leading-7 text-white/80">We work with educators and organisations to improve learning materials, widen access and strengthen education.</p></div>
              <Link to="/partnership" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10">Discuss a partnership <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-[10px] font-bold uppercase tracking-[.18em] text-white/50"><span>EduWarn Nepal</span><span>Learn · Grow · Decide</span><span>Understanding changes everything.</span></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;

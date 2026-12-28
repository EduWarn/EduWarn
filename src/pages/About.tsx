import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownRight, ArrowUpRight, BookOpen, Brain, Check, Compass,
  GraduationCap, Lightbulb, MessageCircle, Microscope, Target,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { supabase } from '@/integrations/supabase/client';
import { useSectionContent } from '@/hooks/useSectionContent';

type PublicTeamMember = {
  id: string;
  name: string;
  role: string;
  image_url: string | null;
  education: string | null;
  about: string | null;
};

const principles = [
  {
    number: '01',
    title: 'Understand the idea.',
    description: 'We start with the reason behind a concept. A learner should know what an idea means and why it works before being asked to memorise it.',
  },
  {
    number: '02',
    title: 'Connect it to life.',
    description: 'Examples, experiments, illustrations and familiar situations help turn abstract information into something a learner can recognise.',
  },
  {
    number: '03',
    title: 'Use what you know.',
    description: 'Practice matters when it builds the ability to solve a problem, explain a decision or apply knowledge in a new situation.',
  },
  {
    number: '04',
    title: 'Keep asking better questions.',
    description: 'Education should create curiosity and independent thought. It should make the next question possible, not close the conversation.',
  },
];

const commitments = [
  {
    number: 'A',
    title: 'Clarity over complexity',
    description: 'Technical accuracy should never be an excuse for an explanation that learners cannot follow. We make difficult ideas clearer without making them less correct.',
  },
  {
    number: 'B',
    title: 'Access without a price barrier',
    description: 'Our direction is to make reliable, high-quality learning resources freely accessible, so a learner’s financial circumstances do not decide how far they can go.',
  },
  {
    number: 'C',
    title: 'Accuracy and responsibility',
    description: 'Content should be checked, corrected when needed and aligned with trustworthy sources. Being useful also means being honest about what we do not know.',
  },
  {
    number: 'D',
    title: 'Learning beyond examinations',
    description: 'Examinations are part of education, not its final purpose. We want learners to build knowledge, practical capability and confidence that remain useful after school.',
  },
];

const About: React.FC = () => {
  const { data: teamMembers = [], isLoading: teamLoading, isError: teamError } = useQuery({
    queryKey: ['public-team-members'],
    queryFn: async (): Promise<PublicTeamMember[]> => {
      const { data, error } = await supabase
        .from('team_members')
        .select('id, name, role, image_url, education, about')
        .eq('published', true)
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data ?? []) as PublicTeamMember[];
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
      />
      <Navbar />
      <main>
        <section className="relative overflow-hidden border-b border-[#E4E1D9]">
          <div className="container relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 md:pb-20 md:pt-16">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD9D1] pb-4">
              <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#7375D8]">About EduWarn Nepal</p>
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#767B86]">Learn <span className="px-1.5 text-[#7375D8]">/</span> Grow <span className="px-1.5 text-[#7375D8]">/</span> Decide</p>
            </div>
            <div className="grid items-center gap-12 pt-10 md:grid-cols-[1.15fr_.85fr] md:gap-10 md:pt-14">
              <div className="relative z-10">
                <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#626A79]"><span className="h-2 w-2 rounded-full bg-[#8DCBC0]" /> An education initiative from Nepal</p>
                <h1 className="max-w-4xl font-heading text-[clamp(3.2rem,8vw,6.6rem)] font-extrabold leading-[.91] tracking-[-.075em] text-[#171B2A]">
                  Education should change how you <span className="relative inline-block text-[#7375D8]">see<span className="absolute -bottom-1 left-0 h-[5px] w-full rounded-full bg-[#8DCBC0]" /></span> the world.
                </h1>
                <p className="mt-7 max-w-xl text-base leading-7 text-[#656C79] md:text-lg md:leading-8">
                  EduWarn exists to make knowledge easier to reach, easier to understand and more useful in the choices people make.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/courses" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#171B2A] px-6 text-sm font-semibold text-white transition hover:bg-[#30364A]">Explore learning <ArrowUpRight className="h-4 w-4" /></Link>
                  <a href="#our-approach" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D5D2C9] px-5 text-sm font-semibold text-[#3F4655] transition hover:bg-white">How we think <ArrowDownRight className="h-4 w-4" /></a>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[520px] md:justify-self-end">
                <div className="relative aspect-[1.02/1] overflow-hidden rounded-[2rem] bg-[#20263A] p-5 text-white sm:p-7">
                  <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[36px] border-[#8DCBC0]/20" />
                  <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-[#7375D8]/20 blur-2xl" />
                  <div className="absolute right-[15%] top-[22%] h-4 w-4 rounded-full bg-[#E8A36E]" />
                  <div className="absolute left-[17%] top-[17%] h-2.5 w-2.5 rounded-full bg-[#8DCBC0]" />
                  <div className="relative z-10 flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[.2em] text-white/55">The EduWarn idea</span>
                      <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-semibold text-white/70">01 — 04</span>
                    </div>
                    <div className="relative mx-auto flex w-full max-w-[340px] flex-1 items-center justify-center">
                      <div className="absolute h-[78%] w-[78%] rounded-full border border-white/10" />
                      <div className="absolute h-[58%] w-[58%] rounded-full border border-dashed border-[#8DCBC0]/40" />
                      <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-[2rem] border border-white/15 bg-white/[.07] shadow-[0_25px_70px_rgba(0,0,0,.25)] backdrop-blur sm:h-48 sm:w-48">
                        <span className="font-heading text-6xl font-extrabold tracking-[-.1em] sm:text-7xl">EW<span className="text-[#E8A36E]">.</span></span>
                        <span className="mt-2 text-[9px] font-bold uppercase tracking-[.22em] text-white/55">Think beyond answers</span>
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
          <div className="container mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[.65fr_1.35fr] md:gap-16 md:py-24">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#8DCBC0]">01 / Why we exist</p>
              <p className="mt-6 font-heading text-7xl font-extrabold leading-none tracking-[-.08em] text-white/10 md:text-9xl">WHY</p>
            </div>
            <div className="max-w-4xl">
              <h2 className="font-heading text-3xl font-bold leading-[1.08] tracking-[-.05em] md:text-5xl">A learner should not have to choose between passing an exam and genuinely understanding a subject.</h2>
              <div className="mt-7 grid gap-6 border-t border-white/15 pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.16em] text-[#8DCBC0]">Our mission</p>
                  <p className="mt-3 text-sm leading-7 text-white/70">Make reliable, high-quality learning accessible and understandable, then help people turn what they learn into knowledge, skills and informed decisions.</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.16em] text-[#E8A36E]">Our vision</p>
                  <p className="mt-3 text-sm leading-7 text-white/70">A world where a person’s income, location, language or previous academic performance does not decide their opportunity to learn and grow.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="container mx-auto grid max-w-7xl gap-9 px-5 py-14 sm:px-8 md:grid-cols-[.7fr_1.3fr] md:gap-16 md:py-24">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">02 / Our story</p>
              <h2 className="mt-4 max-w-sm font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] md:text-5xl">{storyContent?.title || 'The problem is not a lack of information. It is the lack of understanding.'}</h2>
              <div className="mt-7 h-1 w-20 rounded-full bg-[#8DCBC0]" />
            </div>
            <div className="max-w-3xl space-y-5 text-[15px] leading-8 text-[#626977]">
              {storyParagraphs.length ? storyParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>) : (
                <>
                  <p>Information is everywhere. Good explanations are harder to find. A learner may have a textbook, a video, a classroom and a search engine, yet still struggle to connect the ideas and understand why something works.</p>
                  <p>Too much learning is reduced to memorising answers, copying procedures and preparing for the next examination. Those things may help in the short term, but they do not automatically create deep understanding or the ability to use knowledge independently.</p>
                  <p>EduWarn is being built to make that experience better. We bring together structured learning, clear explanations, practical examples, reviewed resources and educators who care about the learner’s understanding.</p>
                  <p>We are starting from Nepal, where access to quality learning can vary greatly, but our purpose is not limited to one classroom, one examination or one age group. Education should remain useful throughout life.</p>
                </>
              )}
            </div>
          </div>
        </section>

        <section id="our-approach" className="border-y border-[#E2DFD7] bg-[#EDECF5]">
          <div className="container mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-24">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">03 / How we approach learning</p>
                <h2 className="mt-4 font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] text-[#171B2A] md:text-6xl">Not just what to learn.<br/><span className="text-[#7375D8]">How to understand it.</span></h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-[#697080]">A good learning experience is designed in sequence. Each stage gives the next one a stronger foundation.</p>
            </div>
            <div className="mt-12 grid gap-0 border-y border-[#D0CDDC] md:grid-cols-4">
              {principles.map((principle, index) => (
                <article key={principle.number} className="relative border-b border-[#D0CDDC] py-7 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
                  <p className="font-heading text-4xl font-extrabold tracking-[-.07em] text-[#B6B3C8]">{principle.number}</p>
                  <h3 className="mt-5 max-w-[220px] text-xl font-bold leading-tight text-[#171B2A]">{principle.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#697080]">{principle.description}</p>
                  {index < principles.length - 1 && <span className="absolute -right-2 top-8 z-10 hidden h-4 w-4 rounded-full border-4 border-[#EDECF5] bg-[#7375D8] md:block" />}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#F5F4F0]">
          <div className="container mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-24">
            <div className="grid gap-8 md:grid-cols-[.7fr_1.3fr] md:gap-16">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">04 / What guides us</p>
                <h2 className="mt-4 font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] text-[#171B2A] md:text-5xl">The standards we hold ourselves to.</h2>
              </div>
              <div className="grid gap-x-8 sm:grid-cols-2">
                {commitments.map((item, index) => (
                  <article key={item.number} className="border-t border-[#DCD9D1] py-6">
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-2xl font-extrabold text-[#7375D8]">{item.number}</span>
                      {index === 0 ? <BookOpen className="h-5 w-5 text-[#8DCBC0]" /> : index === 1 ? <Target className="h-5 w-5 text-[#8DCBC0]" /> : index === 2 ? <Microscope className="h-5 w-5 text-[#8DCBC0]" /> : <GraduationCap className="h-5 w-5 text-[#8DCBC0]" />}
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#171B2A]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#697080]">{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {(teamLoading || teamMembers.length > 0 || teamError) && (
          <section className="bg-white">
            <div className="container mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-24">
              <div className="flex flex-col justify-between gap-5 border-b border-[#E4E1D9] pb-7 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7375D8]">05 / The people</p>
                  <h2 className="mt-4 font-heading text-4xl font-extrabold tracking-[-.065em] text-[#171B2A] md:text-5xl">Education is built by people.</h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-[#697080]">Teachers, subject specialists, reviewers and collaborators all have a role in making learning meaningful.</p>
                </div>
                <Link to="/instructors" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#5658BC] hover:underline">Meet our instructors <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
              {teamLoading ? (
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(n => <div key={n} className="h-52 animate-pulse rounded-2xl bg-[#F0EFEA]" />)}</div>
              ) : teamError ? (
                <p className="mt-8 rounded-xl border border-[#E4E1D9] p-6 text-sm text-[#697080]">Team profiles are temporarily unavailable.</p>
              ) : (
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {teamMembers.map((member, index) => (
                    <article key={member.id} className="group overflow-hidden border border-[#E4E1D9] bg-[#F8F7F3]">
                      <div className="flex items-start gap-4 p-5">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#EAE9F7]">
                          {member.image_url ? <img src={member.image_url} alt={member.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <span className="flex h-full w-full items-center justify-center font-heading text-2xl font-extrabold text-[#7375D8]">{member.name.split(' ').map(part => part[0]).join('').slice(0,2)}</span>}
                        </div>
                        <div className="min-w-0 pt-1">
                          <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#7375D8]">Contributor {String(index + 1).padStart(2, '0')}</p>
                          <h3 className="mt-2 truncate text-base font-bold text-[#171B2A]">{member.name}</h3>
                          <p className="mt-1 text-xs font-medium text-[#626A79]">{member.role}</p>
                          {member.education && <p className="mt-1 line-clamp-1 text-[11px] text-[#858994]">{member.education}</p>}
                        </div>
                      </div>
                      {member.about && <p className="border-t border-[#E4E1D9] px-5 py-4 text-xs leading-6 text-[#697080]">{member.about}</p>}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <section className="overflow-hidden bg-[#171B2A] text-white">
          <div className="container relative mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
            <div className="absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border-[50px] border-[#7375D8]/15" />
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div className="max-w-3xl">
                <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#8DCBC0]">06 / Build with us</p>
                <h2 className="mt-4 font-heading text-4xl font-extrabold leading-[.98] tracking-[-.065em] md:text-6xl">Better education is work worth sharing.</h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65">Join as an educator, contribute knowledge, review learning material or explore a partnership that helps more people learn well.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
                <Link to="/instructor/dashboard" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#8DCBC0] px-5 text-sm font-bold text-[#17252D] transition hover:bg-[#A4D8CF]">Teach with EduWarn <ArrowUpRight className="h-4 w-4" /></Link>
                <Link to="/partnership" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10">Discuss a partnership <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-[10px] font-bold uppercase tracking-[.18em] text-white/35">
              <span>EduWarn Nepal</span>
              <span>Learn · Grow · Decide</span>
              <span>Understanding changes everything.</span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;

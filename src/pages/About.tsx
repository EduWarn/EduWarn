import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, ArrowRight, BookOpen, Globe2, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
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

const coreValues = [
  {
    title: 'Understanding before memorisation',
    description: 'We explain the reasoning, foundations and connections behind ideas, not just the answers.',
  },
  {
    title: 'Access with dignity',
    description: 'Learning should not be blocked by a learner’s income, location, language or starting point.',
  },
  {
    title: 'Academic honesty',
    description: 'We value accuracy, source transparency, qualified review and visible correction when we get something wrong.',
  },
  {
    title: 'Knowledge in action',
    description: 'Learning should help people solve problems, ask better questions and participate more confidently in the world.',
  },
];

const About: React.FC = () => {
  const { data: teamMembers = [], isLoading: teamLoading } = useQuery({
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
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="About EduWarn | A learning and knowledge initiative from Nepal"
        description="Learn about EduWarn's mission to make high-quality learning accessible, understandable and useful, starting in Nepal and designed for lifelong learning."
        path="/about"
      />
      <Navbar />
      <main className="flex-1">
        <section className="relative isolate overflow-hidden bg-[#101E3C] py-16 text-white md:py-24">
          <div className="absolute -right-20 -top-24 -z-0 h-96 w-96 rounded-full border-[65px] border-[#3E8969]/15"/>
          <div className="container relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#9EAFD5]">About EduWarn</p>
              <h1 className="mt-4 max-w-4xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-.05em] md:text-6xl">Born in Nepal.<br/><span className="text-[#E9B85D]">Built for curious minds.</span></h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[#C4CEE1] md:text-lg">We make knowledge easier to reach, understand and use—in classrooms, communities and everyday life.</p>
            </div>
            <div className="hidden h-48 w-48 items-center justify-center rounded-full border border-white/15 bg-white/[.04] md:flex"><span className="font-heading text-7xl font-extrabold tracking-[-.08em] text-white">EW<span className="text-[#E14D62]">.</span></span></div>
          </div>
        </section>

        <section className="container mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2 md:py-16">
          <Card className="border-border shadow-none">
            <CardContent className="p-7 md:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-foreground">Our mission</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Make reliable, high-quality learning accessible and understandable, and help people turn knowledge into capability.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border shadow-none">
            <CardContent className="p-7 md:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                <Globe2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-foreground">Our vision</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                A world where geography, language, income or prior academic performance do not prevent people from developing the knowledge and skills they need.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="border-y border-border bg-subtle py-12 md:py-16">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Why we exist</p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground md:text-3xl">{storyContent?.title || 'Learning should lead to understanding.'}</h2>
            </div>
            <div className="mt-7 max-w-3xl space-y-4 text-base leading-7 text-muted-foreground">
              {storyParagraphs.length > 0 ? (
                storyParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              ) : (
                <>
                  <p>Too often, learners are expected to memorise facts and procedures before they have been helped to understand the ideas behind them. Useful knowledge is also scattered across different websites, books, classrooms and languages.</p>
                  <p>EduWarn is being built to connect that experience: clear explanations, practical examples, reviewed resources and pathways that help learners understand what they are studying and where they can go next.</p>
                  <p>School learning and examinations matter, but education should not end at the edge of a syllabus. Curiosity, reasoning, creativity and the ability to apply knowledge matter throughout life.</p>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="mb-8 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-secondary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Our commitments
            </div>
            <h2 className="text-2xl font-semibold text-foreground md:text-3xl">What should define EduWarn.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {coreValues.map((value) => (
              <Card key={value.title} className="border-border shadow-none">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-foreground">{value.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {(teamLoading || teamMembers.length > 0) && (
          <section className="border-t border-border bg-white py-12 md:py-16">
            <div className="container mx-auto max-w-6xl px-4">
              <div className="mb-8 max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">People behind the work</p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground md:text-3xl">Built through thoughtful collaboration.</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">We want EduWarn to grow through educators, subject specialists, reviewers and partners who take learning quality seriously.</p>
              </div>
              {teamLoading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((value) => <div key={value} className="h-48 animate-pulse rounded-2xl bg-subtle" />)}
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {teamMembers.map((member) => (
                    <Card key={member.id} className="border-border shadow-none">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-14 w-14">
                            <AvatarImage src={member.image_url ?? undefined} alt={member.name} />
                            <AvatarFallback className="bg-primary text-sm font-semibold text-white">
                              {member.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <h3 className="truncate font-semibold text-foreground">{member.name}</h3>
                            <p className="mt-1 text-sm text-secondary">{member.role}</p>
                            {member.education && <p className="mt-1 text-xs text-muted-foreground">{member.education}</p>}
                          </div>
                        </div>
                        {member.about && <p className="mt-4 text-sm leading-6 text-muted-foreground">{member.about}</p>}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <section className="bg-primary py-12 text-white md:py-16">
          <div className="container mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-white/75"><Award className="h-4 w-4" aria-hidden="true" /> Be part of the work</div>
              <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Good learning is built together.</h2>
              <p className="mt-3 text-sm leading-6 text-white/80">Connect with us about contributing, reviewing resources or building an educational partnership.</p>
            </div>
            <Link to="/contact" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary hover:bg-ivory">
              Contact EduWarn <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;

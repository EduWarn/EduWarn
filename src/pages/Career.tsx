
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, BookOpen, BrainCircuit, Briefcase, Loader2, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';

type RoadmapItem = {
  phase: string;
  focus: string;
  actions: string[];
  outcome: string;
};

type CareerPlan = {
  headline: string;
  fit: string;
  objective: string;
  roadmap: RoadmapItem[];
  nextSteps: string[];
  recommendedPath: string[];
};

type ProfileState = {
  fullName: string;
  focusArea: string;
  interests: string;
  strengths: string;
  financialSituation: string;
  goal: string;
};

const initialProfile: ProfileState = {
  fullName: '',
  focusArea: '',
  interests: '',
  strengths: '',
  financialSituation: 'Balanced',
  goal: '',
};

const buildFallbackPlan = (profile: ProfileState): CareerPlan => {
  const focusArea = profile.focusArea || 'your area of interest';
  const focus = profile.interests || 'problem solving and growth';
  const goal = profile.goal || 'build clarity and momentum';

  return {
    headline: `${profile.fullName || 'Learner'} should build a path connecting ${focusArea.toLowerCase()}, ${focus}, and long-term goals in Nepal.`,
    fit: 'Your interests and strengths provide a starting point for a practical plan that can adapt as you learn and grow.',
    objective: `Aim to build useful knowledge, consistent habits, and decision-making skills while keeping ${goal.toLowerCase()} realistic for your financial situation.`,
    roadmap: [
      {
        phase: 'Year 1',
        focus: 'Foundation and confidence',
        actions: [
          'Build foundational knowledge in your area of interest and notice which topics feel most engaging.',
          'Create a weekly learning routine with regular practice and a short reflection on what is working.',
          'Try practical activities related to your interests, such as coding, presentations, business simulations, or creative projects.'
        ],
        outcome: 'You will have a clearer view of your interests, strengths, and areas to develop.'
      },
      {
        phase: 'Year 2',
        focus: 'Specialization and proof',
        actions: [
          'Choose one or two themes to deepen through focused practice and project-based learning.',
          'Document progress through projects, portfolio samples, and concrete milestones.',
          'Explore possible career paths through workshops, online courses, short placements, or conversations with professionals.'
        ],
        outcome: 'You will have evidence to support informed learning and career choices.'
      },
      {
        phase: 'Year 3',
        focus: 'Decision and execution',
        actions: [
          'Choose a next learning or work path based on your strengths, interests, and available opportunities.',
          'Build a realistic plan for further learning, applications, or work that fits your circumstances and goals.',
          'Maintain a portfolio of projects, experience, and reflections to support your next steps.'
        ],
        outcome: 'You will have a concrete, realistic plan that balances ambition with financial practicality.'
      }
    ],
    nextSteps: [
      'Pick three skills or themes where your clarity is strongest and make them a priority.',
      'Choose one practical skill that connects to your goals and practice it every week.',
      'Align your study plan with your budget and family support rather than chasing every expensive option.'
    ],
    recommendedPath: [
      'Study consistency over random hustle',
      'Understanding before shortcuts',
      'Career choices based on evidence and fit, not only rankings'
    ]
  };
};

const parseGeminiResponse = (rawText: string): CareerPlan | null => {
  try {
    const cleaned = rawText.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed && parsed.headline && Array.isArray(parsed.roadmap)) return parsed as CareerPlan;
  } catch {
    return null;
  }

  return null;
};

const generateGeminiPlan = async (profile: ProfileState): Promise<CareerPlan> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return buildFallbackPlan(profile);
  }

  const prompt = `You are an expert career and learning advisor in Nepal. Provide a clear, realistic three-year career roadmap in valid JSON only. The learner profile: ${JSON.stringify(profile)}. Requirements:
  - Use Nepal context and realistic learning and career pathway logic.
  - Output JSON with keys: headline, fit, objective, roadmap, nextSteps, recommendedPath.
  - roadmap is an array of 3 objects with keys: phase, focus, actions, outcome.
  - Each action must be a string.
  - Keep tone practical and optimistic.
  - Avoid fake guarantees or marketing language.
  - No markdown fences.`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!response.ok) {
      return buildFallbackPlan(profile);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || '').join('') || '';
    const plan = parseGeminiResponse(text);
    return plan || buildFallbackPlan(profile);
  } catch {
    return buildFallbackPlan(profile);
  }
};

const Career = () => {
  const [profile, setProfile] = useState<ProfileState>(initialProfile);
  const [plan, setPlan] = useState<CareerPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleChange = (field: keyof ProfileState, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!profile.interests.trim() || !profile.goal.trim()) {
      toast({ title: 'Missing details', description: 'Tell us your interests and goal before generating your roadmap.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);

    try {
      const generatedPlan = await generateGeminiPlan(profile);
      setPlan(generatedPlan);

      try {
        await supabase.from('career_roadmaps').insert([
          {
            full_name: profile.fullName || 'Anonymous student',
            grade: 'Not specified',
            stream: profile.focusArea || 'Not specified',
            interests: profile.interests,
            strengths: profile.strengths,
            financial_situation: profile.financialSituation,
            goal: profile.goal,
            roadmap_json: generatedPlan,
            created_at: new Date().toISOString(),
          },
        ]);
      } catch {
        // Ignore DB storage failures and keep the experience self-service.
      }
    } catch {
      toast({ title: 'Roadmap unavailable', description: 'The advisor could not generate a roadmap right now. Please try again.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Helmet>
        <title>Career Advisor | EduWarn Nepal</title>
        <meta name="description" content="Use EduWarn Nepal’s self-service AI career advisor to get a 3-year academic and career roadmap tailored to your stream, interests, strengths, and financial reality." />
        <link rel="canonical" href="https://eduwarnnepal.com/career" />
      </Helmet>

      <Navbar />

      <main className="flex-1 bg-slate-950">
        <section className="border-b border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">
                Self-service AI advisor
              </div>
              <h1 className="mt-6 text-4xl font-black tracking-tight text-white md:text-6xl">
                Build your 3-year roadmap with clarity.
              </h1>
              <p className="mt-5 text-lg text-slate-300 md:text-xl">
                Get a practical learning and career path shaped by your interests, strengths, goals, and circumstances.
              </p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-12">
          <div className="grid gap-8 lg:grid-cols-[0.96fr_1.24fr]">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-amber-500/5 backdrop-blur-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300">
                  <BrainCircuit className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Your profile</h2>
                  <p className="text-sm text-slate-400">Answer a few honest questions</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-200">Full name</label>
                  <input value={profile.fullName} onChange={(e) => handleChange('fullName', e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-amber-400" placeholder="Your name" />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-200">Current area of study or work</label>
                  <input value={profile.focusArea} onChange={(e) => handleChange('focusArea', e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-amber-400" placeholder="Example: design, business, technology, or healthcare" />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-200">What genuinely interests you?</label>
                  <textarea value={profile.interests} onChange={(e) => handleChange('interests', e.target.value)} rows={3} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-amber-400" placeholder="Example: coding, design, business, medicine, writing, leadership..." />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-200">Your strongest strengths</label>
                  <textarea value={profile.strengths} onChange={(e) => handleChange('strengths', e.target.value)} rows={3} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-amber-400" placeholder="Example: problem solving, communication, teamwork, creativity..." />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-200">Financial situation</label>
                  <select value={profile.financialSituation} onChange={(e) => handleChange('financialSituation', e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-amber-400">
                    <option>Balanced</option>
                    <option>Budget-conscious</option>
                    <option>Needs strong scholarship support</option>
                    <option>Family support is available</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-200">What are you trying to achieve?</label>
                  <textarea value={profile.goal} onChange={(e) => handleChange('goal', e.target.value)} rows={3} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-amber-400" placeholder="Example: become financially independent, join a good university, build a practical career, stay close to home..." />
                </div>

                <Button onClick={handleSubmit} disabled={isLoading} className="w-full bg-amber-400 text-slate-950 hover:bg-amber-300 font-bold py-6">
                  {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating roadmap...</>) : ('Generate my roadmap')}
                </Button>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-emerald-500/5">
              {plan ? (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">AI insight</p>
                    <h3 className="mt-3 text-2xl font-bold text-white">{plan.headline}</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <Target className="mt-0.5 h-5 w-5 text-emerald-300" />
                      <div>
                        <p className="font-semibold text-white">Best fit</p>
                        <p className="mt-1 text-sm text-slate-300">{plan.fit}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <BookOpen className="mt-0.5 h-5 w-5 text-sky-300" />
                      <div>
                        <p className="font-semibold text-white">Objective</p>
                        <p className="mt-1 text-sm text-slate-300">{plan.objective}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-4 flex items-center gap-2 text-xl font-bold text-white"><TrendingUp className="h-5 w-5 text-amber-300" /> 3-year roadmap</h4>
                    <div className="space-y-4">
                      {plan.roadmap.map((item) => (
                        <div key={item.phase} className="rounded-2xl border border-white/10 bg-slate-950/80 p-4">
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">{item.phase}</span>
                            <span className="text-sm text-slate-300">{item.focus}</span>
                          </div>
                          <ul className="ml-4 list-disc space-y-1 text-sm text-slate-300">
                            {item.actions.map((action) => <li key={action}>{action}</li>)}
                          </ul>
                          <p className="mt-3 text-sm text-emerald-300">Outcome: {item.outcome}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 flex items-center gap-2 text-xl font-bold text-white"><Briefcase className="h-5 w-5 text-amber-300" /> Next commitments</h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {plan.nextSteps.map((step) => (
                        <li key={step} className="flex items-start gap-2"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-300" />{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">Recommended direction</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {plan.recommendedPath.map((path) => (
                        <span key={path} className="rounded-full border border-emerald-400/30 bg-slate-900 px-3 py-1 text-xs text-emerald-200">{path}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-full min-h-[500px] items-center justify-center rounded-3xl border border-dashed border-white/10 bg-slate-950/60 p-6 text-center">
                  <div className="max-w-md">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300">
                      <Sparkles className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Your roadmap will appear here</h3>
                    <p className="mt-3 text-sm text-slate-300">Fill in your profile and let the advisor estimate a realistic, evidence-based plan built around your strengths and goals.</p>
                    <div className="mt-6 inline-flex items-center gap-2 text-sm text-amber-300">
                      Built for Nepal’s realities <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Career;

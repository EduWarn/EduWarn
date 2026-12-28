import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';

type RoadmapItem = { phase: string; focus: string; actions: string[]; outcome: string };
type CareerPlan = { headline: string; fit: string; objective: string; roadmap: RoadmapItem[]; nextSteps: string[]; recommendedPath: string[] };
type ProfileState = { fullName: string; contactEmail: string; contactPhone: string; focusArea: string; interests: string; strengths: string; financialSituation: string; goal: string };

const initialProfile: ProfileState = {
  fullName: '', contactEmail: '', contactPhone: '', focusArea: '', interests: '', strengths: '', financialSituation: 'Balanced', goal: '',
};

const buildPlan = (profile: ProfileState): CareerPlan => {
  const focusArea = profile.focusArea.trim() || 'your area of interest';
  return {
    headline: 'A practical direction for ' + focusArea,
    fit: 'Your interests and strengths are the starting evidence. This plan is a structured draft, not a prediction or a professional career assessment.',
    objective: 'Build foundational knowledge, test your interests through practical work and make your next education or career decision using evidence.',
    roadmap: [
      { phase: '01 / Foundation', focus: 'Understand the field', actions: [
        'Identify the foundational knowledge and qualifications required in this field.',
        'Choose two reliable introductory resources and study them consistently.',
        'Speak with at least one learner or professional who understands the day-to-day reality of the field.',
      ], outcome: 'A clearer picture of the field, its entry requirements and the skills you need to develop.' },
      { phase: '02 / Practice', focus: 'Test your interest', actions: [
        'Complete a small project or practical task related to the field.',
        'Record what you found difficult, what you enjoyed and what improved with practice.',
        'Compare at least two possible study or work pathways, including their time and financial requirements.',
      ], outcome: 'Evidence of your interest and a more realistic understanding of the work involved.' },
      { phase: '03 / Decision', focus: 'Choose the next step', actions: [
        'Select one pathway based on your interests, strengths, circumstances and available opportunities.',
        'Write a six-month plan with measurable learning milestones.',
        'Review the plan with a teacher, mentor or professional before making a major commitment.',
      ], outcome: 'A focused next-step plan that can be reviewed and adjusted as you gain experience.' },
    ],
    nextSteps: [
      'Choose one foundational topic to study this week.',
      'Find one practical task that lets you test your interest.',
      'Set a date to review your progress and update your plan.',
    ],
    recommendedPath: ['Understand the field', 'Practise before committing', 'Decide using evidence'],
  };
};

const Career: React.FC = () => {
  const [profile, setProfile] = useState<ProfileState>(initialProfile);
  const [plan, setPlan] = useState<CareerPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleChange = (field: keyof ProfileState, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile.interests.trim() || !profile.goal.trim()) {
      toast({ title: 'More information needed', description: 'Add your interests and goal before creating the roadmap.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      const generatedPlan = buildPlan(profile);
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await (supabase as any).from('career_planning_requests').insert({
        user_id: user?.id ?? null,
        full_name: profile.fullName.trim() || null,
        contact_email: profile.contactEmail.trim() || null,
        contact_phone: profile.contactPhone.trim() || null,
        focus_area: profile.focusArea.trim() || null,
        interests: profile.interests.trim(),
        strengths: profile.strengths.trim() || null,
        financial_situation: profile.financialSituation,
        goal: profile.goal.trim(),
        generated_plan: generatedPlan,
      });
      if (error) throw error;
      setPlan(generatedPlan);
      toast({ title: 'Roadmap saved', description: 'Your planning worksheet has been saved.' });
    } catch (error) {
      console.error('Career planning submission failed:', error);
      toast({ title: 'Could not save your roadmap', description: 'Please try again. Your answers have not been submitted.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const fieldClass = 'mt-2 w-full rounded-lg border border-[#DCD9D1] bg-white px-4 py-3 text-sm text-[#171B2A] outline-none transition focus:border-[#7375D8] focus:ring-2 focus:ring-[#7375D8]/15 placeholder:text-[#969AA3]';

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#171B2A]">
      <Helmet>
        <title>Career and Learning Planning | EduWarn</title>
        <meta name="description" content="Use the EduWarn career and learning planner to reflect on your interests, strengths, goals and practical next steps." />
        <meta name="keywords" content="career planning Nepal, learning pathway planner, career guidance, education decisions, EduWarn Nepal" />
        <meta property="og:title" content="Career and Learning Planner | EduWarn Nepal" />
        <meta property="og:description" content="Turn your interests and strengths into a practical learning and career action plan." />
        <meta property="og:url" content="https://www.eduwarnnepal.com/career" />
        <link rel="canonical" href="https://www.eduwarnnepal.com/career" />
      </Helmet>
      <Navbar />
      <main>
        <section className="border-b border-[#DCD9D1] bg-[#E9E8F5]">
          <div className="container mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-[1fr_.7fr] md:items-end md:py-20">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">Career and learning planner</p>
              <h1 className="mt-4 max-w-3xl font-heading text-5xl font-extrabold leading-[.96] tracking-[-.07em] md:text-7xl">Make your next<br/>step a considered one.</h1>
            </div>
            <p className="max-w-md text-base leading-7 text-[#626977] md:justify-self-end">A guided worksheet to connect your interests, strengths and goals with practical actions. It creates a starting draft you can question, discuss and improve.</p>
          </div>
        </section>

        <section className="container mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:py-16">
          <div>
            <div className="mb-7 max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">01 / Your starting point</p>
              <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-[-.05em] md:text-4xl">Tell us what matters to you.</h2>
              <p className="mt-3 text-sm leading-6 text-[#707785]">There are no perfect answers. Be specific about what interests you and what you want to change or achieve.</p>
            </div>

            <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E1DED6] bg-white p-5 shadow-[0_12px_35px_rgba(23,27,42,.045)] md:p-7">
              <div className="space-y-5">
                <label className="block text-sm font-semibold">Full name <span className="font-normal text-[#969AA3]">(optional)</span>
                  <input value={profile.fullName} onChange={(e) => handleChange('fullName', e.target.value)} className={fieldClass} maxLength={120} placeholder="Your name"/>
                </label>
                <label className="block text-sm font-semibold">Email for follow-up <span className="font-normal text-[#969AA3]">(optional)</span>
                  <input type="email" value={profile.contactEmail} onChange={(e) => handleChange('contactEmail', e.target.value)} className={fieldClass} maxLength={254} placeholder="you@example.com"/>
                </label>
                <label className="block text-sm font-semibold">Phone number for follow-up <span className="font-normal text-[#969AA3]">(optional)</span>
                  <input type="tel" value={profile.contactPhone} onChange={(e) => handleChange('contactPhone', e.target.value)} className={fieldClass} maxLength={30} placeholder="+977 98XXXXXXXX"/>
                </label>
                <label className="block text-sm font-semibold">Current area of study or work <span className="font-normal text-[#969AA3]">(optional)</span>
                  <input value={profile.focusArea} onChange={(e) => handleChange('focusArea', e.target.value)} className={fieldClass} maxLength={180} placeholder="For example, science, design, business or technology"/>
                </label>
                <label className="block text-sm font-semibold">What genuinely interests you? <span className="text-[#B45D3E]">*</span>
                  <textarea value={profile.interests} onChange={(e) => handleChange('interests', e.target.value)} className={fieldClass} rows={3} maxLength={3000} required placeholder="Topics, activities or problems you find yourself returning to."/>
                </label>
                <label className="block text-sm font-semibold">What do you consider your strengths?
                  <textarea value={profile.strengths} onChange={(e) => handleChange('strengths', e.target.value)} className={fieldClass} rows={3} maxLength={3000} placeholder="Skills, habits or qualities you have evidence for."/>
                </label>
                <label className="block text-sm font-semibold">What are your current financial circumstances?
                  <select value={profile.financialSituation} onChange={(e) => handleChange('financialSituation', e.target.value)} className={fieldClass}>
                    <option>Balanced</option><option>Budget-conscious</option><option>Needs strong scholarship support</option><option>Family support is available</option>
                  </select>
                </label>
                <label className="block text-sm font-semibold">What are you trying to achieve? <span className="text-[#B45D3E]">*</span>
                  <textarea value={profile.goal} onChange={(e) => handleChange('goal', e.target.value)} className={fieldClass} rows={3} maxLength={3000} required placeholder="Describe the outcome you want, and why it matters."/>
                </label>
              </div>
              <p className="mt-5 border-t border-[#E9E6DF] pt-4 text-xs leading-5 text-[#777D88]">Your answers and the resulting draft are stored securely so the EduWarn team can review and improve this planning resource. Contact details are optional and are used only if the team needs to follow up. Avoid entering private information that is not needed for your plan.</p>
              <Button type="submit" disabled={isLoading} className="mt-5 h-12 w-full rounded-lg bg-[#171B2A] font-semibold text-white hover:bg-[#30364A]">{isLoading ? 'Preparing and saving…' : 'Create my starting plan'}</Button>
            </form>
          </div>

          <div className="lg:pt-16">
            {plan ? (
              <div className="rounded-2xl border border-[#DCD9D1] bg-white p-6 md:p-8">
                <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">02 / Your draft</p>
                <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-[-.05em]">{plan.headline}</h2>
                <p className="mt-4 text-sm leading-7 text-[#626977]">{plan.fit}</p>
                <div className="mt-6 border-l-2 border-[#8DCBC0] pl-4"><p className="text-xs font-bold uppercase tracking-wider text-[#626977]">Objective</p><p className="mt-2 text-sm leading-6">{plan.objective}</p></div>
                <div className="mt-8 space-y-6">
                  {plan.roadmap.map((item) => (
                    <section key={item.phase} className="border-t border-[#E9E6DF] pt-5">
                      <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#7375D8]">{item.phase}</p>
                      <h3 className="mt-2 text-lg font-bold">{item.focus}</h3>
                      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#626977]">{item.actions.map((action) => <li key={action}>{action}</li>)}</ol>
                      <p className="mt-3 text-sm leading-6"><span className="font-semibold">Expected outcome:</span> {item.outcome}</p>
                    </section>
                  ))}
                </div>
                <div className="mt-7 rounded-xl bg-[#F5F4F0] p-5">
                  <h3 className="text-sm font-bold">Your next three actions</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#626977]">{plan.nextSteps.map((step) => <li key={step}>{step}</li>)}</ol>
                </div>
                <p className="mt-5 text-xs leading-5 text-[#777D88]">This is a structured starting template based on your answers, not an AI-generated assessment or a guarantee of a particular career outcome.</p>
              </div>
            ) : (
              <div className="flex min-h-[420px] flex-col justify-between rounded-2xl border border-dashed border-[#CFCBD9] bg-[#F0EFF7] p-7 md:p-9">
                <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]">How to use this planner</p>
                <div className="my-10 max-w-lg">
                  <h2 className="font-heading text-4xl font-extrabold leading-[1.02] tracking-[-.06em]">A plan should help you think, not think for you.</h2>
                  <p className="mt-5 text-sm leading-7 text-[#626977]">Use the questions to make your assumptions visible. The roadmap will give you a sequence of practical steps to test your direction before making larger decisions.</p>
                </div>
                <div className="grid gap-3 border-t border-[#D6D3E0] pt-5 sm:grid-cols-3">
                  <div><p className="text-2xl font-heading font-extrabold">01</p><p className="mt-1 text-xs font-semibold text-[#626977]">Reflect</p></div>
                  <div><p className="text-2xl font-heading font-extrabold">02</p><p className="mt-1 text-xs font-semibold text-[#626977]">Experiment</p></div>
                  <div><p className="text-2xl font-heading font-extrabold">03</p><p className="mt-1 text-xs font-semibold text-[#626977]">Choose</p></div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Career;


import React from 'react';
import { ArrowRight, BrainCircuit, Compass, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const pillars = [
  { title: 'Concept First', text: 'Clear understanding before memorization.', icon: BrainCircuit },
  { title: 'Exam Engine', text: 'Structured prep built for Nepal’s real exam atmosphere.', icon: Compass },
  { title: 'Decision Radar', text: 'Know your path before you commit your future.', icon: Sparkles },
];

const Hero = () => {
  const handleExploreRoadmap = () => {
    window.location.assign('/career');
  };

  return (
    <div className="bg-slate-950 text-white">
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] items-center gap-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-red-300">
              Learn • Grow • Decide
            </div>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-white md:text-6xl">
              Nepal’s first <span className="text-red-300">Concept First</span> exam and foundation engine.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-300 md:text-xl">
              EduWarn Nepal helps students understand deeply, prepare deliberately, and choose a future based on capability, goals, and opportunity.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Button onClick={handleExploreRoadmap} className="bg-red-500 text-white hover:bg-red-400 font-bold px-6 py-6">
                Build my 3-year roadmap
              </Button>
              <Button variant="outline" onClick={() => window.location.assign('/about')} className="border-slate-700 bg-slate-900 text-white hover:bg-slate-800 px-6 py-6">
                Learn our approach
              </Button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { value: '3-Year', label: 'Roadmaps' },
                { value: 'Concept', label: 'First learning' },
                { value: 'Career', label: 'Decision support' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <div className="text-2xl font-bold text-red-300">{stat.value}</div>
                  <div className="text-sm text-slate-300">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-red-500/10 backdrop-blur-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Foundation system</h2>
              <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-1 text-xs font-medium text-emerald-300">Live</span>
            </div>

            <div className="space-y-4">
              {pillars.map(({ title, text, icon: Icon }) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{title}</h3>
                      <p className="mt-1 text-sm text-slate-300">{text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-red-400/40 bg-red-400/10 p-4">
              <p className="text-sm text-red-100">Built for clarity, direction, and action — not tricks, fake promises, or pressure tactics.</p>
            </div>

            <button
              onClick={handleExploreRoadmap}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
            >
              Get my roadmap <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;

import React, { Suspense, lazy } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import FeatureSection from '../components/FeatureSection';
import SEO from '../components/SEO';

const CallToAction = lazy(() => import('../components/CallToAction'));
const Footer = lazy(() => import('../components/Footer'));

const SectionFallback = () => (
  <div className="h-64 w-full animate-pulse bg-muted/30" aria-hidden="true" />
);

const Index = () => {
  return (
    <div className="min-h-screen">
      <SEO
        title="EduWarn Nepal | Concept First Exam & Foundation Engine"
        description="Nepal's first concept-first learning platform for students who want clarity, guidance, and a decisive roadmap for exams and future choices."
        path="/"
      />
      <Navbar />
      <main>
        <Hero />
        <FeatureSection />
        <Suspense fallback={<SectionFallback />}>
          <CallToAction />
        </Suspense>
      </main>
      <Suspense fallback={<SectionFallback />}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;


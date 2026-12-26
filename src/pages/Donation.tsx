import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, BookOpen, Handshake, Heart, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Donation: React.FC = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <Helmet>
      <title>Support EduWarn | Build accessible learning</title>
      <meta
        name="description"
        content="Learn how to support EduWarn's work to create accessible, accurate and useful learning resources."
      />
      <link rel="canonical" href="https://www.eduwarnnepal.com/donate" />
    </Helmet>
    <Navbar />
    <main className="flex-1">
      <section className="border-b border-border bg-ivory py-14 md:py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-secondary/20 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            Support the work
          </div>
          <h1 className="mt-6 max-w-3xl font-heading text-4xl font-semibold leading-tight text-foreground md:text-5xl">
            Help make good learning easier to access.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            EduWarn is building a library of clear, reviewed and useful learning resources. Sustainable support helps fund subject review, Nepali and English content, accessible formats and the technology that makes the library available.
          </p>
        </div>
      </section>

      <section className="container mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-3 md:py-16">
        <article className="rounded-2xl border border-border bg-card p-6">
          <BookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
          <h2 className="mt-4 font-semibold text-foreground">Support learning resources</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Help create and review accurate explanations, examples, diagrams, practice questions and downloadable materials.
          </p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <Handshake className="h-6 w-6 text-secondary" aria-hidden="true" />
          <h2 className="mt-4 font-semibold text-foreground">Build a partnership</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Schools, colleges, organisations and responsible sponsors can collaborate on resources, educator support and learning projects.
          </p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <ShieldCheck className="h-6 w-6 text-secondary" aria-hidden="true" />
          <h2 className="mt-4 font-semibold text-foreground">Protect academic independence</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Support should strengthen access and quality without buying influence over educational content or editorial conclusions.
          </p>
        </article>
      </section>

      <section className="border-y border-border bg-subtle py-12">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 className="text-xl font-semibold text-foreground">About financial contributions</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            EduWarn is not currently accepting online donations or processing payments through this page. We will publish clear contribution instructions only when the receiving organisation, payment process, receipts and reporting arrangements are in place. Please do not send money to unofficial accounts or personal numbers claiming to represent EduWarn.
          </p>
        </div>
      </section>

      <section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-7 text-white md:flex-row md:items-center md:p-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold md:text-3xl">Discuss a contribution or collaboration.</h2>
            <p className="mt-3 text-sm leading-6 text-white/80">
              Tell us what you would like to support and what outcome you hope to help create. We will discuss scope and arrangements transparently.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link to="/partnership" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary hover:bg-ivory">
              Partnership enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/contact" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
              Contact EduWarn
            </Link>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Donation;

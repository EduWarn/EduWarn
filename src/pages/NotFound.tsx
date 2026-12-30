import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4F0] text-[#171B2A]">
      <SEO title="Page not found | EduWarn Nepal" description="The page you requested could not be found. Continue exploring EduWarn courses, resources and articles." path="/404" noindex />
      <Navbar />
      <main className="relative isolate flex flex-1 items-center overflow-hidden px-5 py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full border-[5rem] border-[#7375D8]/10"/>
        <div className="relative mx-auto w-full max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#7375D8]">EduWarn / Page not found</p>
          <div className="mt-5 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h1 className="font-heading text-[clamp(5rem,15vw,11rem)] font-extrabold leading-[.78] tracking-[-.1em] text-[#171B2A]">404<span className="text-[#7375D8]">.</span></h1>
              <h2 className="mt-8 max-w-2xl font-heading text-3xl font-extrabold tracking-[-.05em] md:text-5xl">This page isn't in the lesson plan.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#626977]">The link may be outdated, the address may have changed, or the page may no longer exist.</p>
            </div>
            <Link to="/" className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#171B2A] px-5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#292E43]"><ArrowLeft className="h-4 w-4"/> Return home</Link>
          </div>
          <div className="mt-14 grid gap-3 border-t border-[#DCD9D1] pt-6 sm:grid-cols-3">
            {[{label:"Courses",to:"/courses"},{label:"Resources",to:"/library"},{label:"Articles",to:"/articles"}].map(item=><Link key={item.to} to={item.to} className="flex items-center justify-between rounded-xl border border-[#E2DFD7] bg-white p-4 text-sm font-semibold transition hover:border-[#7375D8]">{item.label}<ArrowUpRight className="h-4 w-4 text-[#7375D8]"/></Link>)}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;

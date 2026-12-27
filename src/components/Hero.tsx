import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';

const HeroArtwork: React.FC = () => (
  <div className="relative mx-auto aspect-square w-full max-w-[570px]" role="img" aria-label="Three-dimensional composition of an open book and abstract learning objects">
    <div className="absolute inset-[12%] rounded-full bg-[#5865E8]/10 blur-3xl" />
    <div className="ew-orbit absolute left-[7%] top-[9%] h-[84%] w-[84%] rounded-full border border-[#171B2A]/10" />
    <div className="ew-orbit absolute left-[18%] top-[20%] h-[62%] w-[62%] rounded-full border border-dashed border-[#5865E8]/20" style={{ animationDirection: 'reverse' }} />
    <div className="ew-float absolute left-[13%] top-[15%] h-16 w-16 rounded-[20px] border border-white/70 bg-gradient-to-br from-[#A8B1FF] via-[#5865E8] to-[#343FBB] shadow-[inset_-9px_-10px_18px_rgba(20,25,90,.25),0_22px_34px_rgba(48,58,150,.22)]" style={{ transform: 'rotate(-18deg) rotateY(-22deg)' }}>
      <span className="absolute left-3 top-3 h-3 w-3 rounded-full bg-white/60 blur-[1px]" />
    </div>
    <div className="ew-float-slow absolute right-[12%] top-[18%] h-24 w-24 rounded-full bg-[radial-gradient(circle_at_30%_25%,#FFFFFF_0%,#B8C2FF_13%,#6876ED_46%,#343FBB_78%,#242D85_100%)] shadow-[inset_-12px_-16px_24px_rgba(18,23,80,.28),0_30px_45px_rgba(55,65,170,.25)]" />
    <div className="ew-float absolute bottom-[18%] left-[10%] h-14 w-14 rounded-full bg-[radial-gradient(circle_at_30%_25%,#F5FFFC_0%,#B6D8CF_22%,#6BAE9E_65%,#3E756D_100%)] shadow-[inset_-8px_-10px_16px_rgba(20,65,58,.24),0_18px_28px_rgba(36,86,78,.2)]" />
    <div className="absolute bottom-[13%] right-[12%] h-12 w-12 rotate-12 rounded-xl bg-gradient-to-br from-[#F3C9B6] to-[#D97E60] shadow-[inset_-7px_-8px_12px_rgba(100,40,25,.15),0_18px_25px_rgba(70,45,40,.18)]" />
    <div className="absolute inset-0 flex items-center justify-center [perspective:1100px]">
      <div className="ew-float relative h-[47%] w-[73%] [transform-style:preserve-3d]" style={{ transform: 'rotateX(56deg) rotateZ(-24deg)' }}>
        <div className="absolute inset-x-[3%] bottom-[-9%] h-[96%] rounded-[18px] bg-[#BFC3D0] shadow-[0_38px_45px_rgba(31,37,66,.22)]" style={{ transform: 'translateZ(-16px)' }} />
        <div className="absolute left-0 top-0 h-full w-1/2 origin-right rounded-l-[18px] border border-[#D9DCE4] bg-gradient-to-br from-white via-[#F9F8F5] to-[#DCE0EA] shadow-[inset_0_-8px_12px_rgba(50,60,90,.08)]" style={{ transform: 'rotateY(-7deg) translateZ(8px)' }}>
          <div className="absolute left-[15%] right-[14%] top-[22%] space-y-[9%]">
            <div className="h-[5px] w-[58%] rounded-full bg-[#5865E8]/55" />
            <div className="h-[3px] rounded-full bg-[#B9BDCA]" />
            <div className="h-[3px] w-[82%] rounded-full bg-[#B9BDCA]" />
            <div className="h-[3px] w-[90%] rounded-full bg-[#B9BDCA]" />
            <div className="mt-5 h-12 w-[76%] rounded-lg bg-gradient-to-br from-[#E8EAFB] to-[#C9CEF3]" />
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/2 origin-left rounded-r-[18px] border border-[#D9DCE4] bg-gradient-to-bl from-white via-[#FAF9F6] to-[#E2E4EC] shadow-[inset_0_-8px_12px_rgba(50,60,90,.08)]" style={{ transform: 'rotateY(7deg) translateZ(8px)' }}>
          <div className="absolute left-[14%] right-[15%] top-[22%] space-y-[9%]">
            <div className="h-[5px] w-[48%] rounded-full bg-[#83BFAE]" />
            <div className="h-[3px] rounded-full bg-[#B9BDCA]" />
            <div className="h-[3px] w-[86%] rounded-full bg-[#B9BDCA]" />
            <div className="h-[3px] w-[72%] rounded-full bg-[#B9BDCA]" />
            <div className="mt-5 flex gap-2">
              <div className="h-12 w-12 rounded-full bg-[radial-gradient(circle_at_35%_30%,#D6EDE5,#79B9A6_65%,#4C8E7D)]" />
              <div className="h-12 flex-1 rounded-lg bg-[#F0E4D9]" />
            </div>
          </div>
        </div>
        <div className="absolute left-1/2 top-0 h-full w-[7px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#AEB3C2] via-white to-[#AEB3C2]" style={{ transform: 'translateZ(12px)' }} />
      </div>
    </div>
    <div className="absolute bottom-[5%] left-[39%] h-3 w-28 rounded-full bg-[#171B2A]/10 blur-md" />
    <div className="ew-glint absolute right-[25%] top-[7%] h-2 w-2 rounded-full bg-white shadow-[0_0_18px_5px_rgba(255,255,255,.8)]" />
  </div>
);

const Hero: React.FC = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? '/search?q=' + encodeURIComponent(term) : '/explore');
  };

  return (
    <section className="relative overflow-hidden bg-[#F4F1EA] text-[#171B2A]">
      <div className="pointer-events-none absolute -right-48 -top-48 h-[560px] w-[560px] rounded-full border border-[#171B2A]/[.045]" />
      <div className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full border border-[#171B2A]/[.045]" />
      <div className="container relative mx-auto grid max-w-7xl items-center gap-3 px-5 pb-12 pt-12 sm:px-8 md:pb-16 md:pt-16 lg:min-h-[670px] lg:grid-cols-[1fr_1fr] lg:gap-0 lg:py-12">
        <div className="relative z-10 max-w-[660px]">
          <div className="mb-7 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#5865E8]">
            <span className="h-px w-8 bg-[#5865E8]" /> A different way to learn
          </div>
          <h1 className="max-w-[680px] font-heading text-[clamp(3.5rem,7vw,6.7rem)] font-extrabold leading-[.94] tracking-[-.075em] text-[#171B2A]">
            Make sense<br />of the <span className="text-[#5865E8]">world.</span>
          </h1>
          <p className="mt-7 max-w-[470px] text-lg leading-8 text-[#626978] md:text-xl">
            Understand ideas. Build useful skills. See what knowledge makes possible.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-heading text-[13px] font-extrabold tracking-[.16em] text-[#171B2A]">
            <span>LEARN</span><span className="text-[#B7B8C0]">/</span>
            <span>GROW</span><span className="text-[#B7B8C0]">/</span>
            <span>DECIDE</span>
          </div>
          <form onSubmit={submitSearch} className="mt-9 flex max-w-[550px] flex-col gap-2 rounded-[18px] border border-[#E1DED6] bg-white p-2 shadow-[0_14px_38px_rgba(23,27,42,.06)] sm:flex-row">
            <label className="flex min-h-[52px] flex-1 items-center gap-3 px-3">
              <Search className="h-5 w-5 shrink-0 text-[#777D8A]" aria-hidden="true" />
              <span className="sr-only">Search EduWarn</span>
              <input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="What are you curious about?" className="w-full bg-transparent text-sm text-[#171B2A] outline-none placeholder:text-[#969AA3]"/>
            </label>
            <button type="submit" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[12px] bg-[#5865E8] px-6 text-sm font-bold text-white transition hover:bg-[#4652CF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5865E8]">
              Explore <ArrowUpRight className="h-4 w-4"/>
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-6 text-sm font-medium text-[#737987]">
            <button onClick={()=>navigate('/library')} className="transition hover:text-[#5865E8]">Browse the library ↗</button>
            <button onClick={()=>navigate('/courses')} className="transition hover:text-[#5865E8]">Explore courses ↗</button>
          </div>
        </div>
        <div className="relative -mt-3 lg:mt-0"><HeroArtwork/></div>
      </div>
    </section>
  );
};

export default Hero;

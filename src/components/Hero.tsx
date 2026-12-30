import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const HeroArtwork: React.FC = () => (
  <figure className="relative mx-auto w-full max-w-[620px]" aria-labelledby="hero-art-caption">
    <svg viewBox="0 0 620 520" className="h-auto w-full" role="img" aria-label="A faceless learner holding a tablet with an upward-trending blue graph">
      <defs>
        <linearGradient id="ew-blue-shape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B9C3F3"/><stop offset="1" stopColor="#7375D8"/></linearGradient>
        <linearGradient id="ew-mint-shape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C4E7DE"/><stop offset="1" stopColor="#8DCBC0"/></linearGradient>
        <linearGradient id="ew-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F0C8AD"/><stop offset="1" stopColor="#C98F75"/></linearGradient>
        <filter id="ew-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#171B2A" floodOpacity=".14"/></filter>
      </defs>
      <path d="M64 147C73 65 177 34 244 70c63 34 57 112 24 160-41 59-131 83-185 49-39-25-25-91-19-132Z" fill="url(#ew-blue-shape)"/>
      <rect x="346" y="49" width="202" height="230" rx="92" transform="rotate(13 346 49)" fill="url(#ew-mint-shape)"/>
      <path d="M66 349c28-70 116-92 185-67 67 25 93 91 52 145-38 51-155 73-216 30-32-23-39-68-21-108Z" fill="#E7E8ED"/>
      <path d="M402 326c24-53 89-71 142-43 48 25 60 85 21 125-40 40-119 50-160 13-27-24-19-65-3-95Z" fill="#E8A36E" opacity=".88"/>
      <g fill="#7375D8"><circle cx="75" cy="94" r="5"/><circle cx="100" cy="76" r="3"/><circle cx="130" cy="54" r="4"/><circle cx="555" cy="94" r="5"/><circle cx="575" cy="121" r="3"/><circle cx="535" cy="68" r="3"/></g>
      <g fill="#E8A36E"><circle cx="514" cy="340" r="5"/><circle cx="548" cy="315" r="3"/><circle cx="570" cy="359" r="4"/></g>
      <g stroke="#7375D8" strokeWidth="2" fill="none" strokeLinecap="round"><path d="M87 247c-38 43-27 81 8 92"/><path d="M500 195c49 18 64 50 48 80" strokeDasharray="5 8"/></g>
      <g filter="url(#ew-shadow)">
        <path d="M247 113c7-61 111-85 149-20 16 27 11 62 2 87-14-22-22-36-51-41-25 23-59 27-100 13-4-12-4-25 0-39Z" fill="#292A3A"/>
        <ellipse cx="321" cy="154" rx="65" ry="78" fill="url(#ew-skin)"/>
        <path d="M259 130c8-47 40-78 79-76 35 2 58 23 68 57-26-20-43-27-63-22-20 23-51 35-84 41Z" fill="#292A3A"/>
        <path d="M298 216h46v47h-46z" fill="url(#ew-skin)"/>
        <path d="M237 310c-43 7-63 39-71 75-5 22 9 38 30 31 26-9 48-41 70-67Z" fill="url(#ew-skin)"/>
        <path d="M391 307c40 3 65 30 77 63 9 23-2 42-24 38-29-5-55-35-79-61Z" fill="url(#ew-skin)"/>
        <path d="M267 248c22-22 43-31 54-31 12 0 35 9 57 31 26 26 41 83 51 151H214c10-68 26-125 53-151Z" fill="#171B2A"/>
        <path d="m300 226 22 29 22-29-10-14h-24Z" fill="#F5F4F0"/><path d="m300 226 22 29 22-29" fill="none" stroke="#DDE0E8" strokeWidth="3"/>
        <rect x="190" y="301" width="247" height="154" rx="17" fill="#252A3D" transform="rotate(-4 190 301)"/>
        <rect x="201" y="311" width="226" height="131" rx="9" fill="#F8FAFF" transform="rotate(-4 201 311)"/>
        <g transform="rotate(-4 314 376)">
          <path d="M225 416h179M225 335v81" stroke="#D9DEEA" strokeWidth="2"/>
          <path d="M225 391l37-21 31 8 37-35 35 10 39-33" stroke="#4C79E8" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M392 319l12 1-3 12" stroke="#4C79E8" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="365" cy="353" r="5" fill="#8DCBC0"/>
        </g>
        <circle cx="314" cy="453" r="4" fill="#8C92A6"/>
      </g>
      <path d="M166 474h289" stroke="#171B2A" strokeOpacity=".12" strokeWidth="2" strokeLinecap="round"/>
    </svg>
    <figcaption id="hero-art-caption" className="mt-1 text-center text-[10px] font-semibold tracking-[.22em] text-[#7D8190]">CURIOSITY STARTS HERE</figcaption>
  </figure>
);

const Hero: React.FC = () => (
  <section className="relative isolate overflow-hidden bg-[#F5F4F0] text-[#171B2A]">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 h-[430px] w-[430px] rounded-full border border-[#7375D8]/10"/>
    <div aria-hidden="true" className="pointer-events-none absolute -left-36 bottom-[-250px] h-[430px] w-[430px] rounded-full border border-[#8DCBC0]/30"/>
    <div className="container relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-8 sm:px-8 md:pb-16 md:pt-12 lg:min-h-[690px] lg:grid-cols-[1.08fr_.92fr] lg:gap-10 lg:py-12">
      <div className="order-2 relative lg:order-1">
        <div className="relative">
          <HeroArtwork/>
          <div className="absolute -left-1 top-[15%] hidden rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-[0_12px_36px_rgba(23,27,42,.10)] backdrop-blur sm:block lg:-left-5">
            <p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#7375D8]">Start with why</p>
            <p className="mt-1 text-xs font-semibold text-[#252A3D]">Curiosity → clarity</p>
          </div>
          <div className="absolute -bottom-1 right-0 hidden rounded-full border border-[#DCD9D1] bg-[#F5F4F0] px-4 py-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#596071] shadow-sm sm:block">
            Knowledge in action
          </div>
        </div>
      </div>
      <div className="order-1 relative z-10 mx-auto w-full max-w-[590px] lg:order-2 lg:mx-0">
        <p className="mb-6 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#7375D8]"><span className="h-[2px] w-8 bg-[#7375D8]"/> LEARN <span className="text-[#B4B6C2]">/</span> GROW <span className="text-[#B4B6C2]">/</span> DECIDE</p>
        <h1 className="font-heading text-[clamp(3.25rem,6.3vw,6.25rem)] font-extrabold leading-[.94] tracking-[-.075em] text-[#171B2A]">Understanding<br/><span className="text-[#7375D8]">changes</span><br/>everything.</h1>
        <p className="mt-7 max-w-[430px] text-base leading-7 text-[#596071] md:text-lg md:leading-8">Discover ideas, understand how the world works, and turn what you learn into what you can do.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link to="/courses" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#171B2A] px-7 text-sm font-bold text-white shadow-[0_9px_0_rgba(23,27,42,.12)] transition hover:-translate-y-0.5 hover:bg-[#292E43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7375D8]">Explore courses <ArrowUpRight className="h-4 w-4"/></Link>
          <Link to="/library" className="inline-flex min-h-14 items-center justify-center rounded-xl border border-[#D5D2C9] px-6 text-sm font-bold text-[#30364A] transition hover:border-[#7375D8] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7375D8]">Browse resources</Link>
        </div>
        <p className="mt-5 text-[11px] font-medium tracking-wide text-[#7A7F89]">Learn the reason. Understand the method. Apply the knowledge.</p>
      </div>
    </div>
  </section>
);

export default Hero;

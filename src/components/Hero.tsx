import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';

const HeroArtwork = () => (
  <div className="relative mx-auto aspect-[0.92] w-full max-w-[540px]" aria-label="Illustration of a learner exploring ideas" role="img">
    <div className="absolute inset-[8%] rounded-full bg-[#263B71]/55 blur-3xl" />
    <div className="absolute left-[7%] top-[18%] h-16 w-16 rotate-12 rounded-[22px] border border-white/15 bg-[#536FE0]/80 shadow-2xl">
      <div className="absolute inset-3 rounded-lg border border-white/30" />
    </div>
    <div className="absolute right-[9%] top-[13%] h-12 w-12 rounded-full bg-[#E9B85D] shadow-[0_0_55px_rgba(233,184,93,.5)]">
      <div className="absolute -inset-3 rounded-full border border-[#E9B85D]/35" />
    </div>
    <div className="absolute bottom-[15%] left-[3%] h-20 w-20 rounded-full border-[13px] border-[#4B9A78] border-r-[#E9B85D] border-t-[#4B9A78] rotate-[-35deg] opacity-90" />
    <div className="absolute right-[4%] bottom-[23%] h-4 w-4 rounded-full bg-[#D96C91] shadow-[0_0_28px_rgba(217,108,145,.7)]" />
    <svg viewBox="0 0 520 590" className="absolute inset-0 h-full w-full drop-shadow-[0_28px_35px_rgba(0,0,0,.28)]" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hoodie" x1="120" y1="270" x2="400" y2="560" gradientUnits="userSpaceOnUse"><stop stopColor="#536B9F"/><stop offset="1" stopColor="#172747"/></linearGradient>
        <linearGradient id="skin" x1="210" y1="80" x2="330" y2="250" gradientUnits="userSpaceOnUse"><stop stopColor="#F8CDAA"/><stop offset="1" stopColor="#C98769"/></linearGradient>
        <linearGradient id="book" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFDF5"/><stop offset="1" stopColor="#DCE5F4"/></linearGradient>
      </defs>
      <ellipse cx="274" cy="555" rx="165" ry="18" fill="#050D20" opacity=".45"/>
      <path d="M183 258C139 278 105 333 94 430L82 550H420L403 406C394 324 362 278 319 257L183 258Z" fill="url(#hoodie)" stroke="#7185B1" strokeOpacity=".42" strokeWidth="3"/>
      <path d="M183 270L142 320L165 355L207 318M319 269L367 317L347 359L300 317" fill="#263C67"/>
      <path d="M219 218L217 278C235 305 282 306 302 277L297 213" fill="url(#skin)"/>
      <path d="M194 110C194 55 235 28 284 38C337 48 357 91 342 157L327 212C314 250 277 265 242 241C210 219 192 174 194 110Z" fill="url(#skin)"/>
      <path d="M190 145C173 78 202 28 266 24C321 19 358 57 351 112C337 91 317 83 296 77C278 105 235 112 205 105L190 145Z" fill="#252B3B"/>
      <path d="M202 83C224 39 280 31 316 57C330 68 341 83 345 104C319 85 295 83 275 91C250 101 229 100 202 83Z" fill="#343B4D"/>
      <path d="M214 138C226 128 242 128 253 138" stroke="#68483E" strokeWidth="7" strokeLinecap="round"/>
      <path d="M285 137C298 128 314 130 324 140" stroke="#68483E" strokeWidth="7" strokeLinecap="round"/>
      <ellipse cx="236" cy="157" rx="10" ry="14" fill="#FFFDF7"/><ellipse cx="303" cy="157" rx="10" ry="14" fill="#FFFDF7"/>
      <circle cx="239" cy="159" r="6" fill="#35415C"/><circle cx="301" cy="159" r="6" fill="#35415C"/>
      <path d="M266 164L258 188L274 192" stroke="#B77963" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M251 211C266 222 288 222 301 207" stroke="#995C55" strokeWidth="5" strokeLinecap="round"/>
      <path d="M216 251C231 278 272 289 306 253L326 271L300 322L218 319L190 275L216 251Z" fill="#1D3157"/>
      <path d="M220 275C233 299 287 307 309 275" stroke="#8998BA" strokeWidth="4" strokeLinecap="round"/>
      <path d="M246 277L244 347" stroke="#E8EAF0" strokeWidth="5" strokeLinecap="round"/><path d="M280 277L282 348" stroke="#E8EAF0" strokeWidth="5" strokeLinecap="round"/>
      <path d="M170 312C142 329 134 388 148 440L181 510C190 528 214 522 211 502L190 407L213 352" fill="#344B78"/>
      <path d="M333 312C363 326 382 371 386 426L391 493C393 515 367 521 358 500L343 427L318 362" fill="#293D67"/>
      <path d="M147 431C136 445 132 464 145 477C158 489 179 481 185 467L177 443" fill="url(#skin)"/>
      <path d="M365 471C356 486 361 505 378 511C393 516 408 504 407 489L394 469" fill="url(#skin)"/>
      <path d="M214 321L329 337L365 475L244 457L214 321Z" fill="#26334C" stroke="#8390AB" strokeWidth="4"/>
      <path d="M226 334L319 348L347 457L258 442L226 334Z" fill="#B7C2D5"/>
      <path d="M242 354L313 365" stroke="#E8EDF6" strokeWidth="5" strokeLinecap="round"/>
      <path d="M250 371L320 383" stroke="#8998B1" strokeWidth="3" strokeLinecap="round"/>
      <path d="M259 390L325 401" stroke="#8998B1" strokeWidth="3" strokeLinecap="round"/>
      <path d="M211 512L209 568H270L273 520" fill="#C68C72"/>
      <path d="M321 512L326 568H385L377 512" fill="#C68C72"/>
      <path d="M202 551C218 541 245 544 273 558L280 578H186C184 567 190 557 202 551Z" fill="#F0EEE8"/>
      <path d="M321 554C339 544 364 546 388 558L397 578H315C312 568 314 559 321 554Z" fill="#F0EEE8"/>
      <path d="M191 574H279M315 574H397" stroke="#5D76B1" strokeWidth="8" strokeLinecap="round"/>
      <path d="M244 278C250 293 257 300 269 302" stroke="#F1E9D9" strokeWidth="4" strokeLinecap="round"/>
    </svg>
    <div className="absolute left-[4%] top-[57%] rounded-2xl border border-white/15 bg-[#172747]/85 px-4 py-3 shadow-xl backdrop-blur">
      <span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-[#9DB1E8]">Curiosity</span>
      <span className="mt-1 block font-heading text-sm font-bold text-white">Starts here.</span>
    </div>
    <div className="absolute bottom-[8%] right-[2%] rounded-2xl border border-white/15 bg-[#172747]/85 px-4 py-3 shadow-xl backdrop-blur">
      <span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-[#E9B85D]">Knowledge</span>
      <span className="mt-1 block font-heading text-sm font-bold text-white">Moves you forward.</span>
    </div>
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
    <section className="relative isolate overflow-hidden bg-[#0B1530] text-white">
      <div className="absolute inset-0 -z-10 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)', backgroundSize: '54px 54px', maskImage: 'linear-gradient(to bottom, black, transparent 88%)' }} />
      <div className="absolute -left-48 top-20 -z-10 h-[520px] w-[520px] rounded-full bg-[#3154A0]/25 blur-[110px]" />
      <div className="absolute right-[20%] top-0 -z-10 h-[440px] w-[440px] rounded-full bg-[#3B8D79]/15 blur-[120px]" />
      <div className="container relative mx-auto grid max-w-7xl items-center gap-3 px-5 pb-14 pt-12 sm:px-8 md:pb-20 md:pt-16 lg:min-h-[690px] lg:grid-cols-[1.05fr_.95fr] lg:gap-0 lg:py-12">
        <div className="relative z-10 max-w-[700px]">
          <div className="mb-7 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[.2em] text-[#A9B8DD]">
            <span className="h-px w-9 bg-[#E65B68]" />
            Built in Nepal. Open to the world.
          </div>
          <h1 className="max-w-[720px] font-heading text-[clamp(3.35rem,7vw,6.6rem)] font-extrabold leading-[.96] tracking-[-.065em] text-white">
            Learn beyond<br/>the <span className="text-[#F0C66C]">limits.</span>
          </h1>
          <p className="mt-7 max-w-[520px] text-lg leading-8 text-[#C5CEE1] md:text-xl">
            Ideas worth understanding. Knowledge worth using. A place to keep becoming.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-heading text-[clamp(1.3rem,2.6vw,2rem)] font-extrabold tracking-tight">
            <span className="text-[#E65B68]">LEARN</span><span className="text-white/60">|</span>
            <span className="text-[#55A27B]">GROW</span><span className="text-white/60">|</span>
            <span className="text-white">DECIDE</span>
          </div>
          <form onSubmit={submitSearch} className="mt-9 flex max-w-[570px] flex-col gap-3 sm:flex-row">
            <label className="flex min-h-[58px] flex-1 items-center gap-3 rounded-full border border-white/15 bg-white/[.08] px-5 backdrop-blur focus-within:border-[#9CB2F2]">
              <Search className="h-5 w-5 shrink-0 text-[#AAB9DC]" aria-hidden="true"/>
              <span className="sr-only">Search EduWarn</span>
              <input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="What are you curious about?" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#AAB5CE]"/>
            </label>
            <button type="submit" className="inline-flex min-h-[58px] items-center justify-center gap-2 rounded-full bg-[#E14D62] px-7 text-sm font-bold text-white transition hover:bg-[#F05C70] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Explore <ArrowUpRight className="h-4 w-4"/>
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-5 text-sm text-[#AAB5CE]">
            <button onClick={()=>navigate('/library')} className="transition hover:text-white">Browse the library ↗</button>
            <button onClick={()=>navigate('/courses')} className="transition hover:text-white">Find a course ↗</button>
          </div>
        </div>
        <div className="relative -mt-2 lg:mt-0"><HeroArtwork/></div>
      </div>
      <div className="relative border-t border-white/10 bg-white/[.025]">
        <div className="container mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[#9EABC8] sm:px-8">
          <span>Knowledge without borders</span><span>For every curious mind</span><span>Made to understand. Built to apply.</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;

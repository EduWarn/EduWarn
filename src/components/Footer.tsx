import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const Footer:React.FC=()=>(
 <footer className="bg-[#171B2A] text-white">
  <div className="container mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_.8fr_.8fr] md:py-20">
   <div>
    <Link to="/" className="font-heading text-3xl font-extrabold tracking-[-.06em]">EduWarn<span className="text-[#E17C5B]">.</span></Link>
    <p className="mt-5 max-w-sm text-sm leading-7 text-[#B9BBC6]">A learning and knowledge initiative from Nepal. Built for curious minds, everywhere.</p>
    <p className="mt-7 font-heading text-sm font-extrabold tracking-[.12em]"><span className="text-[#E17C5B]">LEARN</span><span className="px-2 text-white/40">|</span><span className="text-[#83BFAE]">GROW</span><span className="px-2 text-white/40">|</span><span className="text-white">DECIDE</span></p>
   </div>
   <div><h2 className="text-xs font-bold uppercase tracking-[.18em] text-[#AEB3C2]">Explore</h2><ul className="mt-5 space-y-3 text-sm text-[#D2D3DA]">
    <li><Link to="/explore" className="hover:text-white">Explore</Link></li><li><Link to="/library" className="hover:text-white">Library</Link></li><li><Link to="/courses" className="hover:text-white">Courses</Link></li><li><Link to="/blog" className="hover:text-white">Articles</Link></li><li><Link to="/programs" className="hover:text-white">Programs</Link></li>
   </ul></div>
   <div><h2 className="text-xs font-bold uppercase tracking-[.18em] text-[#AEB3C2]">EduWarn</h2><ul className="mt-5 space-y-3 text-sm text-[#D2D3DA]">
    <li><Link to="/about" className="hover:text-white">About</Link></li><li><Link to="/career" className="hover:text-white">Career planning</Link></li><li><Link to="/partnership" className="hover:text-white">Partnerships</Link></li><li><Link to="/contact" className="hover:text-white">Contact</Link></li><li><Link to="/donate" className="hover:text-white">Support EduWarn</Link></li>
   </ul></div>
  </div>
  <div className="border-t border-white/10"><div className="container mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-[#AEB3C2] sm:px-8 md:flex-row md:items-center md:justify-between">
   <p>© {new Date().getFullYear()} EduWarn. All rights reserved.</p><div className="flex flex-wrap gap-5"><Link to="/privacy" className="hover:text-white">Privacy</Link><Link to="/terms" className="hover:text-white">Terms</Link><Link to="/cookies" className="hover:text-white">Cookies</Link></div><span className="inline-flex items-center gap-1">Built in Nepal <ArrowUpRight size={12}/></span>
  </div></div>
 </footer>
);
export default Footer;

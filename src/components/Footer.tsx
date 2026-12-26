import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => (
  <footer className="border-t border-white/10 bg-primary text-white">
    <div className="container mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
      <div>
        <Link to="/" className="font-heading text-2xl font-bold tracking-tight">EduWarn</Link>
        <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
          A learning and knowledge initiative from Nepal. Helping people understand ideas, build skills and apply knowledge throughout life.
        </p>
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-white/55">Understand deeply · Learn continuously · Apply confidently</p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white">Explore</h2>
        <ul className="mt-4 space-y-3 text-sm text-white/75">
          <li><Link to="/explore" className="hover:text-white hover:underline">Explore</Link></li>
          <li><Link to="/library" className="hover:text-white hover:underline">Library</Link></li>
          <li><Link to="/search" className="hover:text-white hover:underline">Search</Link></li>
          <li><Link to="/blog" className="hover:text-white hover:underline">Articles</Link></li>
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white">EduWarn</h2>
        <ul className="mt-4 space-y-3 text-sm text-white/75">
          <li><Link to="/about" className="hover:text-white hover:underline">About</Link></li>
          <li><Link to="/contact" className="hover:text-white hover:underline">Contact and collaboration</Link></li>
          <li><Link to="/privacy" className="hover:text-white hover:underline">Privacy</Link></li>
          <li><Link to="/terms" className="hover:text-white hover:underline">Terms</Link></li>
          <li><Link to="/cookies" className="hover:text-white hover:underline">Cookies</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10">
      <div className="container mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} EduWarn. All rights reserved.</p>
        <p>Built in Nepal. Open to the world.</p>
      </div>
    </div>
  </footer>
);

export default Footer;

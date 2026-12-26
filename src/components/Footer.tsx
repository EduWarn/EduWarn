import React from 'react';
import { Mail, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-200 pt-16 pb-8 border-t border-white/10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="lg:col-span-2">
            <h3 className="text-2xl font-bold mb-4 text-white">EduWarn Nepal</h3>
            <p className="text-slate-300 max-w-xl mb-6">
              Nepal’s concept-first exam and foundation engine for students who want to learn with clarity, grow with direction, and decide with confidence.
            </p>
            <a href="mailto:hello@eduwarnnepal.com" className="inline-flex items-center gap-2 text-amber-300 hover:text-amber-200 font-medium">
              <Mail size={16} /> hello@eduwarnnepal.com
            </a>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Explore</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/career" className="hover:text-white transition-colors">Career Advisor</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Resources</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li><Link to="/programs" className="hover:text-white transition-colors">Programs</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">Learning Paths</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Insights</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-400">
              © {new Date().getFullYear()} EduWarn Nepal. Founded by Sabin Budhathoki.
            </p>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link to="/cookies" className="hover:text-white transition-colors">Cookies</Link>
              <span className="hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                Learn <ArrowRight size={14} className="inline" /> Grow <ArrowRight size={14} className="inline" /> Decide
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

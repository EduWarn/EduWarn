import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import DesktopNavigation from './navbar/DesktopNavigation';
import MobileNavigation from './navbar/MobileNavigation';
import AuthButtons from './navbar/AuthButtons';
import SiteSearch from './navbar/SiteSearch';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavigation = (path: string) => {
    setIsMenuOpen(false);
    navigate(path);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast({ title: 'Could not sign out', description: 'Please try again.', variant: 'destructive' });
    }
  };

  return (
    <header className={'sticky top-0 z-50 border-b border-[#E9E9EC] bg-white text-[#171B2A] transition-shadow ' + (scrolled ? 'shadow-[0_8px_28px_rgba(23,27,42,.08)]' : '')}>
      <nav aria-label="Main navigation" className="container mx-auto flex min-h-[78px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="EduWarn home">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#171B2A] font-heading text-[12px] font-extrabold tracking-[-.08em] text-white">EW</span>
          <span className="font-heading text-[23px] font-extrabold tracking-[-.055em] text-[#171B2A]">EduWarn</span>
        </Link>
        <DesktopNavigation onNavigate={handleNavigation}/>
        <div className="hidden items-center gap-3 xl:flex">
          <SiteSearch/>
          <AuthButtons user={user} onNavigate={handleNavigation} onLogout={handleLogout}/>
        </div>
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#171B2A] transition hover:bg-[#F5F4F0] xl:hidden" onClick={() => setIsMenuOpen((value) => !value)} aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={isMenuOpen} aria-controls="mobile-navigation">
          {isMenuOpen ? <X size={22}/> : <Menu size={22}/>}
        </button>
      </nav>
      {isMenuOpen && (
        <div id="mobile-navigation" className="border-t border-[#E9E9EC] bg-white px-4 pb-5 pt-3 xl:hidden">
          <div className="mb-3"><SiteSearch mobile/></div>
          <MobileNavigation isMenuOpen={isMenuOpen} onNavigate={handleNavigation}/>
          <div className="mt-3 border-t border-[#E9E9EC] pt-4">
            <AuthButtons user={user} onNavigate={handleNavigation} onLogout={handleLogout} mobile/>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

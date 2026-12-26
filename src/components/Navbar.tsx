import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import DesktopNavigation from './navbar/DesktopNavigation';
import MobileNavigation from './navbar/MobileNavigation';
import AuthButtons from './navbar/AuthButtons';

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
    <header className={'sticky top-0 z-50 border-b border-border/80 bg-white/95 backdrop-blur-md transition-shadow ' + (scrolled ? 'shadow-sm' : '')}>
      <nav aria-label="Main navigation" className="container mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-5 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="EduWarn home">
          <img src="/team-members/eduwarn-logo.jpeg" alt="" className="h-10 w-10 rounded-xl object-cover" />
          <span className="flex flex-col leading-tight">
            <span className="font-heading text-xl font-bold tracking-tight text-primary">EduWarn</span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Learn · Understand · Apply</span>
          </span>
        </Link>

        <DesktopNavigation onNavigate={handleNavigation} />
        <div className="hidden items-center gap-2 md:flex">
          <AuthButtons user={user} onNavigate={handleNavigation} onLogout={handleLogout} />
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-foreground hover:bg-subtle md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {isMenuOpen && (
        <div id="mobile-navigation" className="border-t border-border bg-white px-4 pb-5 pt-3 md:hidden">
          <MobileNavigation isMenuOpen={isMenuOpen} onNavigate={handleNavigation} />
          <div className="mt-3 border-t border-border pt-4">
            <AuthButtons user={user} onNavigate={handleNavigation} onLogout={handleLogout} mobile />
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

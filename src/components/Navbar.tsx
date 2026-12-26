import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import DesktopNavigation from './navbar/DesktopNavigation';
import MobileNavigation from './navbar/MobileNavigation';
import AuthButtons from './navbar/AuthButtons';

const Navbar: React.FC = () => {
  const [isMenuOpen,setIsMenuOpen]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const navigate=useNavigate();
  const {user,signOut}=useAuth();
  const {toast}=useToast();

  useEffect(()=>{
    const onScroll=()=>setScrolled(window.scrollY>8);
    onScroll();
    window.addEventListener('scroll',onScroll,{passive:true});
    return ()=>window.removeEventListener('scroll',onScroll);
  },[]);

  const handleNavigation=(path:string)=>{setIsMenuOpen(false);navigate(path);};
  const handleLogout=async()=>{
    try{await signOut();navigate('/');}
    catch(error){console.error('Logout error:',error);toast({title:'Could not sign out',description:'Please try again.',variant:'destructive'});}
  };

  return (
    <header className={'sticky top-0 z-50 border-b border-white/10 bg-[#0B1530] text-white transition-shadow '+(scrolled?'shadow-[0_8px_28px_rgba(5,12,30,.28)]':'')}>
      <nav aria-label="Main navigation" className="container mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="EduWarn home">
          <img src="/team-members/eduwarn-logo.jpeg" alt="" className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/15"/>
          <span className="font-heading text-[25px] font-extrabold tracking-[-.05em] text-white">EduWarn</span>
        </Link>
        <DesktopNavigation onNavigate={handleNavigation}/>
        <div className="hidden items-center gap-2 md:flex"><AuthButtons user={user} onNavigate={handleNavigation} onLogout={handleLogout}/></div>
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/10 md:hidden" onClick={()=>setIsMenuOpen(v=>!v)} aria-label={isMenuOpen?'Close navigation menu':'Open navigation menu'} aria-expanded={isMenuOpen} aria-controls="mobile-navigation">
          {isMenuOpen?<X size={22}/>:<Menu size={22}/>}
        </button>
      </nav>
      {isMenuOpen&&<div id="mobile-navigation" className="border-t border-white/10 bg-[#101E3C] px-4 pb-5 pt-3 md:hidden">
        <MobileNavigation isMenuOpen={isMenuOpen} onNavigate={handleNavigation}/>
        <div className="mt-3 border-t border-white/10 pt-4"><AuthButtons user={user} onNavigate={handleNavigation} onLogout={handleLogout} mobile/></div>
      </div>}
    </header>
  );
};
export default Navbar;

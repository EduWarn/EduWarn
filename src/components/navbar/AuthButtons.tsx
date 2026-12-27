import React from 'react';
import { UserRound } from 'lucide-react';
import { Button } from '../ui/button';
import UserMenu from './UserMenu';
import type { User } from '@supabase/supabase-js';

interface AuthButtonsProps {
  user: User | null;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  mobile?: boolean;
}

const AuthButtons: React.FC<AuthButtonsProps> = ({ user, onNavigate, onLogout, mobile = false }) => {
  if (user) return <UserMenu user={user} onNavigate={onNavigate} onLogout={onLogout} mobile={mobile}/>;

  return (
    <div className={mobile ? 'flex flex-col gap-2' : 'flex shrink-0 items-center gap-1.5'}>
      <Button type="button" variant="ghost" onClick={() => onNavigate('/login')} className={mobile ? 'min-h-11 w-full justify-start px-3 text-[#343849] hover:bg-[#F5F4F0]' : 'h-10 rounded-full px-3 text-[13px] font-semibold text-[#343849] hover:bg-[#F5F4F0]'} aria-label="Log in to EduWarn">
        Login
      </Button>
      <Button type="button" onClick={() => onNavigate('/signup')} className={mobile ? 'min-h-11 w-full justify-center gap-2 bg-[#171B2A] text-white hover:bg-[#292E43]' : 'h-10 rounded-full bg-[#171B2A] px-4 text-[13px] font-semibold text-white hover:bg-[#292E43]'} aria-label="Sign up for EduWarn">
        <UserRound size={15}/> Sign Up
      </Button>
    </div>
  );
};

export default AuthButtons;

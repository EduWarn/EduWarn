import React from 'react';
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
  if (user) {
    return <UserMenu user={user} onNavigate={onNavigate} onLogout={onLogout} mobile={mobile} />;
  }

  return (
    <div className={mobile ? 'flex flex-col gap-2' : 'flex items-center gap-2'}>
      <Button
        type="button"
        variant="ghost"
        onClick={() => onNavigate('/login')}
        className={mobile ? 'min-h-11 w-full justify-start px-3' : 'h-10 px-4'}
        aria-label="Sign in to EduWarn"
      >
        Sign in
      </Button>
      <Button
        type="button"
        onClick={() => onNavigate('/signup')}
        className={mobile ? 'min-h-11 w-full' : 'h-10 px-4'}
        aria-label="Create an EduWarn account"
      >
        Create account
      </Button>
    </div>
  );
};

export default AuthButtons;

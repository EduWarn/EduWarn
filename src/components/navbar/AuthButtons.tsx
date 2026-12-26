import React from 'react';
import { Button } from '../ui/button';
import UserMenu from './UserMenu';
import type { User } from '@supabase/supabase-js';
interface AuthButtonsProps {user:User|null;onNavigate:(path:string)=>void;onLogout:()=>void;mobile?:boolean;}
const AuthButtons:React.FC<AuthButtonsProps>=({user,onNavigate,onLogout,mobile=false})=>{
 if(user)return <UserMenu user={user} onNavigate={onNavigate} onLogout={onLogout} mobile={mobile}/>;
 return <div className={mobile?'flex flex-col gap-2':'flex items-center gap-2'}>
  <Button type="button" variant="ghost" onClick={()=>onNavigate('/login')} className={mobile?'min-h-11 w-full justify-start px-3 text-white hover:bg-white/10':'h-10 rounded-full px-4 text-white hover:bg-white/10'} aria-label="Sign in to EduWarn">Login</Button>
  <Button type="button" onClick={()=>onNavigate('/signup')} className={mobile?'min-h-11 w-full bg-[#C8102E] text-white hover:bg-[#A80D26]':'h-10 rounded-full bg-[#C8102E] px-5 text-white hover:bg-[#A80D26]'} aria-label="Create an EduWarn account">Get started</Button>
 </div>;
};
export default AuthButtons;

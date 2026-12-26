import React from 'react';
import { Button } from '../ui/button';
interface MobileNavigationProps {isMenuOpen:boolean;onNavigate:(path:string)=>void;}
const links=[{path:'/explore',label:'Explore'},{path:'/library',label:'Library'},{path:'/courses',label:'Courses'},{path:'/search',label:'Search'},{path:'/about',label:'About EduWarn'},{path:'/programs',label:'Programs'},{path:'/blog',label:'Articles'},{path:'/career',label:'Career planning'},{path:'/contact',label:'Contact'}];
const MobileNavigation:React.FC<MobileNavigationProps>=({isMenuOpen,onNavigate})=>{
 if(!isMenuOpen)return null;
 return <div className="md:hidden"><div className="grid grid-cols-2 gap-1">
  {links.map(({path,label})=><Button key={path} type="button" variant="ghost" onClick={()=>onNavigate(path)} className="min-h-11 justify-start rounded-lg px-3 text-left text-sm font-medium text-white hover:bg-white/10">{label}</Button>)}
 </div></div>;
};
export default MobileNavigation;

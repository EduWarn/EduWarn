import React from 'react';
import { useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface DesktopNavigationProps { onNavigate: (path: string) => void; }
const links = [
  { path: '/explore', label: 'Explore', aria: 'Explore learning areas' },
  { path: '/library', label: 'Library', aria: 'Browse the learning library' },
  { path: '/courses', label: 'Courses', aria: 'Explore courses' },
  { path: '/programs', label: 'Programs', aria: 'Explore programs' },
  { path: '/blog', label: 'Articles', aria: 'Read EduWarn articles' },
  { path: '/about', label: 'About', aria: 'Learn about EduWarn' },
];

const DesktopNavigation: React.FC<DesktopNavigationProps> = ({ onNavigate }) => {
  const { pathname } = useLocation();
  return (
    <div className="hidden items-center gap-0.5 lg:flex">
      {links.map(({ path, label, aria }) => {
        const active = pathname === path || pathname.startsWith(path + '/');
        return (
          <Button
            key={path}
            variant="ghost"
            onClick={() => onNavigate(path)}
            aria-label={aria}
            aria-current={active ? 'page' : undefined}
            className={cn('h-10 rounded-full px-3 text-[13px] font-semibold text-white/80 hover:bg-white/10 hover:text-white', active && 'bg-white/10 text-white')}
          >
            {label}
          </Button>
        );
      })}
      <Button
        variant="ghost"
        onClick={() => onNavigate('/search')}
        aria-label="Search EduWarn"
        className="ml-1 h-10 w-10 rounded-full text-white/80 hover:bg-white/10 hover:text-white"
      >
        <Search size={18} />
      </Button>
    </div>
  );
};

export default DesktopNavigation;

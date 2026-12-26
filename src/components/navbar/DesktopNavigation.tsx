import React from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface DesktopNavigationProps {
  onNavigate: (path: string) => void;
}

const links = [
  { path: '/explore', label: 'Explore', aria: 'Explore learning areas' },
  { path: '/library', label: 'Library', aria: 'Browse the learning library' },
  { path: '/search', label: 'Search', aria: 'Search EduWarn resources' },
  { path: '/about', label: 'About', aria: 'Learn about EduWarn' },
];

const DesktopNavigation: React.FC<DesktopNavigationProps> = ({ onNavigate }) => {
  const { pathname } = useLocation();

  return (
    <div className="hidden items-center gap-1 md:flex">
      {links.map(({ path, label, aria }) => {
        const active = pathname === path || pathname.startsWith(path + '/');
        return (
          <Button
            key={path}
            variant="ghost"
            onClick={() => onNavigate(path)}
            aria-label={aria}
            aria-current={active ? 'page' : undefined}
            className={cn('h-10 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-subtle hover:text-primary', active && 'bg-subtle text-primary')}
          >
            {label}
          </Button>
        );
      })}
    </div>
  );
};

export default DesktopNavigation;

import React from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface DesktopNavigationProps { onNavigate: (path: string) => void; }

const links = [
  { path: '/courses', label: 'Learn' },
  { path: '/programs', label: 'Programs' },
  { path: '/library', label: 'Resources' },
  { path: '/blog', label: 'Articles' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

const DesktopNavigation: React.FC<DesktopNavigationProps> = ({ onNavigate }) => {
  const { pathname } = useLocation();
  return (
    <div className="hidden items-center gap-0.5 xl:flex">
      {links.map(({ path, label }) => {
        const active = pathname === path || pathname.startsWith(path + '/') || (path === '/courses' && pathname.startsWith('/course/'));
        return (
          <button
            key={path}
            type="button"
            onClick={() => onNavigate(path)}
            aria-current={active ? 'page' : undefined}
            className={cn('whitespace-nowrap rounded-full px-2.5 py-2 text-[12px] font-semibold text-[#4B5060] transition hover:bg-[#F5F4F0] hover:text-[#171B2A] 2xl:px-3 2xl:text-[13px]', active && 'bg-[#F5F4F0] text-[#171B2A]')}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default DesktopNavigation;

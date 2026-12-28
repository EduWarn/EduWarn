import React from 'react';
import { Link } from 'react-router-dom';

interface MobileNavigationProps {
  isMenuOpen: boolean;
  onNavigate: (path: string) => void;
}

const links = [
  { path: '/courses', label: 'Learn' },
  { path: '/instructors', label: 'Instructors' },
  { path: '/programs', label: 'Programs' },
  { path: '/library', label: 'Resources' },
  { path: '/blog', label: 'Articles' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

const MobileNavigation: React.FC<MobileNavigationProps> = ({ isMenuOpen, onNavigate }) => {
  if (!isMenuOpen) return null;
  return (
    <div className="xl:hidden">
      <div className="grid grid-cols-2 gap-1">
        {links.map(({ path, label }) => (
          <Link key={path} to={path} onClick={() => onNavigate(path)} className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#343849] transition-colors hover:bg-[#F5F4F0]">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MobileNavigation;

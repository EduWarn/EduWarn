import React from 'react';
import { Button } from '../ui/button';

interface MobileNavigationProps {
  isMenuOpen: boolean;
  onNavigate: (path: string) => void;
}

const links = [
  { path: '/courses', label: 'Learn' },
  { path: '/programs', label: 'Programs' },
  { path: '/library', label: 'Resources' },
  { path: '/blog', label: 'Articles' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

const MobileNavigation: React.FC<MobileNavigationProps> = ({ isMenuOpen, onNavigate }) => {
  if (!isMenuOpen) return null;
  return (
    <div className="lg:hidden">
      <div className="grid grid-cols-2 gap-1">
        {links.map(({ path, label }) => (
          <Button key={path} type="button" variant="ghost" onClick={() => onNavigate(path)} className="min-h-11 justify-start rounded-lg px-3 text-left text-sm font-medium text-[#343849] hover:bg-[#F5F4F0]">
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default MobileNavigation;

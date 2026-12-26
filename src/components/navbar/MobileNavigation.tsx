import React from 'react';
import { Button } from '../ui/button';

interface MobileNavigationProps {
  isMenuOpen: boolean;
  onNavigate: (path: string) => void;
}

const links = [
  { path: '/explore', label: 'Explore' },
  { path: '/library', label: 'Library' },
  { path: '/search', label: 'Search' },
  { path: '/about', label: 'About EduWarn' },
  { path: '/contact', label: 'Contact' },
];

const MobileNavigation: React.FC<MobileNavigationProps> = ({ isMenuOpen, onNavigate }) => {
  if (!isMenuOpen) return null;

  return (
    <div className="md:hidden">
      <div className="flex flex-col gap-1">
        {links.map(({ path, label }) => (
          <Button
            key={path}
            type="button"
            variant="ghost"
            onClick={() => onNavigate(path)}
            className="min-h-11 justify-start rounded-lg px-3 text-left text-base font-medium text-foreground hover:bg-subtle"
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default MobileNavigation;

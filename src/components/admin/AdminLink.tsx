import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { ShieldCheck } from 'lucide-react';

interface AdminLinkProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  className?: string;
  mobile?: boolean;
}

const AdminLink: React.FC<AdminLinkProps> = ({
  variant = 'outline',
  className = '',
  mobile = false,
}) => {
  const { isAdmin, isLoading } = useAdminCheck();

  if (isLoading || !isAdmin) return null;

  return (
    <Button
      variant={variant}
      className={(mobile ? 'w-full ' : '') + 'flex items-center gap-2 ' + className}
      asChild
    >
      <Link to="/admin">
        <ShieldCheck size={18} aria-hidden="true" />
        Admin
      </Link>
    </Button>
  );
};

export default AdminLink;

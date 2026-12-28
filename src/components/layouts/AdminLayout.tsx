import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { AdminRole } from '@/types/database';

interface AdminLayoutProps {
  children: React.ReactNode;
  allowedRoles?: AdminRole[];
}

const ALL_ADMIN_ROLES: AdminRole[] = ['super_admin', 'content_editor', 'analytics_viewer'];

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  allowedRoles = ALL_ADMIN_ROLES,
}) => {
  const { user, loading: authLoading } = useAuth();
  const { role, isLoading: roleLoading } = useAdminCheck();
  const location = useLocation();

  if (authLoading || roleLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-9 w-9 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">Checking access…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={'/login?redirect=' + encodeURIComponent(location.pathname)} replace />;
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" state={{ from: location }} replace />;
  }

  return (
    <SidebarProvider>
      <>
      <Helmet><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="flex min-h-screen w-full flex-col">
        <Navbar />
        <div className="flex flex-1">
          <AdminSidebar />
          <main className="min-w-0 flex-1 bg-subtle p-4 md:p-6">{children}</main>
        </div>
        <Footer />
      </div>
      </>
    </SidebarProvider>
  );
};

export default AdminLayout;

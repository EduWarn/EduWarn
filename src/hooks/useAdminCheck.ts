import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { AdminRole } from '@/types/database';

const VALID_ROLES: AdminRole[] = ['super_admin', 'content_editor', 'analytics_viewer'];

export const useAdminCheck = () => {
  const { user } = useAuth();
  const [role, setRole] = useState<AdminRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAdminStatus = async () => {
      setIsLoading(true);
      setRole(null);

      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('admins')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();

        if (error) throw error;
        if (!active) return;

        const nextRole = data?.role as AdminRole | undefined;
        setRole(nextRole && VALID_ROLES.includes(nextRole) ? nextRole : null);
      } catch (error) {
        if (import.meta.env.DEV) console.error('Admin role check failed:', error);
        if (active) setRole(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void checkAdminStatus();
    return () => { active = false; };
  }, [user?.id]);

  return {
    role,
    isAdmin: role !== null,
    isSuperAdmin: role === 'super_admin',
    isLoading,
  };
};

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { AdminRole } from '@/types/database';

const VALID_ROLES: AdminRole[] = ['super_admin', 'content_editor', 'analytics_viewer'];

export const useAdminCheck = () => {
  const { user } = useAuth();
  const userId = user?.id;
  const [role, setRole] = useState<AdminRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAdminStatus = async () => {
      setIsLoading(true);
      setRole(null);

      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('admins')
          .select('role')
          .eq('id', userId)
          .maybeSingle();

        if (error) throw error;
        if (!active) return;

        const rawRole = typeof data?.role === 'string' ? data.role : null;
        // Legacy admin rows are retained as content editors only. They must not gain super-admin powers.
        const nextRole: AdminRole | null = rawRole === 'admin'
          ? 'content_editor'
          : rawRole && VALID_ROLES.includes(rawRole as AdminRole)
            ? rawRole as AdminRole
            : null;
        setRole(nextRole);
      } catch (error) {
        if (import.meta.env.DEV) console.error('Admin role check failed:', error);
        if (active) setRole(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void checkAdminStatus();
    return () => { active = false; };
  }, [userId]);

  return {
    role,
    isAdmin: role !== null,
    isSuperAdmin: role === 'super_admin',
    isLoading,
  };
};

import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem,
  SidebarMenuButton, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import {
  LayoutDashboard, BookOpen, FileEdit, BarChart2, MessageSquare,
  Inbox, Users, CalendarDays, Youtube, GraduationCap, Library,
} from 'lucide-react';

const AdminSidebar: React.FC = () => {
  const { user } = useAuth();
  const { role } = useAdminCheck();

  const allItems = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, roles: ['super_admin', 'content_editor', 'analytics_viewer'] },
    { name: 'Courses', href: '/admin/courses', icon: BookOpen, roles: ['super_admin', 'content_editor'] },
    { name: 'Instructors', href: '/admin/instructors', icon: GraduationCap, roles: ['super_admin'] },
    { name: 'YouTube library', href: '/admin/youtube', icon: Youtube, roles: ['super_admin', 'content_editor'] },
    { name: 'Programs', href: '/admin/programs', icon: CalendarDays, roles: ['super_admin', 'content_editor'] },
    { name: 'Articles', href: '/admin/blog', icon: FileEdit, roles: ['super_admin', 'content_editor'] },
    { name: 'Resources', href: '/admin/resources', icon: Library, roles: ['super_admin', 'content_editor'] },
    { name: 'Insights', href: '/admin/insights', icon: BarChart2, roles: ['super_admin', 'analytics_viewer'] },
    { name: 'Contacts', href: '/admin/contacts', icon: MessageSquare, roles: ['super_admin'] },
    { name: 'Submissions', href: '/admin/submissions', icon: Inbox, roles: ['super_admin'] },
    { name: 'Admin users', href: '/admin/users', icon: Users, roles: ['super_admin'] },
  ];

  const navigation = allItems.filter((item) => role && item.roles.includes(role));

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="px-3 py-4">
          <h2 className="text-xl font-semibold text-primary">EduWarn workspace</h2>
          <div className="mt-2 text-xs text-muted-foreground">{user?.user_metadata?.full_name || user?.email}</div>
          {role && <div className="mt-2 inline-flex rounded-full border border-border bg-subtle px-2.5 py-1 text-xs text-muted-foreground">{role.replace('_', ' ')}</div>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.href} end={item.href === '/admin'} className={({ isActive }) =>
                      'group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ' +
                      (isActive ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-subtle hover:text-foreground')
                    }>
                      <item.icon className="mr-3 h-5 w-5" aria-hidden="true" />{item.name}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default AdminSidebar;

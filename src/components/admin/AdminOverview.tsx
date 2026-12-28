import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BookOpen,
  FileText,
  CalendarDays,
  BarChart2,
  MessageSquare,
  Users,
  ShieldCheck,
  ArrowUpRight,
  ClipboardCheck,
} from 'lucide-react';

type DashboardLink = {
  title: string;
  description: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
};

const AdminOverview: React.FC = () => {
  const { user } = useAuth();
  const { role, isLoading } = useAdminCheck();

  const workspaces: DashboardLink[] = [
    {
      title: 'Courses and learning paths',
      description: 'Maintain existing structured courses and their lesson content.',
      href: '/admin/courses',
      Icon: BookOpen,
    },
    {
      title: 'Articles',
      description: 'Create, edit and publish educational articles.',
      href: '/admin/blog',
      Icon: FileText,
    },
    {
      title: 'Programs',
      description: 'Manage workshops, events and learning programs.',
      href: '/admin/programs',
      Icon: CalendarDays,
    },
  ];

  const operationalLinks: DashboardLink[] = [
    {
      title: 'Contact submissions',
      description: 'Review enquiries and collaboration messages.',
      href: '/admin/contacts',
      Icon: MessageSquare,
    },
    {
      title: 'Form submissions',
      description: 'Review partnership proposals and learner career-planning requests.',
      href: '/admin/submissions',
      Icon: ClipboardCheck,
    },
    {
      title: 'Administrator access',
      description: 'Manage administrator accounts and assigned roles.',
      href: '/admin/users',
      Icon: Users,
    },
  ];

  const analyticsLink: DashboardLink = {
    title: 'Insights',
    description: 'Review available site and learning activity reports.',
    href: '/admin/insights',
    Icon: BarChart2,
  };

  const roleLabel = role === 'super_admin'
    ? 'Super administrator'
    : role === 'content_editor'
      ? 'Content editor'
      : role === 'analytics_viewer'
        ? 'Analytics viewer'
        : 'Administrator';

  const visibleLinks = [
    ...(role === 'analytics_viewer' ? [] : workspaces),
    ...(role === 'super_admin' ? operationalLinks : []),
    ...(role === 'super_admin' || role === 'analytics_viewer' ? [analyticsLink] : []),
  ];

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">EduWarn administration</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">Your workspace</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Manage the current EduWarn platform. The content library and editorial workflow are being developed as one connected system; existing course and article tools remain available during the transition.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
          {isLoading ? 'Checking permissions…' : roleLabel}
          {user?.email ? <span className="text-foreground">· {user.email}</span> : null}
        </div>
      </section>

      {!isLoading && visibleLinks.length > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-foreground">Available workspaces</h2>
            <p className="mt-1 text-sm text-muted-foreground">Open the area you need. Access depends on your assigned role.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleLinks.map(({ title, description, href, Icon }) => (
              <Link key={href} to={href} className="group block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-secondary/50 hover:bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-subtle text-secondary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-semibold text-foreground group-hover:text-secondary">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Card className="border-border shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ClipboardCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
            Before publishing learning material
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-medium text-foreground">Academic quality</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Check the explanation, terminology, examples, calculations and answer keys. Ask for subject review when the material goes beyond your expertise.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">Sources and rights</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Record sources, verify factual claims and use images or other material only when original, licensed or properly permitted.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">Learner experience</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Preview on a phone, check Nepali text and formulas, add meaningful alternative text and remove unnecessary filler.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">Publish responsibly</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Do not invent popularity, learner counts, ratings or promises. Correct published errors when they are reported.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && <p className="text-sm text-muted-foreground">Loading your available workspaces…</p>}
    </div>
  );
};

export default AdminOverview;

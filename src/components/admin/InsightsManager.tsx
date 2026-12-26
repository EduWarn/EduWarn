import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BookOpen, FileText, CalendarDays, BarChart2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';

type ResourceCounts = {
  courses: number;
  articles: number;
  programs: number;
};

const InsightsManager: React.FC = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['published-resource-counts'],
    queryFn: async (): Promise<ResourceCounts> => {
      const [courses, articles, programs] = await Promise.all([
        supabase.from('courses').select('id', { count: 'exact', head: true }).eq('published', true),
        supabase.from('blog_posts').select('id', { count: 'exact', head: true }).eq('published', true),
        supabase.from('programs').select('id', { count: 'exact', head: true }).eq('is_active', true),
      ]);

      if (courses.error) throw courses.error;
      if (articles.error) throw articles.error;
      if (programs.error) throw programs.error;

      return {
        courses: courses.count ?? 0,
        articles: articles.count ?? 0,
        programs: programs.count ?? 0,
      };
    },
  });

  const counts: ResourceCounts = data ?? { courses: 0, articles: 0, programs: 0 };
  const chartData = [
    { name: 'Courses', count: counts.courses },
    { name: 'Articles', count: counts.articles },
    { name: 'Programs', count: counts.programs },
  ];

  const stats = [
    { label: 'Published courses', value: counts.courses, Icon: BookOpen },
    { label: 'Published articles', value: counts.articles, Icon: FileText },
    { label: 'Active programs', value: counts.programs, Icon: CalendarDays },
  ];

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">Insights</p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">Published resource overview</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          These figures count resources currently marked as published or active in the database. They are content inventory measures—not learner counts, learning outcomes or proof of educational impact.
        </p>
      </section>

      {isLoading ? (
        <div className="flex min-h-56 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-secondary" aria-label="Loading resource counts" />
        </div>
      ) : isError ? (
        <Card className="border-border shadow-none">
          <CardContent className="py-10 text-center">
            <p className="font-medium text-foreground">Resource counts could not be loaded.</p>
            <p className="mt-2 text-sm text-muted-foreground">Try again later. No figures are being substituted for missing data.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {stats.map(({ label, value, Icon }) => (
              <Card key={label} className="border-border shadow-none">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-subtle text-secondary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{value}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-border shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart2 className="h-5 w-5 text-secondary" aria-hidden="true" />
                Published resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 12 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#34745A" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Card className="border-border bg-subtle shadow-none">
        <CardContent className="p-5">
          <h2 className="font-semibold text-foreground">What this dashboard does not measure</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The current application does not yet instrument reliable learner mastery, retention, search success or classroom impact. Those measures should be introduced only with transparent definitions and suitable assessment—not inferred from manually entered student totals or page views.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default InsightsManager;

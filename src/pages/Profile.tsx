import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CalendarDays, UserRound } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

type LearningCourse = { id: string; title: string; description: string; image_url: string | null };

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { data: courses = [], isLoading, isError } = useQuery({
    queryKey: ['learner-library-courses'],
    queryFn: async (): Promise<LearningCourse[]> => {
      const { data, error } = await supabase.from('courses')
        .select('id, title, description, image_url')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as LearningCourse[];
    },
  });

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Learner';
  const avatarUrl = typeof user?.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : undefined;
  const { data: instructorProfile = null } = useQuery({
    queryKey: ['my-instructor-profile', user?.id],
    enabled: !!user,
    retry: false,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_my_instructor_profile');
      if (error) throw error;
      return (data ?? [])[0] ?? null;
    },
  });

  if (!user) return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="My Account | EduWarn" description="Sign in to view your EduWarn account." path="/profile" noindex/>
      <Navbar/>
      <main className="container mx-auto flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md border-border shadow-none"><CardContent className="p-8 text-center">
          <UserRound className="mx-auto h-9 w-9 text-secondary" aria-hidden="true"/>
          <h1 className="mt-4 text-xl font-semibold text-foreground">Sign in to view your account</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Public learning resources remain available without an account.</p>
          <Link to="/login?redirect=%2Fprofile" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary/90">Login</Link>
        </CardContent></Card>
      </main>
      <Footer/>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="My Account | EduWarn" description="View your EduWarn account and learning resources." path="/profile" noindex/>
      <Navbar/>
      <main className="container mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">My EduWarn</p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground">Your account</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Your account details and a quick route back to EduWarn's learning resources.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card className="h-fit border-border shadow-none">
            <CardHeader><CardTitle className="text-lg">Account details</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">{avatarUrl && <AvatarImage src={avatarUrl} alt=""/>}<AvatarFallback className="bg-primary text-lg font-semibold text-white">{displayName.slice(0,1).toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0"><h2 className="truncate font-semibold text-foreground">{displayName}</h2><p className="break-all text-sm text-muted-foreground">{user.email}</p></div>
              </div>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-5 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true"/><span>Member since {new Date(user.created_at).toLocaleDateString(undefined,{year:'numeric',month:'long'})}</span></div>
              {instructorProfile?.status === 'approved' && <Link to="/instructor/dashboard" className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-secondary hover:bg-subtle">Instructor workspace</Link>}
            </CardContent>
          </Card>
          <Card className="border-border shadow-none">
            <CardHeader><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><BookOpen className="h-5 w-5" aria-hidden="true"/></div><div><CardTitle className="text-lg">Learning library</CardTitle><p className="mt-1 text-sm text-muted-foreground">Continue exploring published courses.</p></div></div></CardHeader>
            <CardContent>
              {isLoading ? <div className="space-y-3">{[1,2].map(n=><Skeleton key={n} className="h-24 w-full rounded-xl"/>)}</div>
              : isError ? <p className="rounded-xl border border-border p-5 text-sm text-muted-foreground">Learning resources could not be loaded. Please refresh and try again.</p>
              : courses.length ? <div className="space-y-3">{courses.map(course=><div key={course.id} className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center">
                {course.image_url ? <img src={course.image_url} alt="" loading="lazy" className="h-20 w-full rounded-lg object-cover sm:w-28"/> : <div className="flex h-20 w-full items-center justify-center rounded-lg bg-subtle text-secondary sm:w-28"><BookOpen className="h-6 w-6"/></div>}
                <div className="min-w-0 flex-1"><h3 className="font-semibold text-foreground">{course.title}</h3><p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{course.description}</p></div>
                <Link to={'/course/'+course.id} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-secondary hover:bg-subtle">Learn</Link>
              </div>)}</div>
              : <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center"><BookOpen className="mx-auto h-8 w-8 text-secondary"/><h3 className="mt-3 font-semibold text-foreground">Learning resources are being prepared</h3><p className="mt-2 text-sm text-muted-foreground">Check back for new courses and lessons.</p><Link to="/courses" className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Browse courses</Link></div>}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer/>
    </div>
  );
};

export default Profile;

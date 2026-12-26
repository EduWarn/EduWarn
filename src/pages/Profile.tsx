import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CalendarDays, GraduationCap, UserRound } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { usePurchases } from '@/hooks/usePurchases';
import { supabase } from '@/integrations/supabase/client';

type EnrolledCourse = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
};

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { data: purchases = [], isLoading: purchasesLoading, isError: purchasesError } = usePurchases();

  const completedCourseIds = useMemo(
    () => [...new Set(purchases.filter((purchase) => purchase.payment_status === 'completed').map((purchase) => purchase.course_id))],
    [purchases],
  );

  const {
    data: courses = [],
    isLoading: coursesLoading,
    isError: coursesError,
  } = useQuery({
    queryKey: ['learner-enrolled-courses', user?.id, completedCourseIds],
    enabled: !!user && !purchasesLoading && completedCourseIds.length > 0,
    queryFn: async (): Promise<EnrolledCourse[]> => {
      const { data, error } = await supabase
        .from('courses')
        .select('id, title, description, image_url')
        .in('id', completedCourseIds)
        .eq('published', true);

      if (error) throw error;
      return (data ?? []) as EnrolledCourse[];
    },
  });

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Learner';
  const avatarUrl = typeof user?.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : undefined;

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SEO title="My Account | EduWarn" description="Sign in to view your EduWarn account." path="/profile" />
        <Navbar />
        <main className="container mx-auto flex flex-1 items-center justify-center px-4 py-16">
          <Card className="w-full max-w-md border-border shadow-none">
            <CardContent className="p-8 text-center">
              <UserRound className="mx-auto h-9 w-9 text-secondary" aria-hidden="true" />
              <h1 className="mt-4 text-xl font-semibold text-foreground">Sign in to view your account</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">You can browse public learning resources without an account. Sign in to view course access connected to your account.</p>
              <Link to="/login?redirect=%2Fprofile" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary/90">Sign in</Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="My Account | EduWarn" description="View your EduWarn account and enrolled learning resources." path="/profile" />
      <Navbar />
      <main className="container mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">My EduWarn</p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground">Your account</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Your account currently shows your sign-in details and course access. Personal notes, bookmarks and cross-topic learning history will be introduced as the learning space develops.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card className="h-fit border-border shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Account details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
                  <AvatarFallback className="bg-primary text-lg font-semibold text-white">
                    {displayName.slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-foreground">{displayName}</h2>
                  <p className="break-all text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                <span>Member since {new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</span>
              </div>
              <p className="mt-5 rounded-xl bg-subtle p-3 text-xs leading-5 text-muted-foreground">
                Your name and profile photo are taken from the information attached to your sign-in account. EduWarn does not currently offer a persistent profile editor.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border shadow-none">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <CardTitle className="text-lg">Your enrolled courses</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">Courses with a completed payment or access record.</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {(purchasesLoading || coursesLoading) ? (
                <div className="space-y-3">
                  {[1, 2].map((item) => <Skeleton key={item} className="h-24 w-full rounded-xl" />)}
                </div>
              ) : purchasesError || coursesError ? (
                <div className="rounded-xl border border-border p-5">
                  <p className="text-sm font-medium text-foreground">Course access could not be loaded.</p>
                  <p className="mt-1 text-sm text-muted-foreground">Refresh the page or contact EduWarn if the problem continues.</p>
                </div>
              ) : courses.length > 0 ? (
                <div className="space-y-3">
                  {courses.map((course) => (
                    <div key={course.id} className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center">
                      {course.image_url ? (
                        <img src={course.image_url} alt="" loading="lazy" className="h-20 w-full rounded-lg object-cover sm:w-28" />
                      ) : (
                        <div className="flex h-20 w-full items-center justify-center rounded-lg bg-subtle text-secondary sm:w-28">
                          <BookOpen className="h-6 w-6" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-foreground">{course.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{course.description}</p>
                      </div>
                      <Link to={'/course/' + course.id} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-secondary hover:bg-subtle">Continue</Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center">
                  <BookOpen className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold text-foreground">No enrolled courses yet</h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Explore the current learning resources. Public articles and resources remain available without enrolling.</p>
                  <Link to="/library" className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">Explore the library</Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;

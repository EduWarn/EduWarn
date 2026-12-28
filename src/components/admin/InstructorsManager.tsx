import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Clock3, ExternalLink, GraduationCap, Mail, Phone, Search, ShieldCheck, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import InstructorBadge from '@/components/InstructorBadge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type Instructor = {
  id: string;
  user_id: string;
  full_name: string;
  professional_title: string | null;
  headline: string | null;
  bio: string;
  avatar_url: string | null;
  qualifications: string[];
  subjects: string[];
  specializations: string[];
  experience_years: number | null;
  teaching_languages: string[];
  public_email: string | null;
  public_phone: string | null;
  website_url: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  is_featured: boolean;
  admin_notes: string | null;
  created_at: string;
};

const InstructorsManager: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const { data: instructors = [], isLoading, isError } = useQuery<Instructor[]>({
    queryKey: ['admin-instructor-applications'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('instructors')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Instructor[];
    },
  });

  const filtered = useMemo(() => instructors.filter(item => (
    item.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (item.professional_title || '').toLowerCase().includes(search.toLowerCase()) ||
    (item.subjects || []).join(' ').toLowerCase().includes(search.toLowerCase()) ||
    item.status.includes(search.toLowerCase())
  )), [instructors, search]);

  const review = async (instructor: Instructor, status: Instructor['status'], featured = instructor.is_featured) => {
    try {
      const { error } = await (supabase as any).rpc('review_instructor', {
        p_instructor_id: instructor.id,
        p_status: status,
        p_is_featured: featured,
        p_admin_notes: notes[instructor.id] ?? instructor.admin_notes,
      });
      if (error) throw error;
      toast.success(status === 'approved' ? 'Instructor approved.' : 'Instructor status updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin-instructor-applications'] });
      await queryClient.invalidateQueries({ queryKey: ['public-instructors'] });
      await queryClient.invalidateQueries({ queryKey: ['public-instructor', instructor.id] });
      await queryClient.invalidateQueries({ queryKey: ['course-instructors'] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update instructor status.');
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Administration / Teaching team</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">Instructor profiles</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Review applications, approve public instructor profiles, and manage the verified badge. Only approved instructors can be assigned to published courses.</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">Applications</p><p className="mt-2 text-3xl font-semibold tabular-nums">{instructors.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">Awaiting review</p><p className="mt-2 text-3xl font-semibold tabular-nums">{instructors.filter(i => i.status === 'pending').length}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">Approved instructors</p><p className="mt-2 text-3xl font-semibold tabular-nums">{instructors.filter(i => i.status === 'approved').length}</p></div>
      </div>
      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, subject or status" className="pl-9" />
      </div>
      {isLoading ? <div className="rounded-xl border border-border p-8 text-sm text-muted-foreground">Loading instructor applications…</div>
      : isError ? <div className="rounded-xl border border-border p-8 text-sm text-destructive">Instructor records could not be loaded.</div>
      : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No instructor profiles match this search.</div>
      : <div className="space-y-4">
        {filtered.map(instructor => (
          <article key={instructor.id} className="rounded-2xl border border-border bg-card p-5 md:p-6">
            <div className="flex flex-col gap-5 md:flex-row">
              {instructor.avatar_url ? <img src={instructor.avatar_url} alt={instructor.full_name} className="h-24 w-24 shrink-0 rounded-2xl object-cover" /> : <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-subtle text-secondary"><GraduationCap className="h-9 w-9" /></div>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-foreground">{instructor.full_name}</h2>
                  {instructor.status === 'approved' ? <InstructorBadge /> : <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground">{instructor.status}</span>}
                  {instructor.is_featured && <span className="rounded-full bg-[#F3EFE3] px-2.5 py-1 text-xs font-medium text-[#765F2B]">Featured</span>}
                </div>
                <p className="mt-1 text-sm text-secondary">{instructor.professional_title || 'Professional title not provided'}</p>
                {instructor.headline && <p className="mt-3 text-sm font-medium text-foreground">{instructor.headline}</p>}
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{instructor.bio}</p>
                <div className="mt-3 flex flex-wrap gap-2">{(instructor.subjects || []).map(subject => <span key={subject} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-muted-foreground">{subject}</span>)}</div>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                  <span>{instructor.experience_years ?? '—'} years experience</span>
                  <span>{(instructor.qualifications || []).length} qualification entries</span>
                  <span>Applied {new Date(instructor.created_at).toLocaleDateString()}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  {instructor.public_email && <a className="inline-flex items-center gap-1.5 text-secondary hover:underline" href={'mailto:' + instructor.public_email}><Mail className="h-4 w-4" /> {instructor.public_email}</a>}
                  {instructor.public_phone && <a className="inline-flex items-center gap-1.5 text-secondary hover:underline" href={'tel:' + instructor.public_phone}><Phone className="h-4 w-4" /> {instructor.public_phone}</a>}
                  {instructor.website_url && <a className="inline-flex items-center gap-1.5 text-secondary hover:underline" href={instructor.website_url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /> Website</a>}
                  {instructor.status === 'approved' && <a className="inline-flex items-center gap-1.5 text-secondary hover:underline" href={'/instructor/' + instructor.id} target="_blank" rel="noreferrer"><BadgeCheck className="h-4 w-4" /> Public profile</a>}
                </div>
              </div>
            </div>
            <div className="mt-5 border-t border-border pt-4">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Internal review note</label>
              <Textarea rows={2} value={notes[instructor.id] ?? instructor.admin_notes ?? ''} onChange={e => setNotes(current => ({ ...current, [instructor.id]: e.target.value }))} placeholder="Record what was checked or what needs to be improved." />
              <div className="mt-3 flex flex-wrap gap-2">
                {instructor.status !== 'approved' && <Button size="sm" onClick={() => review(instructor, 'approved')}><ShieldCheck className="mr-1.5 h-4 w-4" /> Approve & verify</Button>}
                {instructor.status === 'approved' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'approved', !instructor.is_featured)}>{instructor.is_featured ? 'Remove featured status' : 'Feature instructor'}</Button>}
                {instructor.status !== 'rejected' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'rejected', false)}><XCircle className="mr-1.5 h-4 w-4" /> Reject</Button>}
                {instructor.status === 'approved' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'suspended', false)}>Suspend</Button>}
                {instructor.status === 'suspended' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'pending', false)}><Clock3 className="mr-1.5 h-4 w-4" /> Return to review</Button>}
                <Button size="sm" variant="ghost" onClick={() => review(instructor, instructor.status, instructor.is_featured)}>Save note</Button>
              </div>
            </div>
          </article>
        ))}
      </div>}
    </div>
  );
};

export default InstructorsManager;

import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BadgeCheck, Clock3, ExternalLink, GraduationCap, Mail, Phone,
  Search, ShieldCheck, UserPlus, UserRound, XCircle,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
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

type AvailableAccount = {
  id: string;
  email: string | null;
  full_name: string;
  created_at: string;
};

const InstructorsManager: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [addOpen, setAddOpen] = useState(false);
  const [accountSearch, setAccountSearch] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newProfessionalTitle, setNewProfessionalTitle] = useState('');
  const [assigning, setAssigning] = useState(false);

  const { data: instructors = [], isLoading, isError } = useQuery<Instructor[]>({
    queryKey: ['admin-instructor-applications'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('admin_list_instructors');
      if (error) throw error;
      return (data ?? []) as Instructor[];
    },
  });

  const {
    data: availableAccounts = [],
    isLoading: accountsLoading,
    isError: accountsError,
    refetch: refetchAccounts,
  } = useQuery<AvailableAccount[]>({
    queryKey: ['available-instructor-accounts'],
    enabled: addOpen,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('instructor-admin', {
        body: { action: 'list_available_accounts' },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return (data?.accounts ?? []) as AvailableAccount[];
    },
  });

  const filtered = useMemo(() => instructors.filter(item => (
    item.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (item.professional_title || '').toLowerCase().includes(search.toLowerCase()) ||
    (item.subjects || []).join(' ').toLowerCase().includes(search.toLowerCase()) ||
    item.status.includes(search.toLowerCase())
  )), [instructors, search]);

  const filteredAccounts = useMemo(() => {
    const term = accountSearch.trim().toLowerCase();
    if (!term) return availableAccounts.slice(0, 40);
    return availableAccounts
      .filter(account => account.full_name.toLowerCase().includes(term) || (account.email || '').toLowerCase().includes(term))
      .slice(0, 80);
  }, [availableAccounts, accountSearch]);

  const openAddDialog = () => {
    setSelectedAccountId('');
    setNewFullName('');
    setNewProfessionalTitle('');
    setAccountSearch('');
    setAddOpen(true);
  };

  const selectAccount = (account: AvailableAccount) => {
    setSelectedAccountId(account.id);
    setNewFullName(account.full_name);
    setNewProfessionalTitle('');
  };

  const assignAccount = async () => {
    if (!selectedAccountId) {
      toast.error('Select an existing EduWarn account first.');
      return;
    }
    setAssigning(true);
    try {
      const { data, error } = await supabase.functions.invoke('instructor-admin', {
        body: {
          action: 'assign_account',
          user_id: selectedAccountId,
          full_name: newFullName.trim(),
          professional_title: newProfessionalTitle.trim(),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast.success(newFullName.trim() + ' has been added as an approved EduWarn instructor.');
      setAddOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-instructor-applications'] }),
        queryClient.invalidateQueries({ queryKey: ['available-instructor-accounts'] }),
        queryClient.invalidateQueries({ queryKey: ['public-instructors'] }),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not assign this account as an instructor.');
    } finally {
      setAssigning(false);
    }
  };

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
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Administration / Teaching team</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground">Instructor access</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Only accounts you add here receive instructor access. Their approved public profiles can be viewed by every learner, while the instructor workspace stays private to the assigned account.
          </p>
        </div>
        <Button onClick={openAddDialog} className="shrink-0"><UserPlus className="mr-2 h-4 w-4" /> Add existing account</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Instructor accounts</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{instructors.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Awaiting admin action</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{instructors.filter(i => i.status === 'pending').length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Public profiles</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{instructors.filter(i => i.status === 'approved').length}</p>
        </div>
      </div>

      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, subject or status" className="pl-9" />
      </div>

      {isLoading ? <div className="rounded-xl border border-border p-8 text-sm text-muted-foreground">Loading instructor accounts…</div>
      : isError ? <div className="rounded-xl border border-border p-8 text-sm text-destructive">Instructor records could not be loaded. Refresh and try again.</div>
      : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <GraduationCap className="mx-auto h-8 w-8 text-secondary" />
          <h2 className="mt-3 font-semibold text-foreground">No instructor accounts yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Choose an existing EduWarn account to give it instructor access. The account owner can then complete their teaching profile.</p>
          <Button onClick={openAddDialog} className="mt-5"><UserPlus className="mr-2 h-4 w-4" /> Add first instructor</Button>
        </div>
      ) : (
        <div className="space-y-4">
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
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{instructor.bio || 'The account owner has not completed their public biography yet.'}</p>
                  <div className="mt-3 flex flex-wrap gap-2">{(instructor.subjects || []).map(subject => <span key={subject} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-muted-foreground">{subject}</span>)}</div>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span>{instructor.experience_years ?? '—'} years experience</span>
                    <span>{(instructor.qualifications || []).length} qualification entries</span>
                    <span>Added {new Date(instructor.created_at).toLocaleDateString()}</span>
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
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Internal admin note</label>
                <Textarea rows={2} value={notes[instructor.id] ?? instructor.admin_notes ?? ''} onChange={e => setNotes(current => ({ ...current, [instructor.id]: e.target.value }))} placeholder="Private notes about this instructor account." />
                <div className="mt-3 flex flex-wrap gap-2">
                  {instructor.status !== 'approved' && <Button size="sm" onClick={() => review(instructor, 'approved')}><ShieldCheck className="mr-1.5 h-4 w-4" /> Approve & publish profile</Button>}
                  {instructor.status === 'approved' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'approved', !instructor.is_featured)}>{instructor.is_featured ? 'Remove featured status' : 'Feature instructor'}</Button>}
                  {instructor.status !== 'rejected' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'rejected', false)}><XCircle className="mr-1.5 h-4 w-4" /> Revoke public approval</Button>}
                  {instructor.status === 'approved' && <Button size="sm" variant="outline" onClick={() => review(instructor, 'suspended', false)}>Suspend instructor access</Button>}
                  {(instructor.status === 'suspended' || instructor.status === 'rejected') && <Button size="sm" variant="outline" onClick={() => review(instructor, 'approved', false)}><ShieldCheck className="mr-1.5 h-4 w-4" /> Restore instructor access</Button>}
                  <Button size="sm" variant="ghost" onClick={() => review(instructor, instructor.status, instructor.is_featured)}>Save note</Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add an existing account as an instructor</DialogTitle>
            <DialogDescription>
              Select an account that already exists in EduWarn. This immediately grants instructor workspace access and publishes a public profile. The selected person can complete their profile after signing in.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={accountSearch} onChange={e => setAccountSearch(e.target.value)} placeholder="Find account by name or email" className="pl-9" />
            </div>

            <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-border p-1">
              {accountsLoading ? <p className="p-4 text-sm text-muted-foreground">Loading EduWarn accounts…</p>
              : accountsError ? (
                <div className="p-4">
                  <p className="text-sm text-destructive">Could not load account list.</p>
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => refetchAccounts()}>Try again</Button>
                </div>
              ) : filteredAccounts.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">{availableAccounts.length ? 'No accounts match your search.' : 'There are no eligible accounts to add. Every existing account may already have instructor access.'}</p>
              ) : filteredAccounts.map(account => (
                <button key={account.id} type="button" onClick={() => selectAccount(account)} aria-pressed={selectedAccountId === account.id} className={'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ' + (selectedAccountId === account.id ? 'bg-[#F0EFFA] ring-1 ring-[#7375D8]' : 'hover:bg-subtle')}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-subtle text-secondary"><UserRound className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{account.full_name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{account.email || 'Email not available'}</span>
                  </span>
                  {selectedAccountId === account.id && <ShieldCheck className="h-5 w-5 shrink-0 text-[#5658BC]" />}
                </button>
              ))}
            </div>

            {selectedAccountId && (
              <div className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                  Public profile name
                  <Input value={newFullName} onChange={e => setNewFullName(e.target.value)} maxLength={120} />
                </label>
                <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                  Professional title <span className="font-normal text-muted-foreground">(optional)</span>
                  <Input value={newProfessionalTitle} onChange={e => setNewProfessionalTitle(e.target.value)} maxLength={120} placeholder="e.g. Science Educator" />
                </label>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)} disabled={assigning}>Cancel</Button>
            <Button onClick={assignAccount} disabled={assigning || accountsLoading || !selectedAccountId || newFullName.trim().length < 2}>
              <UserPlus className="mr-2 h-4 w-4" /> {assigning ? 'Adding instructor…' : 'Add as instructor'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InstructorsManager;

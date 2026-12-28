import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, Phone, Save, Inbox, Handshake, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type PartnershipStatus = 'new' | 'reviewing' | 'contacted' | 'accepted' | 'declined' | 'archived';
type CareerStatus = 'submitted' | 'reviewed' | 'archived';

const AdminSubmissions: React.FC = () => {
  const [view, setView] = useState<'partnerships' | 'career'>('partnerships');
  const [partnershipNotes, setPartnershipNotes] = useState<Record<string, string>>({});
  const [careerNotes, setCareerNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const client = supabase as any;

  const { data: partnerships = [], isLoading: partnershipsLoading, isError: partnershipsError } = useQuery({
    queryKey: ['admin-partnership-inquiries'],
    queryFn: async () => {
      const { data, error } = await client.from('partnership_inquiries').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: careerRequests = [], isLoading: careerLoading, isError: careerError } = useQuery({
    queryKey: ['admin-career-planning-requests'],
    queryFn: async () => {
      const { data, error } = await client.from('career_planning_requests').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const updatePartnership = async (item: any, status: PartnershipStatus) => {
    setSavingId(item.id);
    try {
      const { error } = await client.from('partnership_inquiries').update({
        status,
        admin_notes: partnershipNotes[item.id] ?? item.admin_notes ?? null,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('id', item.id);
      if (error) throw error;
      toast.success('Partnership enquiry updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin-partnership-inquiries'] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update this enquiry.');
    } finally {
      setSavingId(null);
    }
  };

  const updateCareerRequest = async (item: any, status: CareerStatus) => {
    setSavingId(item.id);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await client.from('career_planning_requests').update({
        status,
        admin_notes: careerNotes[item.id] ?? item.admin_notes ?? null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user?.id ?? null,
      }).eq('id', item.id);
      if (error) throw error;
      toast.success('Career planning request updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin-career-planning-requests'] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update this request.');
    } finally {
      setSavingId(null);
    }
  };

  const activeCount = partnerships.filter((item: any) => item.status === 'new' || item.status === 'reviewing').length;
  const pendingCareerCount = careerRequests.filter((item: any) => item.status === 'submitted').length;

  return (
    <main className="space-y-8">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Administration / Records</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Form submissions</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Review enquiries, update their status, record internal notes and contact the people or organisations that submitted them.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Handshake className="h-4 w-4"/>Partnership enquiries</div><p className="mt-2 text-3xl font-semibold tabular-nums">{partnerships.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Inbox className="h-4 w-4"/>Awaiting partnership review</div><p className="mt-2 text-3xl font-semibold tabular-nums">{activeCount}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><ClipboardList className="h-4 w-4"/>Career plans</div><p className="mt-2 text-3xl font-semibold tabular-nums">{careerRequests.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Inbox className="h-4 w-4"/>Awaiting career review</div><p className="mt-2 text-3xl font-semibold tabular-nums">{pendingCareerCount}</p></div>
      </section>

      <div className="flex flex-wrap gap-2 border-b border-border">
        <button type="button" onClick={() => setView('partnerships')} className={'border-b-2 px-4 py-3 text-sm font-medium transition-colors ' + (view === 'partnerships' ? 'border-secondary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>Partnership enquiries</button>
        <button type="button" onClick={() => setView('career')} className={'border-b-2 px-4 py-3 text-sm font-medium transition-colors ' + (view === 'career' ? 'border-secondary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>Career planning</button>
      </div>

      {view === 'partnerships' ? (
        <section className="space-y-4">
          {partnershipsLoading ? <p className="text-sm text-muted-foreground">Loading partnership enquiries…</p>
          : partnershipsError ? <p className="rounded-xl border border-border p-8 text-sm text-destructive">Partnership enquiries could not be loaded.</p>
          : partnerships.length === 0 ? <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No partnership enquiries have been submitted.</p>
          : partnerships.map((item: any) => (
            <article key={item.id} className="rounded-xl border border-border bg-card p-5 md:p-6">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{item.partnership_type.replace(/-/g, ' ')} · {new Date(item.created_at).toLocaleString()}</p>
                  <h2 className="mt-2 text-xl font-semibold text-foreground">{item.organization_name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{item.contact_person} · {item.location}</p>
                </div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status
                  <select aria-label={'Status for ' + item.organization_name} value={item.status} onChange={event => updatePartnership(item, event.target.value as PartnershipStatus)} disabled={savingId === item.id} className="mt-1 block h-10 rounded-lg border border-input bg-background px-3 text-sm font-medium normal-case text-foreground">
                    {['new','reviewing','contacted','accepted','declined','archived'].map((status) => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <a className="inline-flex items-center gap-1.5 font-medium text-secondary hover:underline" href={'mailto:' + item.email}><Mail className="h-4 w-4"/>{item.email}</a>
                <a className="inline-flex items-center gap-1.5 font-medium text-secondary hover:underline" href={'tel:' + item.phone}><Phone className="h-4 w-4"/>{item.phone}</a>
                {item.website && <a className="break-all text-secondary hover:underline" href={item.website} target="_blank" rel="noreferrer">{item.website}</a>}
              </div>
              <div className="mt-5 grid gap-4 border-t border-border pt-4 md:grid-cols-2">
                <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Organisation</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.organization_description}</p></div>
                <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Proposal</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.proposal || 'No additional proposal provided.'}</p></div>
              </div>
              <div className="mt-5 border-t border-border pt-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Internal notes
                  <Textarea className="mt-2 text-sm font-normal normal-case" rows={2} value={partnershipNotes[item.id] ?? item.admin_notes ?? ''} onChange={e => setPartnershipNotes(current => ({...current, [item.id]: e.target.value}))} placeholder="Record review findings and follow-up."/>
                </label>
                <Button size="sm" className="mt-3" onClick={() => updatePartnership(item, item.status as PartnershipStatus)} disabled={savingId === item.id}><Save className="mr-2 h-4 w-4"/>Save notes and status</Button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="space-y-4">
          {careerLoading ? <p className="text-sm text-muted-foreground">Loading career planning requests…</p>
          : careerError ? <p className="rounded-xl border border-border p-8 text-sm text-destructive">Career planning requests could not be loaded.</p>
          : careerRequests.length === 0 ? <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No career planning requests have been submitted.</p>
          : careerRequests.map((item: any) => (
            <article key={item.id} className="rounded-xl border border-border bg-card p-5 md:p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div><p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{new Date(item.created_at).toLocaleString()}</p><h2 className="mt-2 text-xl font-semibold">{item.full_name || 'Unnamed learner'}</h2><p className="mt-1 text-sm text-muted-foreground">{item.focus_area || 'Area not specified'}</p></div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status
                  <select aria-label={'Status for ' + (item.full_name || 'career request')} value={item.status} onChange={event => updateCareerRequest(item, event.target.value as CareerStatus)} disabled={savingId === item.id} className="mt-1 block h-10 rounded-lg border border-input bg-background px-3 text-sm font-medium normal-case text-foreground">
                    {['submitted','reviewed','archived'].map(status => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {item.contact_email ? <a className="inline-flex items-center gap-1.5 text-secondary hover:underline" href={'mailto:' + item.contact_email}><Mail className="h-4 w-4"/>{item.contact_email}</a> : <span className="text-muted-foreground">No email provided</span>}
                {item.contact_phone && <a className="inline-flex items-center gap-1.5 text-secondary hover:underline" href={'tel:' + item.contact_phone}><Phone className="h-4 w-4"/>{item.contact_phone}</a>}
              </div>
              <div className="mt-5 grid gap-4 border-t border-border pt-4 md:grid-cols-2">
                <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Interests and strengths</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.interests}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.strengths || 'Strengths not provided.'}</p></div>
                <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Goal and circumstances</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.goal}</p><p className="mt-2 text-sm text-muted-foreground">{item.financial_situation}</p></div>
              </div>
              <details className="mt-4 border-t border-border pt-4">
                <summary className="cursor-pointer text-sm font-semibold text-secondary">View saved roadmap</summary>
                <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-4 text-xs leading-5">{JSON.stringify(item.generated_plan, null, 2)}</pre>
              </details>
              <div className="mt-5 border-t border-border pt-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Internal notes
                  <Textarea className="mt-2 text-sm font-normal normal-case" rows={2} value={careerNotes[item.id] ?? item.admin_notes ?? ''} onChange={e => setCareerNotes(current => ({...current, [item.id]: e.target.value}))} placeholder="Record follow-up and review notes."/>
                </label>
                <Button size="sm" className="mt-3" onClick={() => updateCareerRequest(item, item.status as CareerStatus)} disabled={savingId === item.id}><Save className="mr-2 h-4 w-4"/>Save notes and status</Button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};

export default AdminSubmissions;

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

type PartnershipStatus = 'new' | 'reviewing' | 'contacted' | 'accepted' | 'declined' | 'archived';

const AdminSubmissions: React.FC = () => {
  const [view, setView] = useState<'partnerships' | 'career'>('partnerships');
  const queryClient = useQueryClient();

  const { data: partnerships = [], isLoading: partnershipsLoading } = useQuery({
    queryKey: ['admin-partnership-inquiries'],
    queryFn: async () => {
      const { data, error } = await supabase.from('partnership_inquiries')
        .select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: careerRequests = [], isLoading: careerLoading } = useQuery({
    queryKey: ['admin-career-planning-requests'],
    queryFn: async () => {
      const { data, error } = await supabase.from('career_planning_requests')
        .select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const updateStatus = async (id: string, status: PartnershipStatus) => {
    const { error } = await supabase.from('partnership_inquiries')
      .update({ status, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', id);
    if (error) throw error;
    await queryClient.invalidateQueries({ queryKey: ['admin-partnership-inquiries'] });
  };

  const activeCount = partnerships.filter((item) => item.status === 'new' || item.status === 'reviewing').length;

  return (
    <main className="space-y-8">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Administration / Records</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Submissions</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Review partnership proposals and learner planning requests. Each form stores its own structured record.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Partnership enquiries</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{partnerships.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Awaiting review</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Career plans</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{careerRequests.length}</p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 border-b border-border">
        <button type="button" onClick={() => setView('partnerships')} className={'border-b-2 px-4 py-3 text-sm font-medium transition-colors ' + (view === 'partnerships' ? 'border-secondary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>Partnership enquiries</button>
        <button type="button" onClick={() => setView('career')} className={'border-b-2 px-4 py-3 text-sm font-medium transition-colors ' + (view === 'career' ? 'border-secondary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>Career planning</button>
      </div>

      {view === 'partnerships' ? (
        <section className="space-y-4">
          {partnershipsLoading ? <p className="text-sm text-muted-foreground">Loading partnership enquiries…</p> :
            partnerships.length === 0 ? <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No partnership enquiries have been submitted.</p> :
            partnerships.map((item) => (
              <article key={item.id} className="rounded-xl border border-border bg-card p-5 md:p-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{item.partnership_type.replace(/-/g, ' ')} · {format(new Date(item.created_at), 'dd MMM yyyy')}</p>
                    <h2 className="mt-2 text-xl font-semibold text-foreground">{item.organization_name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{item.contact_person} · {item.location}</p>
                  </div>
                  <select aria-label={'Status for ' + item.organization_name} value={item.status} onChange={(event) => updateStatus(item.id, event.target.value as PartnershipStatus)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
                    {['new','reviewing','contacted','accepted','declined','archived'].map((status) => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                  <p><span className="text-muted-foreground">Email:</span> <a className="font-medium text-secondary hover:underline" href={'mailto:' + item.email}>{item.email}</a></p>
                  <p><span className="text-muted-foreground">Phone:</span> <a className="font-medium text-secondary hover:underline" href={'tel:' + item.phone}>{item.phone}</a></p>
                  {item.website && <p className="break-all sm:col-span-2"><span className="text-muted-foreground">Website:</span> {item.website}</p>}
                </div>
                <div className="mt-5 grid gap-4 border-t border-border pt-4 md:grid-cols-2">
                  <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Organisation</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.organization_description}</p></div>
                  <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Proposal</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.proposal || 'No additional proposal provided.'}</p></div>
                </div>
              </article>
            ))}
        </section>
      ) : (
        <section className="space-y-4">
          {careerLoading ? <p className="text-sm text-muted-foreground">Loading career planning requests…</p> :
            careerRequests.length === 0 ? <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No career planning requests have been submitted.</p> :
            careerRequests.map((item) => (
              <article key={item.id} className="rounded-xl border border-border bg-card p-5 md:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div><p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{format(new Date(item.created_at), 'dd MMM yyyy, h:mm a')}</p><h2 className="mt-2 text-xl font-semibold">{item.full_name || 'Unnamed learner'}</h2><p className="mt-1 text-sm text-muted-foreground">{item.focus_area || 'Area not specified'}</p></div>
                  <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{item.status}</span>
                </div>
                <div className="mt-5 grid gap-4 border-t border-border pt-4 md:grid-cols-2">
                  <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Interests and strengths</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.interests}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.strengths || 'Strengths not provided.'}</p></div>
                  <div><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Goal and circumstances</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.goal}</p><p className="mt-2 text-sm text-muted-foreground">{item.financial_situation}</p></div>
                </div>
                <details className="mt-4 border-t border-border pt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-secondary">View saved roadmap</summary>
                  <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-4 text-xs leading-5">{JSON.stringify(item.generated_plan, null, 2)}</pre>
                </details>
              </article>
            ))}
        </section>
      )}
    </main>
  );
};

export default AdminSubmissions;

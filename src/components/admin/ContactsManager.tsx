import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Search, Phone, MessageSquare, Mail, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { initiateWhatsAppChat } from '@/utils/contactHelpers';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import type { Contact } from '@/types/database';
import { useAdminContacts } from '@/hooks/useAdminContacts';

type ContactStatus = 'new' | 'reviewing' | 'contacted' | 'resolved' | 'archived';
type ManagedContact = Contact & { status?: ContactStatus; admin_notes?: string | null; reviewed_at?: string | null };

const statusOptions: ContactStatus[] = ['new', 'reviewing', 'contacted', 'resolved', 'archived'];

const ContactsManager: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewContactData, setViewContactData] = useState<ManagedContact | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<ContactStatus>('new');
  const [saving, setSaving] = useState(false);
  const { data: contacts = [], isLoading, isError } = useAdminContacts();

  const filteredContacts = useMemo(() => (contacts as ManagedContact[]).filter(contact =>
    contact.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.phone.includes(searchTerm) ||
    contact.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.message.toLowerCase().includes(searchTerm.toLowerCase())
  ), [contacts, searchTerm]);

  const openContact = (contact: ManagedContact) => {
    setViewContactData(contact);
    setNotes(contact.admin_notes || '');
    setStatus(contact.status || 'new');
  };

  const saveReview = async () => {
    if (!viewContactData) return;
    setSaving(true);
    try {
      const { error } = await (supabase as any).from('contacts').update({
        status,
        admin_notes: notes.trim() || null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: (await supabase.auth.getUser()).data.user?.id ?? null,
      }).eq('id', viewContactData.id);
      if (error) throw error;
      toast.success('Contact record updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      setViewContactData(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update this contact.');
    } finally {
      setSaving(false);
    }
  };

  const openWhatsApp = (phone: string) => initiateWhatsAppChat(phone, 'Hello, this is EduWarn Nepal following up on your message.');

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Administration / Inbox</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">Contact enquiries</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review messages, record follow-up notes, update their status and contact the sender directly.</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">All messages</p><p className="mt-2 text-3xl font-semibold tabular-nums">{contacts.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">New</p><p className="mt-2 text-3xl font-semibold tabular-nums">{(contacts as ManagedContact[]).filter(c => !c.status || c.status === 'new').length}</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">Resolved</p><p className="mt-2 text-3xl font-semibold tabular-nums">{(contacts as ManagedContact[]).filter(c => c.status === 'resolved').length}</p></div>
      </div>
      <div className="relative max-w-lg"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search name, email, phone or message…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" /></div>
      {isLoading ? <div className="flex h-40 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-secondary" /></div>
      : isError ? <div className="rounded-xl border border-border p-8 text-center text-sm text-destructive">Contact messages could not be loaded.</div>
      : filteredContacts.length === 0 ? <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No contact messages found.</div>
      : <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Sender</TableHead><TableHead>Subject</TableHead><TableHead>Status</TableHead><TableHead>Received</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>{filteredContacts.map(raw => {
            const contact = raw as ManagedContact;
            return <TableRow key={contact.id}>
              <TableCell><div className="font-medium text-foreground">{contact.full_name}</div><a href={'mailto:' + contact.email} className="text-xs text-secondary hover:underline">{contact.email}</a><div className="mt-1 text-xs text-muted-foreground">{contact.phone}</div></TableCell>
              <TableCell className="max-w-[250px]"><p className="truncate font-medium">{contact.subject}</p><p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{contact.message}</p></TableCell>
              <TableCell><Badge variant={contact.status === 'resolved' ? 'secondary' : contact.status === 'new' || !contact.status ? 'default' : 'outline'}>{contact.status || 'new'}</Badge></TableCell>
              <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{new Date(contact.created_at).toLocaleDateString()}</TableCell>
              <TableCell><div className="flex justify-end gap-1">
                <Button size="sm" variant="outline" onClick={() => openContact(contact)}><MessageSquare className="h-4 w-4" /><span className="sr-only">View enquiry</span></Button>
                <Button size="sm" variant="outline" asChild><a href={'mailto:' + contact.email + '?subject=' + encodeURIComponent('Re: ' + contact.subject)}><Mail className="h-4 w-4" /><span className="sr-only">Email sender</span></a></Button>
                <Button size="sm" variant="outline" asChild><a href={'tel:' + contact.phone}><Phone className="h-4 w-4" /><span className="sr-only">Call sender</span></a></Button>
              </div></TableCell>
            </TableRow>;
          })}</TableBody>
        </Table>
      </div>}
      <Dialog open={!!viewContactData} onOpenChange={open => { if (!open) setViewContactData(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Contact enquiry</DialogTitle><DialogDescription>{viewContactData && new Date(viewContactData.created_at).toLocaleString()}</DialogDescription></DialogHeader>
          {viewContactData && <div className="max-h-[65vh] space-y-5 overflow-y-auto pr-1">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</p><p className="mt-1 font-medium">{viewContactData.full_name}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</p><a className="mt-1 block text-secondary hover:underline" href={'mailto:' + viewContactData.email}>{viewContactData.email}</a></div>
              <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone</p><a className="mt-1 block text-secondary hover:underline" href={'tel:' + viewContactData.phone}>{viewContactData.phone}</a></div>
              <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">WhatsApp permission</p><p className="mt-1 text-sm">{viewContactData.whatsapp_opted_in ? 'Opted in' : 'Not opted in'}</p></div>
            </div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Subject</p><p className="mt-1 font-medium">{viewContactData.subject}</p></div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Message</p><p className="mt-2 whitespace-pre-wrap rounded-lg bg-subtle p-4 text-sm leading-6">{viewContactData.message}</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">Status<select value={status} onChange={e => setStatus(e.target.value as ContactStatus)} className="h-10 w-full rounded-lg border border-input bg-background px-3">{statusOptions.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
              <div className="space-y-2"><p className="text-sm font-medium">Contact sender</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" asChild><a href={'mailto:' + viewContactData.email}><Mail className="mr-1.5 h-4 w-4" /> Email</a></Button><Button size="sm" variant="outline" asChild><a href={'tel:' + viewContactData.phone}><Phone className="mr-1.5 h-4 w-4" /> Call</a></Button>{viewContactData.whatsapp_opted_in && <Button size="sm" variant="outline" onClick={() => openWhatsApp(viewContactData.phone)}><MessageSquare className="mr-1.5 h-4 w-4" /> WhatsApp</Button>}</div></div>
            </div>
            <label className="block space-y-2 text-sm font-medium">Internal admin notes<Textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Record who handled this and any promised follow-up. These notes are not visible to the sender." /></label>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setViewContactData(null)}>Close</Button><Button onClick={saveReview} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save review</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContactsManager;

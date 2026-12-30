import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { FilePlus2, Pencil, Trash2, ExternalLink } from 'lucide-react';

type Resource = { id: string; title: string; slug: string; summary: string; resource_type: string; subject: string; grade_level: string; file_url: string; thumbnail_url: string | null; tags: string[]; published: boolean; featured: boolean };
type Draft = Omit<Resource, 'id'>;
const blank: Draft = { title: '', slug: '', summary: '', resource_type: 'model_question_set', subject: '', grade_level: '', file_url: '', thumbnail_url: '', tags: [], published: false, featured: false };
const labels: Record<string,string> = { model_question_set:'Model question sets', solution:'Solved papers & solutions', formula_sheet:'Formula sheets', research_paper:'Research papers', exam_kit:'Exam kits', notes:'Study notes', worksheet:'Worksheets', reference:'Reference material' };

const AdminResourceManager: React.FC = () => {
  const { user } = useAuth();
  const [items,setItems] = useState<Resource[]>([]);
  const [draft,setDraft] = useState<Draft>(blank);
  const [editing,setEditing] = useState<string|null>(null);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [filter,setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    const { data,error } = await (supabase as any).from('resource_items').select('*').order('created_at',{ascending:false});
    if(error) toast.error('Resources could not be loaded: '+error.message);
    else setItems((data ?? []) as Resource[]);
    setLoading(false);
  };
  useEffect(()=>{ void load(); },[]);

  const set = (key: keyof Draft,value: string|boolean|string[]) => setDraft(current=>({...current,[key]:value}));
  const uploadResourceFile = async (file: File) => {
    if (!user) { toast.error('Sign in with an administrator account to upload resources.'); return; }
    const allowed = ['application/pdf','image/jpeg','image/png','image/webp','image/gif','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/plain'];
    if (!allowed.includes(file.type)) { toast.error('Use a PDF, image, Word, PowerPoint, Excel or text file.'); return; }
    if (file.size > 50 * 1024 * 1024) { toast.error('The file must be 50 MB or smaller.'); return; }
    setUploading(true);
    try {
      const safeName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^-+|-+$/g,'');
      const path = 'published/' + user.id + '/' + crypto.randomUUID() + '-' + (safeName || 'resource');
      const { error } = await supabase.storage.from('resources').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});
      if (error) throw error;
      const { data } = supabase.storage.from('resources').getPublicUrl(path);
      setDraft(current=>({...current,file_url:data.publicUrl}));
      toast.success('File uploaded. Save the resource to publish or keep it as a draft.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'File upload failed.');
    } finally { setUploading(false); }
  };
  const edit = (item:Resource) => {
    setEditing(item.id);
    setDraft({title:item.title,slug:item.slug,summary:item.summary,resource_type:item.resource_type,subject:item.subject,grade_level:item.grade_level,file_url:item.file_url,thumbnail_url:item.thumbnail_url||'',tags:item.tags||[],published:item.published,featured:item.featured});
    window.scrollTo({top:0,behavior:'smooth'});
  };
  const reset = () => {setEditing(null);setDraft(blank);};
  const save = async (event:React.FormEvent) => {
    event.preventDefault();
    if(!user) return;
    if(!draft.title.trim()||!draft.slug.trim()||!draft.file_url.trim()){toast.error('Title, slug and resource URL are required.');return;}
    try {
      new URL(draft.file_url);
      if(draft.thumbnail_url) new URL(draft.thumbnail_url);
    } catch { toast.error('Enter valid http(s) URLs for the file and thumbnail.');return; }
    setSaving(true);
    const payload={...draft,title:draft.title.trim(),slug:draft.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g,'-'),file_url:draft.file_url.trim(),thumbnail_url:draft.thumbnail_url||null,updated_at:new Date().toISOString()};
    const query=(supabase as any).from('resource_items');
    const result=editing?await query.update(payload).eq('id',editing):await query.insert({...payload,created_by:user.id});
    if(result.error) toast.error(result.error.message);
    else {toast.success(editing?'Resource updated':'Resource added');reset();await load();}
    setSaving(false);
  };
  const remove = async (id:string) => {
    if(!window.confirm('Delete this resource?')) return;
    const {error}=await (supabase as any).from('resource_items').delete().eq('id',id);
    if(error) toast.error(error.message); else {toast.success('Resource deleted');await load();}
  };
  const visible=items.filter(item=>filter==='all'||item.resource_type===filter);
  return <div className="space-y-7">
    <header><p className="text-xs font-bold uppercase tracking-[.18em] text-secondary">Resource desk</p><h1 className="mt-2 text-3xl font-bold">Manage learning resources</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Publish exam materials, model sets, worked solutions, formula sheets and research documents. These are separate from structured courses and articles.</p></header>
    <Card className="border-[#DEDCD5] shadow-none"><CardHeader><CardTitle className="flex items-center gap-2">{editing?<Pencil className="h-4 w-4"/>:<FilePlus2 className="h-4 w-4"/>}{editing?'Edit resource':'Add a resource'}</CardTitle></CardHeader><CardContent>
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">Resource title<Input value={draft.title} onChange={e=>{const title=e.target.value;setDraft(d=>({...d,title,slug:editing?d.slug:title.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}));}} required/></label>
          <label className="space-y-1.5 text-sm font-medium">URL slug<Input value={draft.slug} onChange={e=>set('slug',e.target.value)} required/></label>
          <label className="space-y-1.5 text-sm font-medium">Resource kind<select value={draft.resource_type} onChange={e=>set('resource_type',e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3">{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
          <label className="space-y-1.5 text-sm font-medium">Subject<Input value={draft.subject} onChange={e=>set('subject',e.target.value)} placeholder="Science, Mathematics…"/></label>
          <label className="space-y-1.5 text-sm font-medium">Grade / level<Input value={draft.grade_level} onChange={e=>set('grade_level',e.target.value)} placeholder="Grade 10 / SEE / B.Ed."/></label>
          <label className="space-y-1.5 text-sm font-medium">File or external resource URL<Input type="url" value={draft.file_url} onChange={e=>set('file_url',e.target.value)} required placeholder="https://…"/></label>
          <div className="space-y-2 rounded-xl border border-dashed border-border bg-subtle/40 p-4 md:col-span-2">
            <label className="block text-sm font-semibold">Or upload a file directly</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt" disabled={uploading} onChange={e=>{const file=e.target.files?.[0];if(file)void uploadResourceFile(file);e.currentTarget.value='';}} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#171B2A] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"/>
            <p className="text-xs text-muted-foreground">{uploading?'Uploading file…':'PDF, images, Word, PowerPoint, Excel or text · maximum 50 MB. Uploaded files are stored in EduWarn and can be downloaded publicly after publication.'}</p>
            {draft.file_url&&<a href={draft.file_url} target="_blank" rel="noreferrer" className="block break-all text-xs font-semibold text-secondary underline">Current file attached — preview</a>}
          </div>
          <label className="space-y-1.5 text-sm font-medium md:col-span-2">Thumbnail URL (optional)<Input type="url" value={draft.thumbnail_url||''} onChange={e=>set('thumbnail_url',e.target.value)} placeholder="https://…"/></label>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">What is inside?<Textarea rows={3} value={draft.summary} onChange={e=>set('summary',e.target.value)} placeholder="A short, specific description of this resource."/></label>
        <label className="block space-y-1.5 text-sm font-medium">Tags, separated by commas<Input value={draft.tags.join(', ')} onChange={e=>set('tags',e.target.value.split(',').map(t=>t.trim()).filter(Boolean))}/></label>
        <div className="flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={draft.published} onChange={e=>set('published',e.target.checked)}/> Publish publicly</label><label className="flex items-center gap-2"><input type="checkbox" checked={draft.featured} onChange={e=>set('featured',e.target.checked)}/> Feature on homepage</label></div>
        <div className="flex flex-wrap gap-2"><Button type="submit" disabled={saving||uploading}>{uploading?'Uploading…':saving?'Saving…':editing?'Save changes':'Add resource'}</Button>{editing&&<Button type="button" variant="outline" onClick={reset}>Cancel</Button>}</div>
      </form>
    </CardContent></Card>
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Published and draft resources <span className="text-sm font-normal text-muted-foreground">({items.length})</span></h2><select value={filter} onChange={e=>setFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="all">All types</option>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></div>
    {loading?<p className="py-8 text-sm text-muted-foreground">Loading resources…</p>:visible.length===0?<p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No resources in this category yet.</p>:<div className="divide-y divide-border rounded-xl border border-border bg-card">{visible.map(item=><div key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.title}</h3><span className="rounded-full bg-subtle px-2 py-1 text-[10px] font-semibold">{labels[item.resource_type]}</span><span className={'text-[10px] font-semibold '+(item.published?'text-emerald-700':'text-amber-700')}>{item.published?'Published':'Draft'}</span></div><p className="mt-1 text-xs text-muted-foreground">{item.subject} · {item.grade_level}</p></div><a href={item.file_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-secondary"><ExternalLink className="mr-1 inline h-3.5 w-3.5"/>Preview</a><Button type="button" variant="outline" size="sm" onClick={()=>edit(item)}>Edit</Button><Button type="button" variant="ghost" size="sm" onClick={()=>void remove(item.id)}><Trash2 className="h-4 w-4"/></Button></div>)}</div>}
  </div>;
};
export default AdminResourceManager;
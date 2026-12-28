import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { GraduationCap, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type Instructor = { id: string; full_name: string; professional_title: string | null; avatar_url: string | null };
type Assignment = { instructor_id: string; is_primary: boolean; display_order: number };

export default function LessonInstructorAssignment({ lessonId, lessonTitle, compact = false }: { lessonId: string; lessonTitle: string; compact?: boolean }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const instructorsQuery = useQuery<Instructor[]>({
    queryKey: ['approved-instructors-for-course-editor'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('instructors').select('id,full_name,professional_title,avatar_url').eq('status','approved').order('full_name');
      if (error) throw error;
      return data ?? [];
    },
  });
  const assignmentsQuery = useQuery<Assignment[]>({
    queryKey: ['lesson-instructor-assignment', lessonId],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('course_lesson_instructors').select('instructor_id,is_primary,display_order').eq('lesson_id',lessonId).order('display_order');
      if (error) throw error;
      return data ?? [];
    },
  });
  useEffect(() => {
    if (open && !assignmentsQuery.isLoading && assignmentsQuery.data) {
      setSelected([...assignmentsQuery.data].sort((a,b) => Number(b.is_primary)-Number(a.is_primary) || a.display_order-b.display_order).map(row=>row.instructor_id));
    }
  }, [open, assignmentsQuery.data, assignmentsQuery.isLoading]);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const available = new Set((instructorsQuery.data ?? []).map(item=>item.id));
      if (selected.some(id=>!available.has(id))) throw new Error('An instructor is no longer approved. Refresh and try again.');
      const client = supabase as any;
      const { error: removeError } = await client.from('course_lesson_instructors').delete().eq('lesson_id',lessonId);
      if (removeError) throw removeError;
      if (selected.length) {
        const { error } = await client.from('course_lesson_instructors').insert(selected.map((id,index)=>({lesson_id:lessonId,instructor_id:id,is_primary:index===0,display_order:index})));
        if (error) throw error;
      }
      await Promise.all([
        qc.invalidateQueries({queryKey:['lesson-instructor-assignment',lessonId]}),
        qc.invalidateQueries({queryKey:['course-player-content']}),
        qc.invalidateQueries({queryKey:['course-content']}),
      ]);
      toast.success(selected.length ? 'Lesson instructors saved.' : 'Lesson instructors cleared.');
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save lesson instructors.');
      await assignmentsQuery.refetch();
    } finally { setSaving(false); }
  };

  const instructors = instructorsQuery.data ?? [];
  const loading = instructorsQuery.isLoading || assignmentsQuery.isLoading || assignmentsQuery.isFetching;
  return <>
    <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={()=>setOpen(true)} aria-label={`Manage instructors for ${lessonTitle}`}>
      <GraduationCap className="h-4 w-4"/>{compact ? 'Assign' : 'Lesson instructors'}
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[88vh] overflow-hidden sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Lesson instructors</DialogTitle>
          <DialogDescription>Select the approved instructors responsible for “{lessonTitle}”. The first selected instructor is primary. This assignment is independent of the course-level instructors.</DialogDescription>
        </DialogHeader>
        <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
          {loading ? <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin"/>Loading instructors…</div>
          : instructorsQuery.isError || assignmentsQuery.isError ? <p className="py-8 text-center text-sm text-muted-foreground">Could not load instructors or existing assignments. Close and retry.</p>
          : instructors.length ? instructors.map(person=>{
            const checked=selected.includes(person.id);
            return <label key={person.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${checked?'border-secondary bg-secondary/5':'border-border hover:bg-subtle'}`}>
              <input type="checkbox" checked={checked} onChange={e=>setSelected(current=>e.target.checked?[...current,person.id]:current.filter(id=>id!==person.id))} className="h-4 w-4"/>
              {person.avatar_url ? <img src={person.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover"/> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle text-secondary"><GraduationCap className="h-5 w-5"/></span>}
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{person.full_name}</span><span className="block truncate text-xs text-muted-foreground">{person.professional_title || 'EduWarn instructor'}</span></span>
              {selected[0]===person.id && <span className="text-[10px] font-semibold text-secondary">Primary</span>}
            </label>;
          }) : <p className="py-8 text-center text-sm text-muted-foreground">No approved instructors yet. Assign accounts in Admin → Instructors first.</p>}
        </div>
        <DialogFooter className="items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-xs text-muted-foreground">{selected.length} selected</span>
          <div className="flex gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)} disabled={saving}>Cancel</Button><Button type="button" onClick={save} disabled={loading || saving || instructorsQuery.isError || assignmentsQuery.isError}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}Save instructors</Button></div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}

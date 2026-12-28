import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { GraduationCap, Loader2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type InstructorOption = {
  id: string;
  full_name: string;
  professional_title: string | null;
  avatar_url: string | null;
};

type CourseInstructorRow = {
  instructor_id: string;
  is_primary: boolean;
  display_order: number;
};

type CourseInstructorAssignmentProps = {
  courseId: string;
  courseTitle: string;
  compact?: boolean;
};

const CourseInstructorAssignment: React.FC<CourseInstructorAssignmentProps> = ({
  courseId,
  courseTitle,
  compact = false,
}) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const { data: instructors = [], isLoading: instructorsLoading, isError: instructorsError } = useQuery<InstructorOption[]>({
    queryKey: ['approved-instructors-for-course-editor'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('instructors')
        .select('id,full_name,professional_title,avatar_url')
        .eq('status', 'approved')
        .order('full_name');
      if (error) throw error;
      return (data ?? []) as InstructorOption[];
    },
  });

  const {
    data: assignments = [],
    isLoading: assignmentsLoading,
    isFetching: assignmentsFetching,
    isError: assignmentsError,
    refetch: refetchAssignments,
  } = useQuery<CourseInstructorRow[]>({
    queryKey: ['admin-course-instructor-assignment', courseId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('course_instructors')
        .select('instructor_id,is_primary,display_order')
        .eq('course_id', courseId)
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data ?? []) as CourseInstructorRow[];
    },
    enabled: open && !!courseId,
  });

  useEffect(() => {
    if (!open || assignmentsLoading) return;
    const ordered = [...assignments].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order,
    );
    setSelectedIds(ordered.map(row => row.instructor_id));
  }, [open, assignments, assignmentsLoading]);

  const saveAssignments = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const client = supabase as any;
      if (selectedIds.length) {
        const { data: approvedRows, error: approvedError } = await client.from('instructors')
          .select('id')
          .eq('status', 'approved')
          .in('id', selectedIds);
        if (approvedError) throw approvedError;
        const approvedIds = new Set((approvedRows ?? []).map((row: { id: string }) => row.id));
        if (selectedIds.some(id => !approvedIds.has(id))) {
          throw new Error('An instructor is no longer approved. Refresh the list and select from the available instructors.');
        }
      }

      const selectedInstructors = selectedIds.map(id => instructors.find(item => item.id === id));
      if (selectedInstructors.some(item => !item)) {
        throw new Error('An instructor is no longer available. Refresh the list and try again.');
      }

      const { error: deleteError } = await client.from('course_instructors')
        .delete()
        .eq('course_id', courseId);
      if (deleteError) throw deleteError;

      const validInstructors = selectedInstructors as InstructorOption[];
      if (validInstructors.length) {
        const { error: insertError } = await client.from('course_instructors').insert(
          validInstructors.map((instructor, index) => ({
            course_id: courseId,
            instructor_id: instructor.id,
            is_primary: index === 0,
            display_order: index,
          })),
        );
        if (insertError) throw insertError;
      }

      const { error: courseError } = await client.from('courses')
        .update({
          instructor: validInstructors[0]?.full_name ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', courseId);
      if (courseError) throw courseError;

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-course-instructor-assignment', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['course-instructors', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['course', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['course-detail', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['admin-courses'] }),
        queryClient.invalidateQueries({ queryKey: ['courses-published'] }),
      ]);

      toast.success(validInstructors.length
        ? `${validInstructors.length} instructor${validInstructors.length === 1 ? '' : 's'} assigned to this course.`
        : 'Course instructor assignments cleared.');
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update course instructors.');
      await queryClient.invalidateQueries({ queryKey: ['admin-course-instructor-assignment', courseId] });
    } finally {
      setSaving(false);
    }
  };

  const loading = instructorsLoading || assignmentsLoading || assignmentsFetching;

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="gap-1.5"
        onClick={() => setOpen(true)}
        aria-label={`Manage instructors for ${courseTitle}`}
      >
        <GraduationCap className="h-4 w-4" />
        {compact ? 'Instructors' : 'Manage instructors'}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] overflow-hidden sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Course instructors</DialogTitle>
            <DialogDescription>
              Assign approved EduWarn instructors to <strong>{courseTitle}</strong>. You can select more than one; the first selected instructor is the primary instructor shown first to learners.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[56vh] space-y-2 overflow-y-auto pr-1">
            {assignmentsError ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <p className="text-sm font-medium text-foreground">Could not load the current course assignments.</p>
                <p className="mt-1 text-xs text-muted-foreground">No changes have been made. Retry before saving.</p>
                <Button type="button" size="sm" variant="outline" className="mt-4" onClick={() => void refetchAssignments()}>Retry</Button>
              </div>
            ) : instructorsError ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Approved instructors could not be loaded. Close this window and try again.</p>
            ) : loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading instructor list…
              </div>
            ) : instructors.length ? (
              instructors.map(instructor => {
                const checked = selectedIds.includes(instructor.id);
                const isPrimary = selectedIds[0] === instructor.id;
                return (
                  <label
                    key={instructor.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${checked ? 'border-secondary bg-secondary/5' : 'border-border hover:bg-subtle'}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={event => setSelectedIds(current => event.target.checked
                        ? [...current, instructor.id]
                        : current.filter(id => id !== instructor.id))}
                      className="h-4 w-4 shrink-0 rounded border-input"
                    />
                    {instructor.avatar_url ? (
                      <img src={instructor.avatar_url} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-subtle text-secondary">
                        <GraduationCap className="h-5 w-5" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-foreground">{instructor.full_name}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{instructor.professional_title || 'EduWarn instructor'}</span>
                    </span>
                    {isPrimary && (
                      <span className="shrink-0 rounded-full bg-secondary/10 px-2 py-1 text-[10px] font-semibold text-secondary">
                        Primary
                      </span>
                    )}
                  </label>
                );
              })
            ) : (
              <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <UserPlus className="mx-auto h-6 w-6 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium text-foreground">No approved instructors available</p>
                <p className="mt-1 text-xs text-muted-foreground">An admin must first assign an existing EduWarn account as an instructor.</p>
                <Button asChild size="sm" variant="outline" className="mt-4">
                  <Link to="/admin/instructors">Open instructor management</Link>
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <p className="text-xs text-muted-foreground">
              {selectedIds.length} selected · First selected is primary
            </p>
            <DialogFooter className="sm:space-x-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
              <Button type="button" onClick={saveAssignments} disabled={loading || saving || assignmentsError || instructorsError}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save instructors
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CourseInstructorAssignment;

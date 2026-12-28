import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Edit, Loader2, Plus, Search, Trash2, X, BookOpen } from 'lucide-react';
import { useAdminCourses } from '@/hooks/useAdminCourses';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import ImageUploader from '@/components/ImageUploader';
import { supabase } from '@/integrations/supabase/client';
import { Course } from '@/types/database';
import CourseInstructorAssignment from '@/components/admin/CourseInstructorAssignment';
import { toast } from 'sonner';

type ManagedCourse = Course & {
  short_description?: string | null;
  category?: string | null;
  duration_label?: string | null;
  language?: string | null;
  target_audience?: string | null;
  learning_outcomes?: string[];
  requirements?: string[];
  featured?: boolean;
  certificate_available?: boolean;
};

type InstructorOption = {
  id: string;
  full_name: string;
  professional_title: string | null;
  avatar_url: string | null;
};

type CourseForm = Partial<ManagedCourse> & { instructor_ids: string[] };

const parseList = (value: string) => value.split(/\r?\n|,/).map(item => item.trim()).filter(Boolean);
const formatList = (value?: string[] | null) => (value || []).join('\n');

const CourseManager: React.FC = () => {
  const { courses, isLoading, createCourse, updateCourse, deleteCourse } = useAdminCourses();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('list');
  const [saving, setSaving] = useState(false);
  const [editingCourse, setEditingCourse] = useState<ManagedCourse | null>(null);
  const [formData, setFormData] = useState<CourseForm>({
    title: '', description: '', short_description: '', category: '', subject: '',
    level: '', language: 'Nepali and English', duration_label: '', target_audience: '',
    image_url: '', instructor: '', instructor_ids: [], learning_outcomes: [],
    requirements: [], certificate_available: false, featured: false, published: false,
  });

  const { data: instructors = [] } = useQuery<InstructorOption[]>({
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

  const filteredCourses = useMemo(() => courses.filter(course =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (course.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (course.subject || '').toLowerCase().includes(searchQuery.toLowerCase())
  ), [courses, searchQuery]);

  const setField = <K extends keyof CourseForm>(key: K, value: CourseForm[K]) => {
    setFormData(current => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setEditingCourse(null);
    setFormData({
      title: '', description: '', short_description: '', category: '', subject: '',
      level: '', language: 'Nepali and English', duration_label: '', target_audience: '',
      image_url: '', instructor: '', instructor_ids: [], learning_outcomes: [],
      requirements: [], certificate_available: false, featured: false, published: false,
    });
  };

  const handleEdit = async (course: Course) => {
    const managed = course as ManagedCourse;
    setEditingCourse(managed);
    const { data, error } = await (supabase as any).from('course_instructors')
      .select('instructor_id').eq('course_id', course.id);
    if (error) {
      toast.error('Could not load assigned instructors.');
      return;
    }
    setFormData({
      ...managed,
      instructor_ids: (data ?? []).map((row: { instructor_id: string }) => row.instructor_id),
      learning_outcomes: managed.learning_outcomes || [],
      requirements: managed.requirements || [],
    });
    setActiveTab('form');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formData.title?.trim()) {
      toast.error('Enter a course title to continue.');
      return;
    }
    setSaving(true);
    try {
      const assigned = instructors.filter(item => formData.instructor_ids.includes(item.id));
      const payload: Record<string, unknown> = {
        title: formData.title.trim(),
        description: formData.description?.trim() || formData.short_description?.trim() || `Learning materials for ${formData.title.trim()} are being prepared.`,
        short_description: formData.short_description?.trim() || null,
        image_url: formData.image_url || null,
        level: formData.level || null,
        category: formData.category || null,
        subject: formData.subject || null,
        duration_label: formData.duration_label || null,
        language: formData.language || 'Nepali and English',
        target_audience: formData.target_audience || null,
        instructor: assigned[0]?.full_name || formData.instructor || null,
        learning_outcomes: formData.learning_outcomes || [],
        requirements: formData.requirements || [],
        certificate_available: !!formData.certificate_available,
        featured: !!formData.featured,
        published: !!formData.published,
        updated_at: new Date().toISOString(),
      };
      const wasEditing = !!editingCourse;
      const saved = wasEditing
        ? await updateCourse(editingCourse!.id, payload as any)
        : await createCourse(payload as any);
      if (!saved?.id) throw new Error('Course was saved but its identifier was not returned.');

      const client = supabase as any;
      const { error: deleteError } = await client.from('course_instructors').delete().eq('course_id', saved.id);
      if (deleteError) throw deleteError;
      if (formData.instructor_ids.length) {
        const assignments = formData.instructor_ids.map((instructor_id, index) => ({
          course_id: saved.id,
          instructor_id,
          is_primary: index === 0,
          display_order: index,
        }));
        const { error: insertError } = await client.from('course_instructors').insert(assignments);
        if (insertError) throw insertError;
      }
      await queryClient.invalidateQueries({ queryKey: ['course-instructors', saved.id] });
      await queryClient.invalidateQueries({ queryKey: ['courses-published'] });

      toast.success(wasEditing ? 'Course details updated.' : 'Course created as a draft. Add its chapters and lessons next.');
      resetForm();
      if (!wasEditing) {
        navigate(`/admin/courses/${saved.id}/content`);
        return;
      }
      setActiveTab('list');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save this course.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this course and its curriculum? This cannot be undone.')) return;
    try {
      await deleteCourse(id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete this course.');
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Administration / Learning</p><h1 className="mt-2 text-3xl font-bold text-foreground">Course management</h1><p className="mt-2 text-sm text-muted-foreground">Start with a title, build the curriculum, then publish when it is ready.</p></div>
        <Button onClick={() => { resetForm(); setActiveTab('form'); }}><Plus className="mr-2 h-4 w-4" /> New course</Button>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">Course list ({courses.length})</TabsTrigger>
          <TabsTrigger value="form">{editingCourse ? 'Edit course' : 'Course editor'}</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <Card className="border-border shadow-none">
            <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <CardTitle>All courses</CardTitle>
              <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search courses" className="pl-9" /></div>
            </CardHeader>
            <CardContent>
              {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-secondary" /></div>
              : filteredCourses.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">No matching courses.</p>
              : <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>{filteredCourses.map(course => {
                    const item = course as ManagedCourse;
                    return <TableRow key={course.id}>
                      <TableCell><div className="flex items-center gap-3">{course.image_url ? <img src={course.image_url} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-subtle text-secondary"><BookOpen className="h-5 w-5" /></div>}<div className="min-w-0"><p className="font-medium text-foreground">{course.title}</p><p className="mt-1 text-xs text-muted-foreground">{course.subject || item.category || 'Subject not set'} · {course.level || 'Level not set'}</p></div></div></TableCell>
                      <TableCell>{item.category || '—'}</TableCell>
                      <TableCell>{course.published ? <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><Check className="h-4 w-4" /> Published</span> : <span className="inline-flex items-center gap-1 text-xs text-amber-700"><X className="h-4 w-4" /> Draft</span>}</TableCell>
                      <TableCell><div className="flex justify-end gap-2"><CourseInstructorAssignment courseId={course.id} courseTitle={course.title} compact /><Button size="sm" variant="outline" onClick={() => handleEdit(course)}><Edit className="h-4 w-4" /></Button><Button asChild size="sm" variant="outline"><Link to={'/admin/courses/' + course.id + '/content'}>Curriculum</Link></Button><Button size="sm" variant="outline" className="text-destructive" onClick={() => handleDelete(course.id)}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
                    </TableRow>;
                  })}</TableBody>
                </Table>
              </div>}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="form">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="border-border shadow-none">
              <CardHeader><CardTitle>1. Start your course</CardTitle><p className="text-sm text-muted-foreground">Only the course title is required now. You can complete the other details later.</p></CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <label className="space-y-2 text-sm font-medium md:col-span-2">Course title *<Input value={formData.title || ''} onChange={e => setField('title', e.target.value)} required maxLength={180} placeholder="e.g. Conceptual Science for Class 10" /></label>
                <label className="space-y-2 text-sm font-medium md:col-span-2">Short description<Input value={formData.short_description || ''} onChange={e => setField('short_description', e.target.value)} maxLength={260} placeholder="A clear one- or two-sentence course summary" /></label>
                
                <label className="space-y-2 text-sm font-medium">Subject<Input value={formData.subject || ''} onChange={e => setField('subject', e.target.value)} placeholder="Science, Mathematics, Computer…" /></label>
                <label className="space-y-2 text-sm font-medium">Level<Input value={formData.level || ''} onChange={e => setField('level', e.target.value)} placeholder="Class 10, beginner, intermediate…" /></label>
                <div className="space-y-2 text-sm font-medium md:col-span-2"><span>Course cover image</span><ImageUploader type="course" currentImage={formData.image_url} onImageUploaded={url => setField('image_url', url || null)} /></div>
              </CardContent>
            </Card>
            <details className="group rounded-2xl border border-border bg-card p-5">
              <summary className="cursor-pointer list-none text-sm font-semibold text-foreground">More course details <span className="ml-2 text-xs font-normal text-muted-foreground">Description, outcomes, requirements and instructors</span></summary>
              <div className="mt-5 space-y-5">
                <Card className="border-border shadow-none">
                  <CardHeader><CardTitle>Course information</CardTitle></CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium">Category<Input value={formData.category || ''} onChange={e => setField('category', e.target.value)} placeholder="School, foundational, skills…" /></label>
                    <label className="space-y-2 text-sm font-medium">Estimated duration<Input value={formData.duration_label || ''} onChange={e => setField('duration_label', e.target.value)} placeholder="e.g. 8 weeks · 24 lessons" /></label>
                    <label className="space-y-2 text-sm font-medium">Teaching language<Input value={formData.language || ''} onChange={e => setField('language', e.target.value)} placeholder="Nepali and English" /></label>
                    <label className="space-y-2 text-sm font-medium">Intended learners<Input value={formData.target_audience || ''} onChange={e => setField('target_audience', e.target.value)} placeholder="Who should take this course?" /></label>
                  </CardContent>
                </Card>
                <Card className="border-border shadow-none">
                  <CardHeader><CardTitle>Course description</CardTitle></CardHeader>
                  <CardContent><Textarea rows={5} value={formData.description || ''} onChange={e => setField('description', e.target.value)} placeholder="Explain what this course covers, how it is taught and what learners should expect." /></CardContent>
                </Card>
                <Card className="border-border shadow-none">
                  <CardHeader><CardTitle>Learning design</CardTitle></CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">Learning outcomes<Textarea rows={5} value={formatList(formData.learning_outcomes)} onChange={e => setField('learning_outcomes', parseList(e.target.value))} placeholder="One outcome per line" /></label>
                <label className="space-y-2 text-sm font-medium">Prerequisites / requirements<Textarea rows={5} value={formatList(formData.requirements)} onChange={e => setField('requirements', parseList(e.target.value))} placeholder="One requirement per line" /></label>
              </CardContent>
            </Card>
                <Card className="border-border shadow-none">
                  <CardHeader><CardTitle>Instructor assignment</CardTitle><p className="text-sm text-muted-foreground">Only approved instructor profiles can be assigned. The first selected instructor is the primary instructor.</p></CardHeader>
              <CardContent>
                {instructors.length === 0 ? <p className="text-sm text-muted-foreground">No approved instructors yet. Review instructor applications first.</p> : <div className="grid gap-3 sm:grid-cols-2">{instructors.map(instructor => {
                  const checked = formData.instructor_ids.includes(instructor.id);
                  return <label key={instructor.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 hover:bg-subtle">
                    <input type="checkbox" checked={checked} onChange={e => setField('instructor_ids', e.target.checked ? [...formData.instructor_ids, instructor.id] : formData.instructor_ids.filter(id => id !== instructor.id))} className="h-4 w-4 rounded border-input" />
                    {instructor.avatar_url ? <img src={instructor.avatar_url} alt="" className="h-11 w-11 rounded-full object-cover" /> : <div className="flex h-11 w-11 items-center justify-center rounded-full bg-subtle text-secondary"><BookOpen className="h-5 w-5" /></div>}
                    <span className="min-w-0"><span className="block truncate text-sm font-semibold">{instructor.full_name}</span><span className="block truncate text-xs text-muted-foreground">{instructor.professional_title || 'EduWarn instructor'}</span></span>
                  </label>;
                })}</div>}
              </CardContent>
            </Card>
                <Card className="border-border shadow-none">
                  <CardHeader><CardTitle>Publishing</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={!!formData.certificate_available} onChange={e => setField('certificate_available', e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-input" /><span><strong>Certificate available</strong><span className="mt-1 block text-muted-foreground">Indicate whether learners receive a certificate for this course.</span></span></label>
                <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={!!formData.featured} onChange={e => setField('featured', e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-input" /><span><strong>Feature this course</strong><span className="mt-1 block text-muted-foreground">Mark this course as a featured item in future discovery sections.</span></span></label>
                <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={!!formData.published} onChange={e => setField('published', e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-input" /><span><strong>Publish course</strong><span className="mt-1 block text-muted-foreground">Published courses are visible to learners.</span></span></label>
              </CardContent>
                </Card>
              </div>
            </details>
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">New courses are saved as drafts. You will go straight to the curriculum editor.</p><div className="flex gap-3"><Button type="button" variant="outline" onClick={() => { resetForm(); setActiveTab('list'); }}>Cancel</Button><Button type="submit" disabled={saving || isLoading}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editingCourse ? 'Save course changes' : 'Create course & add lessons'}</Button></div></div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CourseManager;

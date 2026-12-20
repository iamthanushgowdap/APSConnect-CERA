"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import ParticleBackground from "@/components/ui/particle-background";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription as ShadCnFormDescription,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { PlusCircle, Trash2, Edit3, ShieldCheck, Sparkles, ArrowLeft, Search, Users, BookCopy } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import type { Branch, Semester, Subject, UserProfile } from '@/types';
import { defaultBranches, semesters, SUBJECT_STORAGE_KEY } from '@/types';
import { getBranches, getUserProfiles, getSubjects, createSubject, updateSubject, deleteSubject } from '@/lib/supabase-utils';

const BRANCH_STORAGE_KEY = 'apsconnect_managed_branches';

const subjectFormSchema = z.object({
  name: z.string().min(3, "Subject name must be at least 3 characters.").max(100),
  code: z.string().min(1, "Subject code is required.").max(20),
  branch: z.string({ required_error: "Branch is required." }),
  semester: z.string({ required_error: "Semester is required." }) as z.ZodSchema<Semester>,
  type: z.enum(['class', 'lab'], { required_error: "Subject type is required." }), // NEW
  room_number: z.string().optional(), // NEW
  assignedFacultyUids: z.array(z.string()).optional(), // Changed back to camelCase
});

type SubjectFormValues = z.infer<typeof subjectFormSchema>;

export default function SubjectManagementPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allFacultyProfiles, setAllFacultyProfiles] = useState<UserProfile[]>([]);
  const [facultyProfiles, setFacultyProfiles] = useState<UserProfile[]>([]); // Filtered faculty
  const [pageLoading, setPageLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [managedBranches, setManagedBranches] = useState<Branch[]>(defaultBranches);

  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: {
      name: "",
      code: "",
      branch: undefined,
      semester: undefined,
      type: 'class', // NEW: Default to class
      room_number: "", // NEW
      assignedFacultyUids: [],
    },
  });

  const fetchSubjects = useCallback(async () => {
    try {
      console.log('🔍 Subject Management: Fetching subjects from database...');
      const subjectsData = await getSubjects();
      console.log('✅ Subjects fetched:', subjectsData.length, 'subjects');
      setSubjects(subjectsData);
    } catch (error) {
      console.error('❌ Error fetching subjects:', error);
      setSubjects([]);
    }
  }, []);
  
  const fetchFaculty = useCallback(async () => {
    try {
      console.log('🔍 Subject Management: Fetching faculty profiles...');
      const facultyList = await getUserProfiles({ role: 'faculty' });
      console.log('✅ Faculty fetched:', facultyList.length, 'faculty members');
      setAllFacultyProfiles(facultyList);
      // Initially show no faculty until branch/semester are selected
      setFacultyProfiles([]);
    } catch (error) {
      console.error('❌ Error fetching faculty:', error);
      setAllFacultyProfiles([]);
      setFacultyProfiles([]);
    }
  }, []);
  
  const fetchManagedBranches = useCallback(async () => {
    console.log('🔍 Subject Management: Fetching branches...');
    try {
      console.log('📡 Calling getBranches()...');
      const branchList = await getBranches();
      console.log('✅ Branches fetched:', branchList);
      setManagedBranches(branchList);
      console.log('✅ Branches set in state:', branchList.length, 'branches');
    } catch (error) {
      console.error('❌ Error fetching branches:', error);
      console.log('🔄 Falling back to default branches');
      setManagedBranches(defaultBranches);
    }
  }, []);


  // Filter faculty based on selected branch and semester
  useEffect(() => {
    if (isFormOpen) {
      const selectedBranch = form.watch('branch');
      const selectedSemester = form.watch('semester');

      if (selectedBranch && selectedSemester) {
        console.log('🔍 Filtering faculty for:', { branch: selectedBranch, semester: selectedSemester });

        // Debug: Show all faculty assignments
        console.log('👥 All faculty assignments:', allFacultyProfiles.map(f => ({
          name: f.full_name,
          branches: f.assigned_branches,
          semesters: f.assigned_semesters
        })));

        const filteredFaculty = allFacultyProfiles.filter(faculty =>
          faculty.assigned_branches?.includes(selectedBranch) &&
          faculty.assigned_semesters?.includes(selectedSemester)
        );
        console.log('✅ Filtered faculty:', filteredFaculty.length, 'faculty members');
        console.log('📋 Filtered faculty details:', filteredFaculty.map(f => f.full_name));
        setFacultyProfiles(filteredFaculty);
      } else {
        // If branch or semester not selected, show no faculty
        console.log('⏸️ Branch or semester not selected, showing no faculty');
        setFacultyProfiles([]);
      }
    }
  }, [form.watch('branch'), form.watch('semester'), allFacultyProfiles, isFormOpen]);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'admin') {
        router.push(user ? '/dashboard' : '/login');
      } else {
        const loadData = async () => {
          await Promise.all([
            fetchSubjects(),
            fetchFaculty(),
            fetchManagedBranches()
          ]);
          setPageLoading(false);
        };
        loadData();
      }
    }
  }, [user, authLoading, router]);

  const handleFormSubmit = async (data: SubjectFormValues) => {
    try {
      const subjectId = `${data.branch}_${data.semester}_${data.code.toUpperCase()}`;
      const allStoredSubjects = subjects;

      if (!editingSubject && allStoredSubjects.some(s => s.id === subjectId)) {
          toast({ title: "Error", description: "A subject with this code already exists for the selected branch and semester.", variant: "destructive" });
          return;
      }
      
      const newSubject: Omit<Subject, 'id' | 'created_at' | 'updated_at'> = {
          name: data.name,
          code: data.code.toUpperCase(),
          branch: data.branch,
          semester: data.semester as Semester,
          type: data.type, // NEW
          room_number: data.room_number || undefined, // NEW
          assignedFacultyUids: data.assignedFacultyUids || [],
      };
      
      if (editingSubject) {
        // Update existing subject
        await updateSubject(editingSubject.id, newSubject);
        const updatedSubjects = allStoredSubjects.map(s => s.id === editingSubject.id ? { ...s, ...newSubject } : s);
        setSubjects(updatedSubjects);
        toast({ title: "Success", description: `Subject "${data.name}" has been updated.` });
      } else {
        // Create new subject
        const createdSubject = await createSubject(newSubject);
        setSubjects([...allStoredSubjects, createdSubject]);
        toast({ title: "Success", description: `Subject "${data.name}" has been created.` });
      }
      
      setIsFormOpen(false);
      setEditingSubject(null);
      form.reset();
    } catch (error) {
      console.error('Error saving subject:', error);
      toast({ title: "Error", description: "Failed to save subject. Please try again.", variant: "destructive" });
    }
  };
  
  const openEditDialog = (subject: Subject) => {
    setEditingSubject(subject);
    form.reset({
        name: subject.name,
        code: subject.code,
        branch: subject.branch,
        semester: subject.semester,
        type: subject.type || 'class', // NEW
        room_number: subject.room_number || "", // NEW
        assignedFacultyUids: subject.assignedFacultyUids || [],
    });
    setIsFormOpen(true);
  };

  const openCreateDialog = () => {
    setEditingSubject(null);
    form.reset({
      name: "", code: "", branch: undefined, semester: undefined, type: 'class', room_number: "", assignedFacultyUids: []
    });
    setIsFormOpen(true);
  };
  
  const handleDeleteSubject = async () => {
    if (!subjectToDelete) return;
    
    try {
      await deleteSubject(subjectToDelete.id);
      const updatedSubjects = subjects.filter(s => s.id !== subjectToDelete.id);
      setSubjects(updatedSubjects);
      toast({ title: "Success", description: `Subject "${subjectToDelete.name}" deleted.` });
      setSubjectToDelete(null);
    } catch (error) {
      console.error('Error deleting subject:', error);
      toast({ title: "Error", description: "Failed to delete subject. Please try again.", variant: "destructive" });
    }
  };

  const filteredSubjects = subjects.filter(subject => 
    subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.semester.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.assignedFacultyUids && subject.assignedFacultyUids.some((uid: string) => facultyProfiles.find(f => f.id === uid)?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const groupedSubjectsByBranch = filteredSubjects.reduce((acc, subject) => {
    const { branch } = subject;
    if (!acc[branch]) {
      acc[branch] = {} as Record<Semester, Subject[]>;
    }
    const { semester } = subject;
    if (!acc[branch][semester]) {
      acc[branch][semester] = [];
    }
    acc[branch][semester].push(subject);
    return acc;
  }, {} as Record<Branch, Record<Semester, Subject[]>>);


  if (pageLoading || authLoading) {
    return <div className="container mx-auto p-4 flex justify-center items-center min-h-screen"><SimpleRotatingSpinner className="h-12 w-12 text-primary" /></div>;
  }
  
  if (!user || user.role !== 'admin') {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl text-center">
        <Card className="max-w-md mx-auto shadow-lg"><CardHeader><CardTitle className="text-destructive">Access Denied</CardTitle></CardHeader><CardContent><ShieldCheck className="h-16 w-16 text-destructive mx-auto mb-4" /><p>You do not have permission to view this page.</p><Link href="/dashboard"><Button variant="outline" className="mt-6">Go to Dashboard</Button></Link></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl relative overflow-hidden">
      {/* Particle background animation */}
      <ParticleBackground />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 relative z-10">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} aria-label="Go back"><ArrowLeft className="h-5 w-5" /></Button>
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary flex items-center"><Sparkles className="mr-3 h-7 w-7" /> Subject Management</h1>
                <p className="text-sm sm:text-base text-muted-foreground">Create subjects and assign faculty for each branch and semester.</p>
            </div>
        </div>
        <Button onClick={openCreateDialog}><PlusCircle className="mr-2 h-4 w-4" /> Add New Subject</Button>
      </div>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Subject List</CardTitle>
          <div className="relative mt-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search subjects, codes, or faculty..."
              className="pl-8 w-full sm:w-1/2 lg:w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search subjects"
            />
          </div>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedSubjectsByBranch).length === 0 ? (
            <p className="text-muted-foreground text-center py-4">{searchTerm ? "No subjects match your search." : "No subjects created yet."}</p>
          ) : (
            <Accordion type="multiple" className="w-full space-y-2">
              {Object.entries(groupedSubjectsByBranch).map(([branch, semestersData]) => (
                <AccordionItem key={branch} value={branch} className="border rounded-lg px-4 bg-muted/20">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className='flex items-center gap-2'>
                      <BookCopy className="h-5 w-5 text-primary" />
                      {branch}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-2">
                    <div className="space-y-1">
                      <Accordion type="multiple" className="w-full space-y-1">
                        {Object.entries(semestersData).map(([semester, subjectsList]) => (
                          <AccordionItem key={semester} value={semester} className="border-l-2 border-primary/50 pl-4">
                             <AccordionTrigger className="text-md font-medium hover:no-underline py-2">
                              {semester}
                            </AccordionTrigger>
                             <AccordionContent className="pt-2 pl-2">
                               <div className="space-y-3">
                                {subjectsList.map(subject => (
                                  <div key={subject.id} className="flex justify-between items-start p-3 border rounded-md bg-background">
                                    <div>
                                      <p className="font-semibold">{subject.name} <span className="font-normal text-muted-foreground">({subject.code})</span></p>
                                      <div className="flex items-center text-xs text-muted-foreground mt-1 space-x-2">
                                        <Badge variant={subject.type === 'lab' ? 'secondary' : 'outline'} className="text-xs">
                                          {subject.type === 'lab' ? '🔬 Lab' : '📚 Class'}
                                        </Badge>
                                        {subject.room_number && (
                                          <span className="text-xs">🏫 Room: {subject.room_number}</span>
                                        )}
                                        <span>👨‍🏫 {subject.assignedFacultyUids && subject.assignedFacultyUids.length > 0 ? 
                                          subject.assignedFacultyUids.map((uid: string) => facultyProfiles.find(f => f.id === uid)?.full_name || 'Unknown').join(', ') :
                                          'No faculty assigned'
                                        }</span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                      <Button variant="outline" size="sm" onClick={() => openEditDialog(subject)}><Edit3 className="h-3 w-3 sm:mr-1" /><span className="hidden sm:inline">Edit</span></Button>
                                      <Button variant="destructive" size="sm" onClick={() => setSubjectToDelete(subject)}><Trash2 className="h-3 w-3 sm:mr-1" /><span className="hidden sm:inline">Delete</span></Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                             </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSubject ? "Edit Subject" : "Add New Subject"}</DialogTitle>
            <DialogDescription>Fill in the details for the subject.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
              <FormField control={form.control} name="branch" render={({ field }) => (<FormItem><FormLabel>Branch</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger></FormControl><SelectContent>{managedBranches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="semester" render={({ field }) => (<FormItem><FormLabel>Semester</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select semester" /></SelectTrigger></FormControl><SelectContent>{semesters.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Subject Name</FormLabel><FormControl><Input placeholder="e.g., Data Structures" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="code" render={({ field }) => (<FormItem><FormLabel>Subject Code</FormLabel><FormControl><Input placeholder="e.g., 18CS32" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="type" render={({ field }) => (<FormItem><FormLabel>Subject Type</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select subject type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="class">Class</SelectItem><SelectItem value="lab">Lab</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="room_number" render={({ field }) => (<FormItem><FormLabel>Room Number (Optional)</FormLabel><FormControl><Input placeholder="e.g., 301, Lab-1" {...field} /></FormControl><ShadCnFormDescription>Room where this subject is typically conducted</ShadCnFormDescription><FormMessage /></FormItem>)} />
              <FormField
                control={form.control}
                name="assignedFacultyUids"
                render={() => (
                  <FormItem>
                    <FormLabel>Assign Faculty</FormLabel>
                    {(() => {
                      const selectedBranch = form.watch('branch');
                      const selectedSemester = form.watch('semester');
                      
                      if (!selectedBranch || !selectedSemester) {
                        return (
                          <div className="p-4 border rounded-md bg-muted/20 text-center">
                            <p className="text-sm text-muted-foreground">
                              Select a branch and semester above to see available faculty for assignment.
                            </p>
                          </div>
                        );
                      }
                      
                      if (facultyProfiles.length === 0) {
                        return (
                          <div className="p-4 border rounded-md bg-yellow-50 dark:bg-yellow-900/20 text-center">
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">
                              No faculty members are assigned to {selectedBranch} - {selectedSemester}.
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Update faculty profiles to assign them to this branch and semester.
                            </p>
                          </div>
                        );
                      }
                      
                      return (
                        <div className="p-2 border rounded-md max-h-48 overflow-y-auto space-y-2 bg-muted/20">
                          <p className="text-xs text-muted-foreground mb-2 font-medium">
                            Faculty assigned to {selectedBranch} - {selectedSemester}:
                          </p>
                          {facultyProfiles.map((faculty) => (
                            <FormField
                              key={faculty.id}
                              control={form.control}
                              name="assignedFacultyUids"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2">
                                  <FormControl>
                                    <Checkbox 
                                      checked={field.value?.includes(faculty.id)} 
                                      onCheckedChange={(checked) => {
                                        return checked ? field.onChange([...(field.value || []), faculty.id]) : field.onChange((field.value || []).filter((uid: string) => uid !== faculty.id));
                                      }} 
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal text-sm flex-1 cursor-pointer">
                                    {faculty.full_name || faculty.email}
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                      );
                    })()}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting && <SimpleRotatingSpinner className="mr-2" />} {editingSubject ? 'Update Subject' : 'Create Subject'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!subjectToDelete} onOpenChange={() => setSubjectToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete the subject "{subjectToDelete?.name}"? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSubject} className="bg-destructive hover:bg-destructive/90">Confirm Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

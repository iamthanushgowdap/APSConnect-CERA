
"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { AssignmentForm } from '@/components/assignments/assignment-form';
import type { Assignment, Branch, Semester } from '@/types';
import { ASSIGNMENT_STORAGE_KEY, semesters } from '@/types';
import { getAssignments, createAssignment, updateAssignment, deleteAssignment, downloadFile } from '@/lib/supabase-utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription as ShadCnCardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ShieldCheck, BookMarked, PlusCircle, PenLine, Trash2, Download, Search, Info, ArrowLeft } from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import ParticleBackground from "@/components/ui/particle-background";

export default function FacultyAssignmentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [filteredAssignments, setFilteredAssignments] = useState<Assignment[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [formSubmitting, setFormSubmitting] = useState(false);
  
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentToDelete, setAssignmentToDelete] = useState<Assignment | null>(null);
  
  const memoizedFacultyAssignedBranches = useMemo(() => user?.assignedBranches || [], [user?.assignedBranches]);
  
  const [filterBranch, setFilterBranch] = useState<string>(memoizedFacultyAssignedBranches.length > 0 ? memoizedFacultyAssignedBranches[0] : 'all');
  const [filterSemester, setFilterSemester] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAssignments = useCallback(async () => {
    try {
      console.log('Faculty assignments: Fetching from database...');
      const assignments = await getAssignments({ instructor_id: user?.uid });
      console.log('Faculty assignments: Fetched assignments:', assignments);
      setAllAssignments(assignments.sort((a: Assignment, b: Assignment) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime()));
    } catch (error) {
      console.error('Error fetching assignments:', error);
      // Fallback to localStorage if database fails
      if (typeof window !== 'undefined') {
        const storedAssignments = localStorage.getItem(ASSIGNMENT_STORAGE_KEY);
        let assignments: Assignment[] = storedAssignments ? JSON.parse(storedAssignments) : [];
        if (memoizedFacultyAssignedBranches.length > 0) {
          assignments = assignments.filter(a => memoizedFacultyAssignedBranches.includes(a.branch));
        }
        setAllAssignments(assignments.sort((a, b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime()));
      }
    }
  }, [user?.uid, memoizedFacultyAssignedBranches]);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'faculty') {
        router.push(user ? '/dashboard' : '/login');
      } else {
        setPageLoading(false);
      }
    }
  }, [user, authLoading, router]);

  // Separate effect for filter initialization
  useEffect(() => {
    if (memoizedFacultyAssignedBranches.length > 0 && filterBranch === 'all') {
      setFilterBranch(memoizedFacultyAssignedBranches[0]);
    }
  }, [memoizedFacultyAssignedBranches, filterBranch]);

  useEffect(() => {
    if (!pageLoading && user && user.role === 'faculty') {
        fetchAssignments();
    }
  }, [fetchAssignments, pageLoading, user]);
  
  useEffect(() => {
    let currentAssignments = [...allAssignments];
    if (filterBranch !== 'all') {
      currentAssignments = currentAssignments.filter(m => m.branch === filterBranch);
    }
    if (filterSemester !== 'all') {
      currentAssignments = currentAssignments.filter(m => m.semester === filterSemester);
    }
    if (searchTerm) {
      const termLower = searchTerm.toLowerCase();
      currentAssignments = currentAssignments.filter(m => 
        m.title.toLowerCase().includes(termLower) ||
        m.description?.toLowerCase().includes(termLower) ||
        m.instructor_name.toLowerCase().includes(termLower) ||
        m.attachments.some(att => att.name.toLowerCase().includes(termLower))
      );
    }
    setFilteredAssignments(currentAssignments);
  }, [allAssignments, filterBranch, filterSemester, searchTerm]);

  const handleFormSubmitSuccess = (assignment: Assignment) => {
    console.log('Faculty assignments: Form submitted successfully, refreshing from database...');
    fetchAssignments(); // Re-fetch from database to show the new assignment
    setIsFormDialogOpen(false);
    setEditingAssignment(null);
  };

  const openEditDialog = (assignment: Assignment) => {
    if (assignment.instructor_id === user?.uid || memoizedFacultyAssignedBranches.includes(assignment.branch)) {
        setEditingAssignment(assignment);
        setIsFormDialogOpen(true);
    } else {
        toast({ title: "Unauthorized", description: "You can only edit assignments for your assigned branches or those you posted.", variant: "destructive"});
    }
  };

  const openCreateDialog = () => {
    setEditingAssignment(null);
    setIsFormDialogOpen(true);
  };

  const confirmDeleteAssignment = (assignment: Assignment) => {
     if (assignment.instructor_id === user?.uid || memoizedFacultyAssignedBranches.includes(assignment.branch)) {
        setAssignmentToDelete(assignment);
    } else {
        toast({ title: "Unauthorized", description: "You can only delete assignments for your assigned branches or those you posted.", variant: "destructive"});
    }
  };

  const handleDeleteAssignment = async () => {
    if (!assignmentToDelete) return;

    try {
      // Delete from database
      await deleteAssignment(assignmentToDelete.id);
      
      // Also remove from localStorage as fallback
      if (typeof window !== 'undefined') {
        const globalAssignmentsStr = localStorage.getItem(ASSIGNMENT_STORAGE_KEY);
        let globalAssignments: Assignment[] = globalAssignmentsStr ? JSON.parse(globalAssignmentsStr) : [];
        globalAssignments = globalAssignments.filter(m => m.id !== assignmentToDelete.id);
        localStorage.setItem(ASSIGNMENT_STORAGE_KEY, JSON.stringify(globalAssignments));
      }

      toast({ title: "Success", description: `Assignment "${assignmentToDelete.title}" deleted.`, duration: 3000 });
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast({ title: "Error", description: "Failed to delete assignment from database.", variant: "destructive" });
    }

    fetchAssignments(); // Re-fetch to update local state
    setAssignmentToDelete(null);
  };
  
  const handleDownloadAttachment = async (attachment: Assignment['attachments'][0]) => {
    try {
      toast({ title: "Download Started", description: `Downloading ${attachment.name}...`, duration: 3000 });
      const blob = await downloadFile('chat-attachments', attachment.filePath);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = attachment.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      toast({ title: "Download Complete", description: `${attachment.name} downloaded successfully.`, duration: 2000 });
    } catch (error) {
      console.error('Error downloading file:', error);
      toast({ title: "Download Failed", description: `Failed to download ${attachment.name}.`, variant: "destructive" });
    }
  };


  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <SimpleRotatingSpinner className="h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user || user.role !== 'faculty') {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader><CardTitle className="text-destructive text-xl sm:text-2xl">Access Denied</CardTitle></CardHeader>
          <CardContent>
            <ShieldCheck className="h-12 w-12 sm:h-16 sm:w-16 text-destructive mx-auto mb-4" />
            <p className="text-md sm:text-lg text-muted-foreground">You do not have permission to view this page.</p>
            <Link href="/dashboard"><Button variant="outline" className="mt-6">Go to Dashboard</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (memoizedFacultyAssignedBranches.length === 0) {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl">
        <Card className="max-w-lg mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-primary text-xl sm:text-2xl flex items-center">
              <Info className="mr-2 h-6 w-6" /> No Assigned Branches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-md text-muted-foreground">
              You are not currently assigned to any branches. Please contact an administrator to manage assignments.
            </p>
            <Link href="/faculty"><Button variant="outline" className="mt-6">Back to Dashboard</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl relative overflow-hidden">
      {/* Particle background animation */}
      <ParticleBackground />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4 relative z-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary flex items-center">
            <BookMarked className="mr-3 h-7 w-7" /> Assignment Management
        </h1>
        <div className="flex items-center gap-2">
            <Button onClick={openCreateDialog}>
                <PlusCircle className="mr-2 h-4 w-4" /> Create New Assignment
            </Button>
             <Button variant="outline" size="icon" onClick={() => router.back()} aria-label="Go back">
                <ArrowLeft className="h-5 w-5" />
            </Button>
        </div>
      </div>
      <p className="text-sm sm:text-base text-muted-foreground mb-8">Create, view, and manage assignments for your assigned branches.</p>

      <Card className="shadow-lg mb-8 relative z-10">
        <CardHeader>
          <CardTitle>Filter &amp; Search Assignments</CardTitle>
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <Select value={filterBranch} onValueChange={setFilterBranch}>
              <SelectTrigger><SelectValue placeholder="Filter by Branch" /></SelectTrigger>
              <SelectContent>
                {memoizedFacultyAssignedBranches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterSemester} onValueChange={setFilterSemester}>
              <SelectTrigger><SelectValue placeholder="Filter by Semester" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {semesters.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                type="search"
                placeholder="Search assignments..."
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search assignments"
                />
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="shadow-lg relative z-10">
        <CardHeader>
          <CardTitle>Assignment List</CardTitle>
          <ShadCnCardDescription>
            Total assignments matching filters: {filteredAssignments.length}
          </ShadCnCardDescription>
        </CardHeader>
        <CardContent>
          {filteredAssignments.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
                {searchTerm || filterSemester !== 'all' 
                ? "No assignments match your current filters." 
                : "No assignments posted for your assigned branches yet. Click 'Create New Assignment' to start."}
            </p>
          ) : (
            <>
              {/* Mobile Card Layout - visible on screens < md */}
              <div className="md:hidden space-y-4">
                {filteredAssignments.map(assignment => (
                  <Card key={assignment.id} className="shadow-sm border">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Title */}
                        <div>
                          <h3 className="font-semibold text-lg text-primary">{assignment.title}</h3>
                        </div>

                        {/* Branch and Semester */}
                        <div className="flex gap-2">
                          <Badge variant="outline">{assignment.branch}</Badge>
                          <Badge variant="secondary">{assignment.semester}</Badge>
                        </div>

                        {/* Due Date */}
                        <div className="text-sm">
                          <span className="font-medium">Due:</span> {assignment.due_date ? format(new Date(assignment.due_date), "PPP") : 'N/A'}
                        </div>

                        {/* Files */}
                        {assignment.attachments.length > 0 && (
                          <div className="text-sm">
                            <span className="font-medium">Files:</span>
                            <div className="mt-1 space-y-1">
                              {assignment.attachments.map((att, idx) => (
                                <div key={idx} className="flex items-center gap-1">
                                  <Button variant="link" size="sm" className="p-0 h-auto text-xs" onClick={() => handleDownloadAttachment(att)} aria-label={`Download attachment ${att.name}`}>
                                    <Download className="mr-1 h-3 w-3"/> {att.name}
                                  </Button>
                                  <span className="text-muted-foreground">({(att.size / (1024 * 1024)).toFixed(2)} MB)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Posted Info */}
                        <div className="text-xs text-muted-foreground border-t pt-2">
                          <div className="font-medium text-foreground flex items-center gap-1">
                            {assignment.instructor_name || 'N/A'}
                            <span className="inline-flex items-center rounded-full border px-1.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">Faculty</span>
                          </div>
                          <div>{assignment.posted_at && !isNaN(new Date(assignment.posted_at).getTime()) ? format(new Date(assignment.posted_at), "PPp") : 'N/A'}</div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2 border-t">
                          <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditDialog(assignment)} aria-label={`Edit assignment ${assignment.title}`}>
                            <PenLine className="mr-1 h-3 w-3" /> Edit
                          </Button>
                          <Button variant="destructive" size="sm" className="flex-1" onClick={() => confirmDeleteAssignment(assignment)} aria-label={`Delete assignment ${assignment.title}`}>
                            <Trash2 className="mr-1 h-3 w-3" /> Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Desktop Table Layout - hidden on screens < md */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Files</TableHead>
                      <TableHead className="hidden md:table-cell">Posted By</TableHead>
                      <TableHead className="hidden md:table-cell">Posted At</TableHead>
                      <TableHead className="md:hidden">Posted</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAssignments.map(assignment => (
                      <TableRow key={assignment.id}>
                        <TableCell className="font-medium">{assignment.title}</TableCell>
                        <TableCell><Badge variant="outline">{assignment.branch}</Badge></TableCell>
                        <TableCell><Badge variant="secondary">{assignment.semester}</Badge></TableCell>
                        <TableCell>{assignment.due_date ? format(new Date(assignment.due_date), "PPP") : 'N/A'}</TableCell>
                         <TableCell>
                          {assignment.attachments.map((att, idx) => (
                            <div key={idx} className="text-xs truncate max-w-[150px]" title={att.name}>
                              <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => handleDownloadAttachment(att)} aria-label={`Download attachment ${att.name}`}>
                                  <Download className="mr-1 h-3 w-3"/> {att.name}
                              </Button>
                               ({(att.size / (1024 * 1024)).toFixed(2)} MB)
                            </div>
                          ))}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-1">
                            {assignment.instructor_name || 'N/A'}
                            <span className="inline-flex items-center rounded-full border px-1.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">Faculty</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{assignment.posted_at && !isNaN(new Date(assignment.posted_at).getTime()) ? format(new Date(assignment.posted_at), "PPp") : 'N/A'}</TableCell>
                        <TableCell className="md:hidden">
                          <div className="text-xs">
                            <div className="font-medium flex items-center gap-1">
                              {assignment.instructor_name || 'N/A'}
                              <span className="inline-flex items-center rounded-full border px-1.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">Faculty</span>
                            </div>
                            <div className="text-muted-foreground">{assignment.posted_at && !isNaN(new Date(assignment.posted_at).getTime()) ? format(new Date(assignment.posted_at), "PPp") : 'N/A'}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                            <Button variant="outline" size="icon" onClick={() => openEditDialog(assignment)} aria-label={`Edit assignment ${assignment.title}`}>
                                <PenLine className="h-4 w-4" />
                            </Button>
                            <Button variant="destructive" size="icon" onClick={() => confirmDeleteAssignment(assignment)} aria-label={`Delete assignment ${assignment.title}`}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {isFormDialogOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
                <CardHeader className="border-b">
                    <CardTitle>{editingAssignment ? "Edit Assignment" : "Create New Assignment"}</CardTitle>
                    <ShadCnCardDescription>{editingAssignment ? "Update the details of this assignment." : "Provide details and upload files for the new assignment."}</ShadCnCardDescription>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-6">
                    <AssignmentForm
                        onSubmitSuccess={handleFormSubmitSuccess}
                        initialData={editingAssignment || undefined}
                        availableBranches={memoizedFacultyAssignedBranches}
                        isLoading={formSubmitting}
                        setIsLoading={setFormSubmitting}
                    />
                </CardContent>
                <div className="border-t p-4 flex justify-end sticky bottom-0 bg-background">
                    <Button variant="outline" onClick={() => {setIsFormDialogOpen(false); setEditingAssignment(null);}} disabled={formSubmitting}>
                        Cancel
                    </Button>
                </div>
            </Card>
          </div>
      )}

      <AlertDialog open={!!assignmentToDelete} onOpenChange={() => setAssignmentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the assignment "{assignmentToDelete?.title}"? 
              This action cannot be undone and all associated files will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAssignmentToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAssignment} className="bg-destructive hover:bg-destructive/90">
                Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

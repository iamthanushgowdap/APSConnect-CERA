
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Branch, UserProfile, defaultBranches } from '@/types';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { getBranches, createBranch, deleteBranch, getUserProfiles } from '@/lib/supabase-utils';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import ParticleBackground from "@/components/ui/particle-background";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
import { PlusCircle, Trash2, Users, ShieldCheck, BarChart3, Search, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';

const BRANCH_STORAGE_KEY = 'apsconnect_managed_branches'; 

export default function BranchManagementPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [facultyProfiles, setFacultyProfiles] = useState<UserProfile[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [isAddBranchDialogOpen, setIsAddBranchDialogOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchBranchesAndFaculty = useCallback(async () => {
    try {
      // Fetch branches from Supabase
      const branchList = await getBranches();
      setBranches(branchList);

      // Fetch faculty profiles from Supabase
      const allProfiles = await getUserProfiles({ role: 'faculty' });
      setFacultyProfiles(allProfiles);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Fallback to defaults
      setBranches(defaultBranches);
      setFacultyProfiles([]);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'admin') {
        router.push(user ? '/dashboard' : '/login');
      } else {
        fetchBranchesAndFaculty();
        setPageLoading(false);
      }
    }
  }, [user, authLoading, router, fetchBranchesAndFaculty]);

  const handleAddBranch = async () => {
    if (!newBranchName.trim()) {
      toast({ title: "Error", description: "Branch name cannot be empty.", variant: "destructive", duration: 3000 });
      return;
    }
    const upperCaseBranchName = newBranchName.trim().toUpperCase();
    if (branches.map(b => b.toUpperCase()).includes(upperCaseBranchName)) {
      toast({ title: "Error", description: `Branch "${upperCaseBranchName}" already exists.`, variant: "destructive", duration: 3000 });
      return;
    }

    try {
      await createBranch(upperCaseBranchName);
      toast({ title: "Success", description: `Branch "${upperCaseBranchName}" added successfully.`, duration: 3000 });
      setNewBranchName('');
      setIsAddBranchDialogOpen(false);
      fetchBranchesAndFaculty(); // Refresh data
    } catch (error: any) {
      console.error('Error adding branch:', error);
      const errorMessage = error?.message || error?.details || 'Failed to add branch. Please try again.';
      toast({ title: "Error", description: errorMessage, variant: "destructive", duration: 5000 });
    }
  };

  const confirmDeleteBranch = (branchName: Branch) => {
    setBranchToDelete(branchName);
  };

  const handleDeleteBranch = async () => {
    if (!branchToDelete) return;

    try {
      await deleteBranch(branchToDelete);
      toast({ title: "Success", description: `Branch "${branchToDelete}" deleted successfully.`, duration: 3000 });
      setBranchToDelete(null);
      fetchBranchesAndFaculty(); // Refresh data
    } catch (error) {
      console.error('Error deleting branch:', error);
      toast({ title: "Error", description: "Failed to delete branch. Please try again.", variant: "destructive" });
    }
  };

  const getFacultyForBranch = (branchName: Branch): UserProfile[] => {
    return facultyProfiles.filter(faculty => faculty.assigned_branches?.includes(branchName));
  };
  
  const filteredBranches = branches.filter(branch => 
    branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getFacultyForBranch(branch).some(f => 
        f.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.faculty_title?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <SimpleRotatingSpinner className="h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive text-xl sm:text-2xl">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-12 w-12 sm:h-16 sm:w-16 text-destructive mx-auto mb-4" />
            <p className="text-md sm:text-lg text-muted-foreground">You do not have permission to view this page.</p>
            <Link href="/dashboard"><Button variant="outline" className="mt-6">Go to Dashboard</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl relative overflow-hidden">
      {/* Particle background animation */}
      <ParticleBackground />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 relative z-10">
        <div className="flex items-start sm:items-center gap-3">
            <Button variant="outline" size="icon" onClick={() => router.back()} aria-label="Go back" className="shrink-0">
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary flex items-center">
                    <BarChart3 className="mr-2.5 h-6 w-6 sm:h-7 sm:w-7 shrink-0" /> Branch Management
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-muted-foreground">Define and manage college branches and view associated faculty.</p>
            </div>
        </div>
        <Dialog open={isAddBranchDialogOpen} onOpenChange={setIsAddBranchDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Branch
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Branch</DialogTitle>
              <DialogDescription>
                Enter the name for the new branch (e.g., CSE, AI & ML). It will be stored in uppercase.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="branch-name" className="text-right">
                  Name
                </Label>
                <Input
                  id="branch-name"
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., MECHANICAL"
                  autoCapitalize="characters"
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button onClick={handleAddBranch}>Add Branch</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Current Branches</CardTitle>
           <div className="relative mt-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search branches or faculty..."
              className="pl-8 w-full sm:w-1/2 lg:w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search branches or faculty"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredBranches.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
                {searchTerm ? "No branches match your search." : "No branches defined. Click 'Add New Branch' to get started."}
            </p>
          ) : (
            <div className="space-y-6">
              {filteredBranches.map(branch => (
                <Card key={branch} className="border-l-4 border-primary/70">
                  <CardHeader className="flex flex-row justify-between items-center pb-3 pt-4 px-4">
                    <CardTitle className="text-lg sm:text-xl">{branch}</CardTitle>
                    <Button variant="destructive" size="sm" onClick={() => confirmDeleteBranch(branch)} aria-label={`Delete branch ${branch}`}>
                      <Trash2 className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">Delete</span>
                    </Button>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-2">Associated Faculty ({getFacultyForBranch(branch).length}):</h4>
                    {getFacultyForBranch(branch).length > 0 ? (
                      <div className="overflow-x-auto">
                      <Table className="min-w-[500px]">
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[40%]">Name</TableHead>
                            <TableHead className="w-[30%]">Email</TableHead>
                            <TableHead className="w-[30%]">Title/Role</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getFacultyForBranch(branch).map(faculty => (
                            <TableRow key={faculty.id}>
                              <TableCell>{faculty.full_name || 'N/A'}</TableCell>
                              <TableCell className="break-all">{faculty.email}</TableCell>
                              <TableCell>{faculty.faculty_title || <Badge variant="outline">Not Set</Badge>}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No faculty members are currently assigned to this branch.</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!branchToDelete} onOpenChange={() => setBranchToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the branch "{branchToDelete}"? This action cannot be undone.
              <br /><br />
              <strong>Warning:</strong> This will also permanently delete all groups associated with this branch, including:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Department announcement groups</li>
                <li>All class groups (1st-8th semester)</li>
                <li>All student discussion groups</li>
                <li>All group memberships and messages</li>
              </ul>
              <br />
              If this branch has active users, they will lose access to their groups.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBranchToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBranch} className="bg-destructive hover:bg-destructive/90">
                Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
    

    
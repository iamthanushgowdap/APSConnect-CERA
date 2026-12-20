"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Branch, UserProfile, defaultBranches } from "@/types";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import {
  getBranches,
  createBranch,
  deleteBranch,
  getUserProfiles,
} from "@/lib/supabase-utils";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import ParticleBackground from "@/components/ui/particle-background";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  PlusCircle,
  Trash2,
  ShieldCheck,
  BarChart3,
  Search,
  ArrowLeft,
  Building2,
  X,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Mail,
  Award,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DefaultSpinner } from "@/components/ui/loading-spinners";

function getRolePriority(title?: string | null): {
  rank: number;
  label: string;
  badgeClass: string;
} {
  const t = (title || "").trim().toLowerCase();
  if (
    /\bhod\b/.test(t) ||
    t.includes("head of department") ||
    t.includes("dean") ||
    t.includes("principal")
  ) {
    return {
      rank: 1,
      label: title?.trim() || "HOD",
      badgeClass:
        "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700",
    };
  }
  if (t.includes("associate professor") || t.includes("assoc")) {
    return {
      rank: 3,
      label: title?.trim() || "Associate Professor",
      badgeClass:
        "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700",
    };
  }
  if (t.includes("assistant professor") || t.includes("asst")) {
    return {
      rank: 4,
      label: title?.trim() || "Assistant Professor",
      badgeClass:
        "bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-900/40 dark:text-teal-200 dark:border-teal-700",
    };
  }
  if (t.includes("professor") || /\bprof\b/.test(t)) {
    return {
      rank: 2,
      label: title?.trim() || "Professor",
      badgeClass:
        "bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-900/40 dark:text-purple-200 dark:border-purple-700",
    };
  }
  return {
    rank: t ? 5 : 6,
    label: title?.trim() || "Not Set",
    badgeClass: "bg-muted text-muted-foreground border-border",
  };
}

export default function BranchManagementPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [facultyProfiles, setFacultyProfiles] = useState<UserProfile[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [isAddBranchDialogOpen, setIsAddBranchDialogOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>({});

  const fetchBranchesAndFaculty = useCallback(async () => {
    try {
      const [branchList, allProfiles] = await Promise.all([
        getBranches(),
        getUserProfiles({ role: "faculty" }),
      ]);
      setBranches((branchList || []).sort((a, b) => a.localeCompare(b)));
      setFacultyProfiles(allProfiles || []);
    } catch (error) {
      console.error("Error fetching branches and faculty:", error);
      setBranches(defaultBranches);
      setFacultyProfiles([]);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        router.push(user ? "/dashboard" : "/login");
      } else {
        fetchBranchesAndFaculty().finally(() => setPageLoading(false));
      }
    }
  }, [user, authLoading, router, fetchBranchesAndFaculty]);

  const handleAddBranch = async () => {
    const trimmed = newBranchName.trim();
    if (!trimmed) {
      toast({
        title: "Error",
        description: "Branch name cannot be empty.",
        variant: "destructive",
      });
      return;
    }
    const upperCaseBranchName = trimmed.toUpperCase();
    if (branches.map((b) => b.toUpperCase()).includes(upperCaseBranchName)) {
      toast({
        title: "Error",
        description: `Branch "${upperCaseBranchName}" already exists.`,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await createBranch(upperCaseBranchName);
      toast({
        title: "Branch Added",
        description: `Branch "${upperCaseBranchName}" has been created.`,
      });
      setNewBranchName("");
      setIsAddBranchDialogOpen(false);
      await fetchBranchesAndFaculty();
    } catch (error: any) {
      console.error("Error adding branch:", error);
      toast({
        title: "Error",
        description:
          error?.message || error?.details || "Failed to add branch.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBranch = async () => {
    if (!branchToDelete) return;
    try {
      await deleteBranch(branchToDelete);
      toast({
        title: "Branch Deleted",
        description: `Branch "${branchToDelete}" deleted successfully.`,
      });
      setBranchToDelete(null);
      await fetchBranchesAndFaculty();
    } catch (error) {
      console.error("Error deleting branch:", error);
      toast({
        title: "Error",
        description: "Failed to delete branch. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getFacultyForBranch = useCallback(
    (branchName: Branch): UserProfile[] => {
      return facultyProfiles
        .filter((f) => f.assigned_branches?.includes(branchName))
        .sort((a, b) => {
          const ra = getRolePriority(a.faculty_title).rank;
          const rb = getRolePriority(b.faculty_title).rank;
          if (ra !== rb) return ra - rb;
          return (a.full_name || "").localeCompare(b.full_name || "");
        });
    },
    [facultyProfiles]
  );

  const filteredBranches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return branches;
    return branches.filter(
      (branch) =>
        branch.toLowerCase().includes(q) ||
        getFacultyForBranch(branch).some(
          (f) =>
            f.full_name?.toLowerCase().includes(q) ||
            f.email.toLowerCase().includes(q) ||
            f.faculty_title?.toLowerCase().includes(q)
        )
    );
  }, [branches, searchTerm, getFacultyForBranch]);

  const stats = useMemo(() => {
    let hodCount = 0;
    for (const f of facultyProfiles) {
      if (getRolePriority(f.faculty_title).rank === 1) hodCount++;
    }
    return {
      branches: branches.length,
      faculty: facultyProfiles.length,
      hods: hodCount,
    };
  }, [branches.length, facultyProfiles]);

  useEffect(() => {
    if (branches.length > 0 && Object.keys(expandedBranches).length === 0) {
      setExpandedBranches({ [branches[0]]: true });
    }
  }, [branches, expandedBranches]);

  const toggleBranch = (branch: string) => {
    setExpandedBranches((prev) => ({ ...prev, [branch]: !prev[branch] }));
  };

  const allExpanded =
    filteredBranches.length > 0 &&
    filteredBranches.every((b) => expandedBranches[b]);

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedBranches({});
    } else {
      const next: Record<string, boolean> = {};
      for (const b of filteredBranches) next[b] = true;
      setExpandedBranches(next);
    }
  };

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-3 sm:px-6 pt-24 pb-10 flex justify-center items-center min-h-[60vh]">
        <DefaultSpinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-14 w-14 text-destructive mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">
              You do not have permission to view this page.
            </p>
            <Link href="/dashboard">
              <Button variant="outline" className="mt-6">
                Go to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isSearching = searchTerm.trim().length > 0;

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl relative overflow-hidden space-y-6">
      <ParticleBackground />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
        <div className="space-y-1 min-w-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="gap-1.5 h-8 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2.5">
            <BarChart3 className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            Branch Management
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Define and manage college branches and view associated faculty.
          </p>
        </div>

        <Dialog
          open={isAddBranchDialogOpen}
          onOpenChange={setIsAddBranchDialogOpen}
        >
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto shrink-0">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Branch
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle>Add New Branch</DialogTitle>
              <DialogDescription>
                Enter the name for the new branch (e.g., CSE, AI &amp; ML). It
                will be stored in uppercase.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-3">
              <Label htmlFor="branch-name">Branch Name</Label>
              <Input
                id="branch-name"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                placeholder="e.g., MECHANICAL"
                autoCapitalize="characters"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddBranch();
                  }
                }}
              />
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleAddBranch} disabled={isSubmitting}>
                {isSubmitting ? "Adding..." : "Add Branch"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 relative z-10">
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Total Branches</p>
            <p className="text-xl sm:text-2xl font-bold">{stats.branches}</p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Total Faculty</p>
            <p className="text-xl sm:text-2xl font-bold text-primary">
              {stats.faculty}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">HODs</p>
            <p className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
              {stats.hods}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Current Branches */}
      <Card className="shadow-lg relative z-10 border-border/70">
        <CardHeader className="px-4 sm:px-6 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary shrink-0" />
                Current Branches
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Showing {filteredBranches.length} of {branches.length} branches.
                Faculty sorted from HOD to Professor.
              </CardDescription>
            </div>
            {filteredBranches.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleExpandAll}
                className="w-full sm:w-auto gap-1.5 h-8 text-xs shrink-0"
              >
                <ChevronsUpDown className="h-3.5 w-3.5" />
                {allExpanded ? "Collapse All" : "Expand All"}
              </Button>
            )}
          </div>

          <div className="relative pt-3 max-w-md">
            <Search className="absolute left-3 top-[calc(50%+6px)] -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search branches or faculty..."
              className="pl-9 pr-8 h-9 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search branches or faculty"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-[calc(50%+6px)] -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </CardHeader>

        <CardContent className="px-3 sm:px-6 space-y-3">
          {filteredBranches.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              <Building2 className="h-10 w-10 mx-auto mb-3 opacity-50" />
              {searchTerm
                ? "No branches match your search."
                : 'No branches defined. Click "Add New Branch" to get started.'}
            </div>
          ) : (
            filteredBranches.map((branch) => {
              const facultyList = getFacultyForBranch(branch);
              const isOpen = isSearching || !!expandedBranches[branch];
              const hod = facultyList.find(
                (f) => getRolePriority(f.faculty_title).rank === 1
              );

              return (
                <div
                  key={branch}
                  className="rounded-xl border border-border/80 bg-card/60 overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-muted/40">
                    <button
                      type="button"
                      onClick={() => toggleBranch(branch)}
                      className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                    >
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <Building2 className="h-4 w-4 text-primary shrink-0" />
                      <span className="font-semibold text-sm sm:text-base truncate">
                        {branch}
                      </span>
                      <Badge variant="secondary" className="text-[11px] shrink-0">
                        <Users className="h-3 w-3 mr-1" />
                        {facultyList.length}
                      </Badge>
                      {hod && (
                        <Badge
                          variant="outline"
                          className="hidden sm:inline-flex text-[11px] bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700"
                        >
                          <Award className="h-3 w-3 mr-1" />
                          HOD: {hod.full_name}
                        </Badge>
                      )}
                    </button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setBranchToDelete(branch)}
                      className="w-full sm:w-auto h-8 text-xs shrink-0"
                      aria-label={`Delete branch ${branch}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Delete
                    </Button>
                  </div>

                  {isOpen && (
                    <div className="p-3 sm:p-4 border-t border-border/60">
                      {facultyList.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                          {facultyList.map((faculty) => {
                            const roleMeta = getRolePriority(faculty.faculty_title);
                            return (
                              <div
                                key={faculty.id}
                                className="rounded-lg border border-border/70 bg-card p-3 sm:p-3.5 space-y-1.5 hover:border-primary/40 transition-colors"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-semibold text-sm leading-snug break-words">
                                    {faculty.full_name || "N/A"}
                                  </p>
                                  {roleMeta.rank === 1 && (
                                    <Award className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                                  )}
                                </div>
                                <Badge
                                  variant="outline"
                                  className={`text-[11px] ${roleMeta.badgeClass}`}
                                >
                                  {roleMeta.label}
                                </Badge>
                                <div className="flex items-start gap-2 text-xs text-muted-foreground pt-1 min-w-0">
                                  <Mail className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                  <span className="break-all">{faculty.email}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">
                          No faculty members are currently assigned to this branch.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!branchToDelete}
        onOpenChange={() => setBranchToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm text-muted-foreground">
                <p>
                  Are you sure you want to delete the branch &ldquo;
                  {branchToDelete}&rdquo;? This action cannot be undone.
                </p>
                <p>
                  <strong>Warning:</strong> This will also permanently delete
                  all groups associated with this branch, including:
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Department announcement groups</li>
                  <li>All class groups (1st&ndash;8th semester)</li>
                  <li>All student discussion groups</li>
                  <li>All group memberships and messages</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBranchToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBranch}
              className="bg-destructive hover:bg-destructive/90"
            >
              Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

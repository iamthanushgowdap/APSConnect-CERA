"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import * as z from "zod";
import {
  PlusCircle,
  Trash2,
  Edit3,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Search,
  BookCopy,
  X,
  Building2,
  GraduationCap,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  FlaskConical,
  BookOpen,
  MapPin,
  User as UserIcon,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DefaultSpinner } from "@/components/ui/loading-spinners";
import type { Branch, Semester, Subject, UserProfile } from "@/types";
import { defaultBranches, semesters } from "@/types";
import {
  getBranches,
  getUserProfiles,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "@/lib/supabase-utils";

const subjectFormSchema = z.object({
  name: z.string().min(2, "Subject name must be at least 2 characters.").max(100),
  code: z.string().min(1, "Subject code is required.").max(20),
  branch: z.string({ required_error: "Branch is required." }),
  semester: z.string({ required_error: "Semester is required." }) as z.ZodSchema<Semester>,
  type: z.enum(["class", "lab"], { required_error: "Subject type is required." }),
  room_number: z.string().optional(),
  assignedFacultyUids: z.array(z.string()).optional(),
});

type SubjectFormValues = z.infer<typeof subjectFormSchema>;

function getSemesterRank(sem: string): number {
  const idx = semesters.indexOf(sem as Semester);
  return idx !== -1 ? idx : 999;
}

export default function SubjectManagementPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allFacultyProfiles, setAllFacultyProfiles] = useState<UserProfile[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("all");

  const [managedBranches, setManagedBranches] = useState<Branch[]>(defaultBranches);
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>({});
  const [expandedSemesters, setExpandedSemesters] = useState<Record<string, boolean>>({});

  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: {
      name: "",
      code: "",
      branch: undefined,
      semester: undefined,
      type: "class",
      room_number: "",
      assignedFacultyUids: [],
    },
  });

  const watchedFormBranch = useWatch({ control: form.control, name: "branch" });
  const watchedFormSemester = useWatch({ control: form.control, name: "semester" });

  // Faculty lookup map for fast, accurate rendering across the list
  const facultyMap = useMemo(() => {
    const map = new Map<string, UserProfile>();
    for (const f of allFacultyProfiles) map.set(f.id, f);
    return map;
  }, [allFacultyProfiles]);

  // Faculty eligible for assignment inside the Add/Edit dialog
  const dialogFacultyOptions = useMemo(() => {
    if (!watchedFormBranch || !watchedFormSemester) return [];
    return allFacultyProfiles
      .filter(
        (faculty) =>
          faculty.assigned_branches?.includes(watchedFormBranch) &&
          (!faculty.assigned_semesters ||
            faculty.assigned_semesters.length === 0 ||
            faculty.assigned_semesters.includes(watchedFormSemester))
      )
      .sort((a, b) => (a.full_name || "").localeCompare(b.full_name || ""));
  }, [allFacultyProfiles, watchedFormBranch, watchedFormSemester]);

  const loadAllData = useCallback(async () => {
    try {
      const [subjectsData, facultyList, branchList] = await Promise.all([
        getSubjects(),
        getUserProfiles({ role: "faculty" }),
        getBranches().catch(() => defaultBranches),
      ]);
      setSubjects(subjectsData || []);
      setAllFacultyProfiles(facultyList || []);
      setManagedBranches(branchList && branchList.length > 0 ? branchList : defaultBranches);
    } catch (error) {
      console.error("Error loading subject management data:", error);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        router.push(user ? "/dashboard" : "/login");
      } else {
        loadAllData().finally(() => setPageLoading(false));
      }
    }
  }, [user, authLoading, router, loadAllData]);

  const handleFormSubmit = async (data: SubjectFormValues) => {
    try {
      const normalizedCode = data.code.trim().toUpperCase();
      const duplicate = subjects.some(
        (s) =>
          s.id !== editingSubject?.id &&
          s.branch === data.branch &&
          s.semester === data.semester &&
          s.code.toUpperCase() === normalizedCode
      );

      if (duplicate) {
        toast({
          title: "Duplicate Subject Code",
          description: `A subject with code "${normalizedCode}" already exists for ${data.branch} - ${data.semester}.`,
          variant: "destructive",
        });
        return;
      }

      const payload: Omit<Subject, "id" | "created_at" | "updated_at"> = {
        name: data.name.trim(),
        code: normalizedCode,
        branch: data.branch,
        semester: data.semester as Semester,
        type: data.type,
        room_number: data.room_number?.trim() || undefined,
        assignedFacultyUids: data.assignedFacultyUids || [],
      };

      if (editingSubject) {
        await updateSubject(editingSubject.id, payload);
        setSubjects((prev) =>
          prev.map((s) => (s.id === editingSubject.id ? { ...s, ...payload } : s))
        );
        toast({ title: "Subject Updated", description: `"${payload.name}" has been updated.` });
      } else {
        const createdSubject = await createSubject(payload);
        setSubjects((prev) => [...prev, createdSubject]);
        toast({ title: "Subject Created", description: `"${payload.name}" has been created.` });
      }

      setIsFormOpen(false);
      setEditingSubject(null);
      form.reset();
    } catch (error) {
      console.error("Error saving subject:", error);
      toast({
        title: "Error",
        description: "Failed to save subject. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (subject: Subject) => {
    setEditingSubject(subject);
    form.reset({
      name: subject.name,
      code: subject.code,
      branch: subject.branch,
      semester: subject.semester,
      type: subject.type || "class",
      room_number: subject.room_number || "",
      assignedFacultyUids: subject.assignedFacultyUids || [],
    });
    setIsFormOpen(true);
  };

  const openCreateDialog = () => {
    setEditingSubject(null);
    form.reset({
      name: "",
      code: "",
      branch: branchFilter !== "all" ? branchFilter : undefined,
      semester: undefined,
      type: "class",
      room_number: "",
      assignedFacultyUids: [],
    });
    setIsFormOpen(true);
  };

  const handleDeleteSubject = async () => {
    if (!subjectToDelete) return;
    try {
      await deleteSubject(subjectToDelete.id);
      setSubjects((prev) => prev.filter((s) => s.id !== subjectToDelete.id));
      toast({
        title: "Subject Deleted",
        description: `"${subjectToDelete.name}" has been deleted.`,
      });
      setSubjectToDelete(null);
    } catch (error) {
      console.error("Error deleting subject:", error);
      toast({
        title: "Error",
        description: "Failed to delete subject. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredSubjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return subjects.filter((subject) => {
      if (branchFilter !== "all" && subject.branch !== branchFilter) {
        return false;
      }
      if (!q) return true;
      const facultyNames = (subject.assignedFacultyUids || [])
        .map((uid) => facultyMap.get(uid)?.full_name || "")
        .join(" ")
        .toLowerCase();
      return (
        subject.name.toLowerCase().includes(q) ||
        subject.code.toLowerCase().includes(q) ||
        subject.branch.toLowerCase().includes(q) ||
        subject.semester.toLowerCase().includes(q) ||
        (subject.room_number || "").toLowerCase().includes(q) ||
        facultyNames.includes(q)
      );
    });
  }, [subjects, branchFilter, searchTerm, facultyMap]);

  // Hierarchical Branch -> Semester -> Subjects list
  const hierarchy = useMemo(() => {
    const branchMap = new Map<string, Map<string, Subject[]>>();

    for (const s of filteredSubjects) {
      if (!branchMap.has(s.branch)) branchMap.set(s.branch, new Map());
      const semMap = branchMap.get(s.branch)!;
      if (!semMap.has(s.semester)) semMap.set(s.semester, []);
      semMap.get(s.semester)!.push(s);
    }

    return Array.from(branchMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([branch, semMap]) => {
        const semList = Array.from(semMap.entries())
          .sort(([a], [b]) => getSemesterRank(a) - getSemesterRank(b))
          .map(([semester, list]) => ({
            semester,
            subjects: [...list].sort((a, b) => a.name.localeCompare(b.name)),
          }));
        const totalSubjects = semList.reduce((acc, item) => acc + item.subjects.length, 0);
        return { branch, semesters: semList, totalSubjects };
      });
  }, [filteredSubjects]);

  const stats = useMemo(() => {
    const labCount = subjects.filter((s) => s.type === "lab").length;
    const classCount = subjects.length - labCount;
    const branchCount = new Set(subjects.map((s) => s.branch)).size;
    return {
      total: subjects.length,
      branches: branchCount,
      classes: classCount,
      labs: labCount,
    };
  }, [subjects]);

  // Auto-open first branch & semester initially
  useEffect(() => {
    if (hierarchy.length > 0 && Object.keys(expandedBranches).length === 0) {
      const first = hierarchy[0];
      setExpandedBranches({ [first.branch]: true });
      if (first.semesters.length > 0) {
        setExpandedSemesters({ [`${first.branch}::${first.semesters[0].semester}`]: true });
      }
    }
  }, [hierarchy, expandedBranches]);

  const toggleBranch = (branch: string) => {
    setExpandedBranches((prev) => ({ ...prev, [branch]: !prev[branch] }));
  };

  const toggleSemester = (branch: string, semester: string) => {
    const key = `${branch}::${semester}`;
    setExpandedSemesters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allExpanded =
    hierarchy.length > 0 && hierarchy.every((b) => expandedBranches[b.branch]);

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedBranches({});
      setExpandedSemesters({});
    } else {
      const nextB: Record<string, boolean> = {};
      const nextS: Record<string, boolean> = {};
      for (const b of hierarchy) {
        nextB[b.branch] = true;
        for (const s of b.semesters) {
          nextS[`${b.branch}::${s.semester}`] = true;
        }
      }
      setExpandedBranches(nextB);
      setExpandedSemesters(nextS);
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
            <Sparkles className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            Subject Management
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Create subjects and assign faculty for each branch and semester.
          </p>
        </div>

        <Button onClick={openCreateDialog} className="w-full sm:w-auto shrink-0">
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Subject
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Total Subjects</p>
            <p className="text-xl sm:text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Branches</p>
            <p className="text-xl sm:text-2xl font-bold">{stats.branches}</p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Theory Classes</p>
            <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.classes}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Labs</p>
            <p className="text-xl sm:text-2xl font-bold text-orange-600 dark:text-orange-400">
              {stats.labs}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Subject List */}
      <Card className="shadow-lg relative z-10 border-border/70">
        <CardHeader className="px-4 sm:px-6 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <BookCopy className="h-5 w-5 text-primary shrink-0" />
                Subject List
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Organized branch-wise and semester-wise ({filteredSubjects.length} subjects).
              </CardDescription>
            </div>
            {hierarchy.length > 0 && (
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

          <div className="flex flex-col sm:flex-row gap-2.5 pt-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by subject, code, room, or faculty..."
                className="pl-9 pr-8 h-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search subjects"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Select value={branchFilter} onValueChange={setBranchFilter}>
              <SelectTrigger className="w-full sm:w-48 h-9 text-sm">
                <Building2 className="h-3.5 w-3.5 mr-2 text-muted-foreground shrink-0" />
                <SelectValue placeholder="All Branches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                {managedBranches.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="px-3 sm:px-6 space-y-4">
          {hierarchy.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              <BookCopy className="h-10 w-10 mx-auto mb-3 opacity-50" />
              {searchTerm || branchFilter !== "all"
                ? "No subjects match your filters."
                : 'No subjects created yet. Click "Add New Subject" to get started.'}
            </div>
          ) : (
            hierarchy.map((branchGroup) => {
              const isBranchOpen = isSearching || !!expandedBranches[branchGroup.branch];
              return (
                <div
                  key={branchGroup.branch}
                  className="rounded-xl border border-border/80 bg-card/60 overflow-hidden"
                >
                  {/* Branch Header */}
                  <button
                    type="button"
                    onClick={() => toggleBranch(branchGroup.branch)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-muted/40 hover:bg-muted/70 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isBranchOpen ? (
                        <ChevronDown className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <Building2 className="h-4 w-4 text-primary shrink-0" />
                      <span className="font-semibold text-sm sm:text-base truncate">
                        {branchGroup.branch}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge variant="outline" className="text-[11px]">
                        {branchGroup.semesters.length}{" "}
                        {branchGroup.semesters.length === 1 ? "Sem" : "Sems"}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px]">
                        {branchGroup.totalSubjects}{" "}
                        {branchGroup.totalSubjects === 1 ? "Subject" : "Subjects"}
                      </Badge>
                    </div>
                  </button>

                  {/* Semesters */}
                  {isBranchOpen && (
                    <div className="p-3 sm:p-4 space-y-3 border-t border-border/60">
                      {branchGroup.semesters.map((semGroup) => {
                        const semKey = `${branchGroup.branch}::${semGroup.semester}`;
                        const isSemOpen = isSearching || !!expandedSemesters[semKey];
                        return (
                          <div
                            key={semKey}
                            className="rounded-lg border border-border/60 bg-background/60 overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                toggleSemester(branchGroup.branch, semGroup.semester)
                              }
                              className="w-full flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-muted/20 hover:bg-muted/40 transition-colors text-left"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {isSemOpen ? (
                                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                                )}
                                <GraduationCap className="h-4 w-4 text-primary/80 shrink-0" />
                                <span className="font-medium text-xs sm:text-sm truncate">
                                  {semGroup.semester}
                                </span>
                              </div>
                              <Badge variant="secondary" className="text-[11px] shrink-0">
                                {semGroup.subjects.length}
                              </Badge>
                            </button>

                            {isSemOpen && (
                              <div className="p-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 border-t border-border/50">
                                {semGroup.subjects.map((subject) => {
                                  const isLab = subject.type === "lab";
                                  const assignedNames = (subject.assignedFacultyUids || [])
                                    .map((uid) => facultyMap.get(uid)?.full_name || facultyMap.get(uid)?.email)
                                    .filter(Boolean) as string[];

                                  return (
                                    <div
                                      key={subject.id}
                                      className="flex flex-col rounded-lg border border-border/70 bg-card p-3.5 sm:p-4 hover:shadow-md hover:border-primary/40 transition-all gap-3"
                                    >
                                      <div className="space-y-1.5 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                          <h4 className="font-semibold text-sm sm:text-base leading-snug break-words">
                                            {subject.name}
                                          </h4>
                                          <Badge
                                            variant="outline"
                                            className="font-mono text-[10px] sm:text-[11px] shrink-0"
                                          >
                                            {subject.code}
                                          </Badge>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <Badge
                                            variant="outline"
                                            className={`text-[11px] gap-1 ${
                                              isLab
                                                ? "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/40 dark:text-orange-200 dark:border-orange-700"
                                                : "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700"
                                            }`}
                                          >
                                            {isLab ? (
                                              <FlaskConical className="h-3 w-3" />
                                            ) : (
                                              <BookOpen className="h-3 w-3" />
                                            )}
                                            {isLab ? "Lab" : "Class"}
                                          </Badge>
                                          {subject.room_number && (
                                            <Badge
                                              variant="secondary"
                                              className="text-[11px] gap-1 font-normal"
                                            >
                                              <MapPin className="h-3 w-3" />
                                              Room {subject.room_number}
                                            </Badge>
                                          )}
                                        </div>
                                      </div>

                                      <div className="flex items-start gap-2 text-xs text-muted-foreground min-w-0">
                                        <UserIcon className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                        <span className="break-words">
                                          {assignedNames.length > 0
                                            ? assignedNames.join(", ")
                                            : "No faculty assigned"}
                                        </span>
                                      </div>

                                      <div className="mt-auto pt-2.5 border-t border-border/50 flex items-center gap-2">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="flex-1 h-8 text-xs"
                                          onClick={() => openEditDialog(subject)}
                                        >
                                          <Edit3 className="h-3.5 w-3.5 mr-1.5" />
                                          Edit
                                        </Button>
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          className="flex-1 h-8 text-xs"
                                          onClick={() => setSubjectToDelete(subject)}
                                        >
                                          <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                                          Delete
                                        </Button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Subject Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSubject ? "Edit Subject" : "Add New Subject"}
            </DialogTitle>
            <DialogDescription>
              Fill in the details and assign faculty for this subject.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleFormSubmit)}
              className="space-y-4 py-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="branch"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Branch</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select branch" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {managedBranches.map((b) => (
                            <SelectItem key={b} value={b}>
                              {b}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="semester"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Semester</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select semester" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {semesters.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Data Structures" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Code</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., BCS304" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="class">Class</SelectItem>
                          <SelectItem value="lab">Lab</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="room_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room Number (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 301, Lab-1" {...field} />
                      </FormControl>
                      <ShadCnFormDescription className="text-[11px]">
                        Typical classroom or lab
                      </ShadCnFormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="assignedFacultyUids"
                render={() => (
                  <FormItem>
                    <FormLabel>Assign Faculty</FormLabel>
                    {!watchedFormBranch || !watchedFormSemester ? (
                      <div className="p-4 border rounded-md bg-muted/20 text-center text-xs sm:text-sm text-muted-foreground">
                        Select a branch and semester above to view eligible faculty.
                      </div>
                    ) : dialogFacultyOptions.length === 0 ? (
                      <div className="p-4 border rounded-md bg-amber-50/70 dark:bg-amber-900/20 text-center">
                        <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                          No faculty members assigned to {watchedFormBranch} -{" "}
                          {watchedFormSemester}.
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Update faculty profiles in User Management to assign them.
                        </p>
                      </div>
                    ) : (
                      <div className="p-3 border rounded-md max-h-48 overflow-y-auto space-y-2 bg-muted/20">
                        <p className="text-[11px] text-muted-foreground font-medium">
                          Faculty for {watchedFormBranch} - {watchedFormSemester}:
                        </p>
                        {dialogFacultyOptions.map((faculty) => (
                          <FormField
                            key={faculty.id}
                            control={form.control}
                            name="assignedFacultyUids"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2.5 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(faculty.id)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), faculty.id])
                                        : field.onChange(
                                            (field.value || []).filter(
                                              (uid: string) => uid !== faculty.id
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal text-sm flex-1 cursor-pointer">
                                  <span>{faculty.full_name || faculty.email}</span>
                                  {faculty.faculty_title && (
                                    <span className="text-xs text-muted-foreground ml-1.5">
                                      ({faculty.faculty_title})
                                    </span>
                                  )}
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="gap-2 sm:gap-0">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {editingSubject ? "Update Subject" : "Create Subject"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!subjectToDelete}
        onOpenChange={() => setSubjectToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the subject &ldquo;
              {subjectToDelete?.name}&rdquo; ({subjectToDelete?.code})? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSubject}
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

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  UserProfile,
  Branch,
  defaultBranches,
  Semester,
  semesters,
  Subject,
} from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  PlusCircle,
  Users,
  Loader2,
  Trash2,
  Edit3,
  Search,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Building2,
  Mail,
  Phone,
  BookOpen,
  X,
  ChevronsUpDown,
  Award,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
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
  getUserProfiles,
  updateUserProfile,
  deleteUserProfile,
  createFaculty,
  getBranches,
} from "@/lib/supabase-utils";
import { supabase } from "@/lib/supabase";
import { DefaultSpinner } from "@/components/ui/loading-spinners";

const facultyFormSchema = z
  .object({
    displayName: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Invalid email address."),
    pronouns: z
      .string()
      .max(50, "Pronouns too long.")
      .optional()
      .or(z.literal("")),
    phoneNumber: z
      .string()
      .min(10, "Phone number must be at least 10 digits.")
      .optional()
      .or(z.literal("")),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .optional()
      .or(z.literal("")),
    confirmPassword: z.string().optional().or(z.literal("")),
    assignedBranches: z
      .array(z.string())
      .min(1, "At least one branch must be selected."),
    assignedSemesters: z.array(z.string()).optional(),
    facultyTitle: z.string().optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.password || data.confirmPassword) {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    }
  );

type FacultyFormValues = z.infer<typeof facultyFormSchema>;

interface RoleMeta {
  rank: number;
  label: string;
  badgeClass: string;
}

/**
 * Determines sorting priority from HOD (highest) down to Professor,
 * Associate Professor, Assistant Professor, Lecturer, and Other.
 */
function getFacultyRoleMeta(title?: string | null): RoleMeta {
  const t = (title || "").trim().toLowerCase();

  if (
    /\bhod\b/.test(t) ||
    t.includes("head of department") ||
    t.includes("head of the department") ||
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

  if (t.includes("associate professor") || t.includes("assoc. prof") || t.includes("assoc prof")) {
    return {
      rank: 3,
      label: title?.trim() || "Associate Professor",
      badgeClass:
        "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700",
    };
  }

  if (
    t.includes("assistant professor") ||
    t.includes("asst. prof") ||
    t.includes("asst prof") ||
    t.includes("asst.professor")
  ) {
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

  if (
    t.includes("lecturer") ||
    t.includes("instructor") ||
    t.includes("lab") ||
    t.includes("tutor")
  ) {
    return {
      rank: 5,
      label: title?.trim() || "Lecturer",
      badgeClass:
        "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600",
    };
  }

  return {
    rank: t ? 5 : 6,
    label: title?.trim() || "Faculty",
    badgeClass: "bg-muted text-muted-foreground border-border",
  };
}

function getSemesterRank(sem: string): number {
  const idx = semesters.indexOf(sem as Semester);
  if (idx !== -1) return idx;
  const num = parseInt(sem, 10);
  if (!Number.isNaN(num)) return num;
  return 999; // "General / All Semesters" goes last
}

const UNASSIGNED_BRANCH = "Unassigned Branch";
const GENERAL_SEMESTER = "General / All Semesters";

export default function ManageFacultyTab() {
  const [facultyMembers, setFacultyMembers] = useState<UserProfile[]>([]);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<UserProfile | null>(null);
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [availableBranches, setAvailableBranches] =
    useState<Branch[]>(defaultBranches);
  const [expandedBranches, setExpandedBranches] = useState<
    Record<string, boolean>
  >({});
  const [expandedSemesters, setExpandedSemesters] = useState<
    Record<string, boolean>
  >({});

  const form = useForm<FacultyFormValues>({
    resolver: zodResolver(facultyFormSchema),
    defaultValues: {
      displayName: "",
      email: "",
      pronouns: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      assignedBranches: [],
      assignedSemesters: [],
      facultyTitle: "",
    },
  });

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const branchList = await getBranches();
        setAvailableBranches(branchList);
      } catch (error) {
        console.error("Error fetching branches:", error);
        setAvailableBranches(defaultBranches);
      }
    };
    fetchBranches();
  }, []);

  const fetchFacultyAndSubjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const [allUsers, subjectsRes] = await Promise.all([
        getUserProfiles({ role: "faculty" }),
        supabase.from("subjects").select("*").order("name"),
      ]);

      setFacultyMembers(
        allUsers.sort((a, b) =>
          (a.full_name || "").localeCompare(b.full_name || "")
        )
      );

      if (subjectsRes.error) {
        console.error("Error fetching subjects:", subjectsRes.error);
        setAllSubjects([]);
      } else {
        setAllSubjects(subjectsRes.data || []);
      }
    } catch (error) {
      console.error("Error fetching faculty and subjects:", error);
      setFacultyMembers([]);
      setAllSubjects([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFacultyAndSubjects();
  }, [fetchFacultyAndSubjects]);

  const handleFormSubmit = async (data: FacultyFormValues) => {
    try {
      if (!editingFaculty) {
        const existingUsers = await getUserProfiles();
        const existingUser = existingUsers.find(
          (u) => u.email.toLowerCase() === data.email.toLowerCase()
        );
        if (existingUser) {
          toast({
            title: "Error Creating Faculty",
            description: "This email address is already in use by another account.",
            variant: "destructive",
            duration: 3000,
          });
          return;
        }
      }

      if (editingFaculty) {
        await updateUserProfile(editingFaculty.id, {
          full_name: data.displayName,
          pronouns: data.pronouns || undefined,
          phone: data.phoneNumber || undefined,
          assigned_branches: data.assignedBranches,
          assigned_semesters: (data.assignedSemesters as Semester[]) || [],
          faculty_title: data.facultyTitle || undefined,
          updated_at: new Date().toISOString(),
        });
        toast({
          title: "Faculty Updated",
          description: `${data.displayName} has been successfully updated.`,
          duration: 3000,
        });
      } else {
        const createdFaculty = await createFaculty({
          email: data.email,
          password: data.password!,
          displayName: data.displayName,
          pronouns: data.pronouns,
          phone: data.phoneNumber,
          assignedBranches: data.assignedBranches,
          assignedSemesters: data.assignedSemesters || [],
          facultyTitle: data.facultyTitle,
        });

        if (!createdFaculty) {
          throw new Error("Failed to create faculty");
        }

        toast({
          title: "Faculty Created",
          description: `${data.displayName} has been successfully added. They can now login with their email.`,
          duration: 5000,
        });
      }

      fetchFacultyAndSubjects();
      setIsFormOpen(false);
      setEditingFaculty(null);
      form.reset();
    } catch (error) {
      console.error("Error saving faculty:", error);
      toast({
        title: "Error",
        description: "Failed to save faculty. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const openEditDialog = (faculty: UserProfile) => {
    setEditingFaculty(faculty);
    form.reset({
      displayName: faculty.full_name || "",
      email: faculty.email,
      pronouns: faculty.pronouns || "",
      phoneNumber: faculty.phone || "",
      assignedBranches: faculty.assigned_branches || [],
      assignedSemesters: faculty.assigned_semesters || [],
      facultyTitle: faculty.faculty_title || "",
      password: "",
      confirmPassword: "",
    });
    setIsFormOpen(true);
  };

  const openCreateDialog = () => {
    setEditingFaculty(null);
    form.reset({
      displayName: "",
      email: "",
      pronouns: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      assignedBranches: [],
      assignedSemesters: [],
      facultyTitle: "",
    });
    setIsFormOpen(true);
  };

  const handleDeleteFaculty = async (email: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this faculty member? This action cannot be undone."
      )
    ) {
      try {
        const facultyToDelete = facultyMembers.find((f) => f.email === email);
        if (!facultyToDelete) {
          toast({
            title: "Error",
            description: "Faculty member not found.",
            variant: "destructive",
            duration: 3000,
          });
          return;
        }

        const success = await deleteUserProfile(facultyToDelete.id);
        if (success) {
          toast({
            title: "Faculty Deleted",
            description: `Faculty member ${email} has been deleted.`,
            duration: 3000,
          });
          fetchFacultyAndSubjects();
        } else {
          throw new Error("Delete operation failed");
        }
      } catch (error) {
        console.error("Error deleting faculty:", error);
        toast({
          title: "Error",
          description: "Failed to delete faculty. Please try again.",
          variant: "destructive",
          duration: 3000,
        });
      }
    }
  };

  const getSubjectsForFaculty = useCallback(
    (facultyUid: string): Subject[] => {
      return allSubjects.filter(
        (subject) => subject.assignedFacultyUids?.includes(facultyUid) || false
      );
    },
    [allSubjects]
  );

  // Filter faculty by search and selected branch
  const filteredFaculty = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();
    return facultyMembers.filter((faculty) => {
      const branches = faculty.assigned_branches || [];
      if (branchFilter !== "all") {
        if (branchFilter === UNASSIGNED_BRANCH) {
          if (branches.length > 0) return false;
        } else if (!branches.includes(branchFilter)) {
          return false;
        }
      }

      if (!searchLower) return true;
      const facultySubjects = getSubjectsForFaculty(faculty.id);
      return (
        faculty.full_name?.toLowerCase().includes(searchLower) ||
        faculty.email.toLowerCase().includes(searchLower) ||
        faculty.pronouns?.toLowerCase().includes(searchLower) ||
        branches.some((b: string) => b.toLowerCase().includes(searchLower)) ||
        faculty.assigned_semesters?.some((s: string) =>
          s.toLowerCase().includes(searchLower)
        ) ||
        faculty.faculty_title?.toLowerCase().includes(searchLower) ||
        faculty.phone?.includes(searchLower) ||
        facultySubjects.some(
          (s) =>
            s.name.toLowerCase().includes(searchLower) ||
            s.code.toLowerCase().includes(searchLower)
        )
      );
    });
  }, [facultyMembers, branchFilter, searchTerm, getSubjectsForFaculty]);

  // Build Branch -> Semester -> Priority-sorted Faculty tree
  const hierarchy = useMemo(() => {
    const branchMap = new Map<
      string,
      {
        uniqueIds: Set<string>;
        semesters: Map<string, UserProfile[]>;
      }
    >();

    const sortByPriority = (list: UserProfile[]) =>
      [...list].sort((a, b) => {
        const ra = getFacultyRoleMeta(a.faculty_title).rank;
        const rb = getFacultyRoleMeta(b.faculty_title).rank;
        if (ra !== rb) return ra - rb;
        return (a.full_name || "").localeCompare(b.full_name || "");
      });

    for (const faculty of filteredFaculty) {
      const rawBranches =
        faculty.assigned_branches && faculty.assigned_branches.length > 0
          ? faculty.assigned_branches
          : [UNASSIGNED_BRANCH];

      const branches =
        branchFilter !== "all"
          ? rawBranches.filter((b) => b === branchFilter)
          : rawBranches;

      const sems =
        faculty.assigned_semesters && faculty.assigned_semesters.length > 0
          ? faculty.assigned_semesters
          : [GENERAL_SEMESTER];

      for (const branch of branches) {
        if (!branchMap.has(branch)) {
          branchMap.set(branch, { uniqueIds: new Set(), semesters: new Map() });
        }
        const branchNode = branchMap.get(branch)!;
        branchNode.uniqueIds.add(faculty.id);

        for (const sem of sems) {
          if (!branchNode.semesters.has(sem)) {
            branchNode.semesters.set(sem, []);
          }
          const semList = branchNode.semesters.get(sem)!;
          if (!semList.some((f) => f.id === faculty.id)) {
            semList.push(faculty);
          }
        }
      }
    }

    return Array.from(branchMap.entries())
      .sort(([a], [b]) => {
        if (a === UNASSIGNED_BRANCH) return 1;
        if (b === UNASSIGNED_BRANCH) return -1;
        return a.localeCompare(b);
      })
      .map(([branch, node]) => ({
        branch,
        uniqueCount: node.uniqueIds.size,
        semesters: Array.from(node.semesters.entries())
          .sort(([a], [b]) => getSemesterRank(a) - getSemesterRank(b))
          .map(([semester, list]) => ({
            semester,
            faculty: sortByPriority(list),
          })),
      }));
  }, [filteredFaculty, branchFilter]);

  // All distinct branches present in data (for filter dropdown)
  const filterBranchOptions = useMemo(() => {
    const set = new Set<string>(availableBranches);
    let hasUnassigned = false;
    for (const f of facultyMembers) {
      if (f.assigned_branches && f.assigned_branches.length > 0) {
        f.assigned_branches.forEach((b) => set.add(b));
      } else {
        hasUnassigned = true;
      }
    }
    const list = Array.from(set).sort((a, b) => a.localeCompare(b));
    if (hasUnassigned) list.push(UNASSIGNED_BRANCH);
    return list;
  }, [availableBranches, facultyMembers]);

  // Summary counts
  const stats = useMemo(() => {
    let hodCount = 0;
    let profCount = 0;
    for (const f of facultyMembers) {
      const rank = getFacultyRoleMeta(f.faculty_title).rank;
      if (rank === 1) hodCount++;
      else if (rank >= 2 && rank <= 4) profCount++;
    }
    return {
      total: facultyMembers.length,
      branches: hierarchy.length,
      hods: hodCount,
      professors: profCount,
    };
  }, [facultyMembers, hierarchy.length]);

  // Open first branch & its first semester automatically on initial load
  useEffect(() => {
    if (hierarchy.length > 0 && Object.keys(expandedBranches).length === 0) {
      const firstBranch = hierarchy[0];
      setExpandedBranches({ [firstBranch.branch]: true });
      if (firstBranch.semesters.length > 0) {
        const key = `${firstBranch.branch}::${firstBranch.semesters[0].semester}`;
        setExpandedSemesters({ [key]: true });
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
    hierarchy.length > 0 &&
    hierarchy.every((b) => expandedBranches[b.branch]);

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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12 gap-2.5 text-muted-foreground">
        <DefaultSpinner className="h-6 w-6 text-primary" />
        <span className="text-sm">Loading faculty...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Add/Edit Faculty Dialog */}
      <Dialog
        open={isFormOpen}
        onOpenChange={(isOpen) => {
          setIsFormOpen(isOpen);
          if (!isOpen) {
            form.reset();
            setEditingFaculty(null);
          }
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 flex-1">
            <Card className="border-border/70">
              <CardContent className="p-3">
                <p className="text-[11px] text-muted-foreground">Total Faculty</p>
                <p className="text-lg sm:text-xl font-bold">{stats.total}</p>
              </CardContent>
            </Card>
            <Card className="border-border/70">
              <CardContent className="p-3">
                <p className="text-[11px] text-muted-foreground">Branches</p>
                <p className="text-lg sm:text-xl font-bold">{stats.branches}</p>
              </CardContent>
            </Card>
            <Card className="border-border/70">
              <CardContent className="p-3">
                <p className="text-[11px] text-muted-foreground">HODs</p>
                <p className="text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400">
                  {stats.hods}
                </p>
              </CardContent>
            </Card>
            <Card className="border-border/70">
              <CardContent className="p-3">
                <p className="text-[11px] text-muted-foreground">Professors</p>
                <p className="text-lg sm:text-xl font-bold text-purple-600 dark:text-purple-400">
                  {stats.professors}
                </p>
              </CardContent>
            </Card>
          </div>

          <DialogTrigger asChild>
            <Button
              onClick={openCreateDialog}
              className="w-full sm:w-auto shrink-0 h-10"
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Faculty
            </Button>
          </DialogTrigger>
        </div>

        <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingFaculty ? "Edit Faculty Member" : "Add New Faculty Member"}
            </DialogTitle>
            <DialogDescription>
              {editingFaculty
                ? "Update the details of the faculty member."
                : "Enter the details for the new faculty member."}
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
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Dr. Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="jane.doe@example.com"
                          {...field}
                          disabled={!!editingFaculty}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pronouns"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pronouns (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., she/her, he/him" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number (Optional)</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="9876543210" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="facultyTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Title/Role (e.g., HOD, Professor, Associate Professor, Assistant Professor)
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="HOD / Professor of CSE" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignedBranches"
                render={() => (
                  <FormItem>
                    <FormLabel>Assigned Branches</FormLabel>
                    <ShadCnFormDescription>
                      {availableBranches.length === 0
                        ? "No branches defined by admin yet. Please add branches in Branch Management first."
                        : "Select branches."}
                    </ShadCnFormDescription>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 border rounded-md">
                      {availableBranches.map((branch) => (
                        <FormField
                          key={branch}
                          control={form.control}
                          name="assignedBranches"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-2.5 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(branch)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([
                                          ...(field.value || []),
                                          branch,
                                        ])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value) => value !== branch
                                          )
                                        );
                                  }}
                                  disabled={
                                    availableBranches.length === 0 &&
                                    !defaultBranches.includes(branch)
                                  }
                                />
                              </FormControl>
                              <FormLabel className="font-normal text-sm">
                                {branch}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignedSemesters"
                render={() => (
                  <FormItem>
                    <FormLabel>Assigned Semesters (Optional)</FormLabel>
                    <ShadCnFormDescription>
                      Select all semesters this faculty member is associated with.
                    </ShadCnFormDescription>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 border rounded-md">
                      {semesters.map((semester) => (
                        <FormField
                          key={semester}
                          control={form.control}
                          name="assignedSemesters"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-2.5 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(semester)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([
                                          ...(field.value || []),
                                          semester,
                                        ])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value) => value !== semester
                                          )
                                        );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal text-sm">
                                {semester}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {editingFaculty
                          ? "New Password (optional)"
                          : "Password"}
                      </FormLabel>
                      <FormControl>
                        <PasswordInput placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {editingFaculty
                          ? "Confirm New Password"
                          : "Confirm Password"}
                      </FormLabel>
                      <FormControl>
                        <PasswordInput placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                  {editingFaculty ? "Update Faculty" : "Create Faculty"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Main Faculty List Card */}
      <Card className="border-border/70">
        <CardHeader className="px-4 sm:px-6 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Users className="text-primary h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
                Faculty List
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Grouped Branch-wise &rarr; Semester-wise &rarr; Priority-wise (HOD to Professor).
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

          {/* Search & Branch Filter */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name, email, role, subject..."
                className="pl-9 pr-8 h-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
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
              <SelectTrigger className="w-full sm:w-52 h-9 text-sm">
                <Building2 className="h-3.5 w-3.5 mr-2 text-muted-foreground shrink-0" />
                <SelectValue placeholder="All Branches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                {filterBranchOptions.map((b) => (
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
            <div className="text-center py-10 text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">
                {searchTerm || branchFilter !== "all"
                  ? "No faculty members match your filters."
                  : 'No faculty members found. Click "Add New Faculty" to create one.'}
              </p>
            </div>
          ) : (
            hierarchy.map((branchGroup) => {
              const isSearching = searchTerm.trim().length > 0;
              const isBranchOpen =
                isSearching || !!expandedBranches[branchGroup.branch];

              return (
                <div
                  key={branchGroup.branch}
                  className="rounded-xl border border-border/80 bg-card/60 overflow-hidden"
                >
                  {/* Level 1: Branch Header */}
                  <button
                    type="button"
                    onClick={() => toggleBranch(branchGroup.branch)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 sm:py-3.5 bg-muted/40 hover:bg-muted/70 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isBranchOpen ? (
                        <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground shrink-0" />
                      )}
                      <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                      <span className="font-semibold text-sm sm:text-base truncate">
                        {branchGroup.branch}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <Badge variant="outline" className="text-[11px] sm:text-xs">
                        {branchGroup.semesters.length}{" "}
                        {branchGroup.semesters.length === 1 ? "Sem" : "Sems"}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px] sm:text-xs">
                        {branchGroup.uniqueCount}{" "}
                        {branchGroup.uniqueCount === 1 ? "Member" : "Members"}
                      </Badge>
                    </div>
                  </button>

                  {/* Level 2: Semesters Inside Branch */}
                  {isBranchOpen && (
                    <div className="p-3 sm:p-4 space-y-3 border-t border-border/60">
                      {branchGroup.semesters.map((semGroup) => {
                        const semKey = `${branchGroup.branch}::${semGroup.semester}`;
                        const isSemOpen =
                          isSearching || !!expandedSemesters[semKey];

                        return (
                          <div
                            key={semKey}
                            className="rounded-lg border border-border/60 bg-background/60 overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                toggleSemester(
                                  branchGroup.branch,
                                  semGroup.semester
                                )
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
                              <Badge
                                variant="secondary"
                                className="text-[11px] shrink-0"
                              >
                                {semGroup.faculty.length}
                              </Badge>
                            </button>

                            {/* Level 3: Priority-Sorted Faculty Cards */}
                            {isSemOpen && (
                              <div className="p-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 border-t border-border/50">
                                {semGroup.faculty.map((faculty) => {
                                  const roleMeta = getFacultyRoleMeta(
                                    faculty.faculty_title
                                  );
                                  const facultySubjects = getSubjectsForFaculty(
                                    faculty.id
                                  );

                                  return (
                                    <div
                                      key={`${semKey}::${faculty.id}`}
                                      className="flex flex-col rounded-lg border border-border/70 bg-card p-3.5 sm:p-4 hover:shadow-md hover:border-primary/40 transition-all gap-3"
                                    >
                                      {/* Name & Role Priority Badge */}
                                      <div className="space-y-1.5 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                          <h4 className="font-semibold text-sm sm:text-base leading-snug break-words">
                                            {faculty.full_name || "Unnamed Faculty"}
                                          </h4>
                                          {roleMeta.rank === 1 && (
                                            <Award className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <Badge
                                            variant="outline"
                                            className={`text-[11px] font-medium ${roleMeta.badgeClass}`}
                                          >
                                            {roleMeta.label}
                                          </Badge>
                                          {faculty.pronouns && (
                                            <span className="text-[11px] text-muted-foreground">
                                              ({faculty.pronouns})
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Contact */}
                                      <div className="space-y-1 text-xs text-muted-foreground">
                                        <div className="flex items-start gap-2 min-w-0">
                                          <Mail className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                          <span className="break-all">
                                            {faculty.email}
                                          </span>
                                        </div>
                                        {faculty.phone && (
                                          <div className="flex items-center gap-2">
                                            <Phone className="h-3.5 w-3.5 shrink-0" />
                                            <span>{faculty.phone}</span>
                                          </div>
                                        )}
                                      </div>

                                      {/* Subjects */}
                                      <div className="space-y-1.5">
                                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                                          <BookOpen className="h-3 w-3 shrink-0" />
                                          <span>Subjects</span>
                                        </div>
                                        {facultySubjects.length > 0 ? (
                                          <div className="flex flex-wrap gap-1">
                                            {facultySubjects.map((s) => (
                                              <Badge
                                                key={s.id}
                                                variant="outline"
                                                className="text-[10px] sm:text-[11px] bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-800"
                                              >
                                                {s.name} ({s.code})
                                              </Badge>
                                            ))}
                                          </div>
                                        ) : (
                                          <span className="text-[11px] text-muted-foreground italic">
                                            No subjects assigned
                                          </span>
                                        )}
                                      </div>

                                      {/* Actions */}
                                      <div className="mt-auto pt-2.5 border-t border-border/50 flex items-center gap-2">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="flex-1 h-8 text-xs"
                                          onClick={() => openEditDialog(faculty)}
                                        >
                                          <Edit3 className="h-3.5 w-3.5 mr-1.5" />
                                          Edit
                                        </Button>
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          className="flex-1 h-8 text-xs"
                                          onClick={() =>
                                            handleDeleteFaculty(faculty.email)
                                          }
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
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { UserProfile, Branch, Semester, defaultBranches, semesters } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription as ShadCnCardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle2,
  XCircle,
  PenLine,
  ShieldAlert,
  Search,
  VenetianMask,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Building2,
  GraduationCap,
  Users,
  X,
  Mail,
  Calendar,
} from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  getBranches,
  getUserProfiles,
  updateUserProfile,
} from "@/lib/supabase-utils";
import { supabase } from "@/lib/supabase";
import { DefaultSpinner } from "@/components/ui/loading-spinners";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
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
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, isValid } from "date-fns";
import { User } from "@/components/auth-provider";
import { PasswordInput } from "@/components/ui/password-input";
import { SemesterPromotionDialog } from "@/components/admin/SemesterPromotionDialog";

const passwordChangeSchema = z
  .object({
    newPassword: z.string().min(6, "Password must be at least 6 characters."),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords don't match",
    path: ["confirmNewPassword"],
  });
type PasswordChangeFormValues = z.infer<typeof passwordChangeSchema>;

interface ManageStudentsTabProps {
  actor: User;
}

const UNASSIGNED_BRANCH = "Unassigned Branch";
const UNSPECIFIED_SEM = "Unspecified Semester";

function getSemesterRank(sem: string): number {
  const idx = semesters.indexOf(sem as Semester);
  if (idx !== -1) return idx;
  const num = parseInt(sem, 10);
  if (!Number.isNaN(num)) return num;
  return 999;
}

function getStudentStatusRank(student: UserProfile): number {
  if (!student.is_approved && !student.rejection_reason) return 1; // Pending first
  if (!student.is_approved && student.rejection_reason) return 2; // Rejected
  return 3; // Approved
}

function safeFormatDate(dateStr?: string | null): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  return isValid(d) ? format(d, "PPp") : "N/A";
}

export default function ManageStudentsTab({ actor }: ManageStudentsTabProps) {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [availableBranches, setAvailableBranches] =
    useState<string[]>(defaultBranches);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(
    null
  );
  const [dialogAction, setDialogAction] = useState<
    "approve" | "reject" | "revoke" | "changePassword" | "edit" | null
  >(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [editSemester, setEditSemester] = useState<string>("1st Sem");
  const [editRemarks, setEditRemarks] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBranch, setFilterBranch] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [expandedBranches, setExpandedBranches] = useState<
    Record<string, boolean>
  >({});
  const [expandedSemesters, setExpandedSemesters] = useState<
    Record<string, boolean>
  >({});
  const { toast } = useToast();

  const passwordForm = useForm<PasswordChangeFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { newPassword: "", confirmNewPassword: "" },
  });

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const [allUsers, dbBranches] = await Promise.all([
        getUserProfiles(),
        getBranches().catch(() => defaultBranches),
      ]);

      if (dbBranches && dbBranches.length > 0) {
        setAvailableBranches(dbBranches);
      }

      const studentUsers = allUsers.filter(
        (u) => u.role === "student" || u.role === "pending"
      );

      if (actor.role === "admin") {
        setStudents(studentUsers);
      } else if (
        actor.role === "faculty" &&
        actor.assignedBranches &&
        actor.assignedSemesters
      ) {
        const filtered = studentUsers.filter((u) => {
          if (!u.branch || !u.semester) return false;
          const branchOk = actor.assignedBranches!.includes(u.branch);
          const semOk =
            actor.assignedSemesters!.length === 0 ||
            actor.assignedSemesters!.includes(u.semester as Semester);
          return branchOk && semOk;
        });
        setStudents(filtered);
      } else {
        setStudents([]);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleAction = async () => {
    if (!selectedStudent || !dialogAction) return;

    if (
      (dialogAction === "reject" || dialogAction === "revoke") &&
      !rejectionReason.trim()
    ) {
      toast({
        title: "Reason Required",
        description: "Please provide a reason for this action.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    try {
      let updatedProfileData: Partial<UserProfile> = {};
      let toastMessage = "";
      let notifType = "approval";
      let notifTitle = "";
      let notifMessage = "";

      switch (dialogAction) {
        case "approve":
          updatedProfileData = {
            is_approved: true,
            role: "student",
            rejection_reason: undefined,
            approved_by_uid: actor.uid,
            approved_by_display_name: actor.displayName || actor.email || "System",
            approval_date: new Date().toISOString(),
            rejected_by_uid: undefined,
            rejected_by_display_name: undefined,
            rejected_date: undefined,
          };
          toastMessage = `${
            selectedStudent.full_name || selectedStudent.student_id
          }'s registration approved.`;
          notifType = "approval";
          notifTitle = "Registration Approved!";
          notifMessage =
            "Your account has been approved. You now have full access to APSConnect.";
          break;
        case "reject":
          updatedProfileData = {
            is_approved: false,
            role: "pending",
            rejection_reason: rejectionReason.trim(),
            rejected_by_uid: actor.uid,
            rejected_by_display_name: actor.displayName || actor.email || "System",
            rejected_date: new Date().toISOString(),
            approved_by_uid: undefined,
            approved_by_display_name: undefined,
            approval_date: undefined,
          };
          toastMessage = `${
            selectedStudent.full_name || selectedStudent.student_id
          }'s registration rejected.`;
          notifType = "rejection";
          notifTitle = "Registration Rejected";
          notifMessage = `Your registration was rejected. Reason: ${rejectionReason.trim()}`;
          break;
        case "revoke":
          updatedProfileData = {
            is_approved: false,
            role: "pending",
            rejection_reason:
              rejectionReason.trim() ||
              `Access Revoked by ${actor.displayName || actor.role}`,
            rejected_by_uid: actor.uid,
            rejected_by_display_name: actor.displayName || actor.email || "System",
            rejected_date: new Date().toISOString(),
            approved_by_uid: undefined,
            approved_by_display_name: undefined,
            approval_date: undefined,
          };
          toastMessage = `Access revoked for ${
            selectedStudent.full_name || selectedStudent.student_id
          }.`;
          notifType = "rejection";
          notifTitle = "Account Access Revoked";
          notifMessage = `Your access was revoked. Reason: ${rejectionReason.trim()}`;
          break;
        case "edit": {
          if (actor?.role !== "admin") {
            toast({
              title: "Unauthorized",
              description: "Only administrators can change a student's semester.",
              variant: "destructive",
            });
            return;
          }
          if (!editRemarks.trim()) {
            toast({
              title: "Remarks Required",
              description: "Please enter remarks to notify the student about this semester change.",
              variant: "destructive",
            });
            return;
          }
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (!session?.access_token) {
            throw new Error("Authentication required");
          }
          const res = await fetch("/api/admin/promote-semester", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              mode: "single",
              studentId: selectedStudent.id,
              toSemester: editSemester,
              remarks: editRemarks.trim(),
            }),
          });
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(payload?.error || "Failed to update student semester.");
          }
          toast({
            title: "Semester Updated",
            description: `${selectedStudent.full_name || selectedStudent.student_id} moved to ${editSemester}. Student will see your remarks until cleared.`,
            duration: 4500,
          });
          setDialogAction(null);
          setSelectedStudent(null);
          setEditRemarks("");
          await fetchStudents();
          return;
        }
      }

      await updateUserProfile(selectedStudent.id, updatedProfileData);

      // Notify student (best-effort)
      if (notifTitle) {
        try {
          await supabase.from("notifications").insert({
            id: `student-${dialogAction}-${selectedStudent.id}-${Date.now()}`,
            user_id: selectedStudent.id,
            type: notifType,
            title: notifTitle,
            message: notifMessage,
            href: "/student",
            created_at: new Date().toISOString(),
            read: false,
          });
        } catch (notifErr) {
          console.warn("Could not send approval/rejection notification:", notifErr);
        }
      }

      toast({
        title: "Action Successful",
        description: toastMessage,
        duration: 3000,
      });
      await fetchStudents();
    } catch (error) {
      console.error("Error updating student:", error);
      toast({
        title: "Error",
        description: "Failed to update student. Please try again.",
        variant: "destructive",
      });
    }

    setDialogAction(null);
    setSelectedStudent(null);
    setRejectionReason("");
  };

  const handleChangePassword = async (values: PasswordChangeFormValues) => {
    if (!selectedStudent) return;

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          userId: selectedStudent.id,
          newPassword: values.newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to change password");
      }

      toast({
        title: "Password Changed",
        description: `Password for ${
          selectedStudent.full_name || selectedStudent.student_id
        } has been updated.`,
        duration: 3000,
      });
      await fetchStudents();
    } catch (error) {
      console.error("Password change error:", error);
      toast({
        title: "Error",
        description: "Failed to change password. Please try again.",
        variant: "destructive",
      });
    }

    setDialogAction(null);
    setSelectedStudent(null);
    passwordForm.reset();
  };

  const filteredStudents = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();
    return students.filter((student) => {
      if (filterBranch !== "all") {
        if (filterBranch === UNASSIGNED_BRANCH) {
          if (student.branch) return false;
        } else if (student.branch !== filterBranch) {
          return false;
        }
      }
      if (filterSemester !== "all") {
        if (filterSemester === UNSPECIFIED_SEM) {
          if (student.semester) return false;
        } else if (student.semester !== filterSemester) {
          return false;
        }
      }
      if (filterStatus !== "all") {
        const approved = student.is_approved && student.role === "student";
        const pending =
          !student.is_approved &&
          student.role === "pending" &&
          !student.rejection_reason;
        const rejected =
          !student.is_approved &&
          student.role === "pending" &&
          !!student.rejection_reason;
        if (filterStatus === "approved" && !approved) return false;
        if (filterStatus === "pending" && !pending) return false;
        if (filterStatus === "rejected" && !rejected) return false;
      }

      if (!searchLower) return true;
      return (
        student.full_name?.toLowerCase().includes(searchLower) ||
        student.email?.toLowerCase().includes(searchLower) ||
        student.student_id?.toLowerCase().includes(searchLower) ||
        student.usn?.toLowerCase().includes(searchLower) ||
        student.branch?.toLowerCase().includes(searchLower) ||
        student.semester?.toLowerCase().includes(searchLower) ||
        student.rejection_reason?.toLowerCase().includes(searchLower)
      );
    });
  }, [students, filterBranch, filterSemester, filterStatus, searchTerm]);

  // Hierarchical Branch -> Semester -> Students tree
  const hierarchy = useMemo(() => {
    const branchMap = new Map<string, Map<string, UserProfile[]>>();

    for (const student of filteredStudents) {
      const branch = student.branch || UNASSIGNED_BRANCH;
      const sem = student.semester || UNSPECIFIED_SEM;

      if (!branchMap.has(branch)) branchMap.set(branch, new Map());
      const semMap = branchMap.get(branch)!;
      if (!semMap.has(sem)) semMap.set(sem, []);
      semMap.get(sem)!.push(student);
    }

    return Array.from(branchMap.entries())
      .sort(([a], [b]) => {
        if (a === UNASSIGNED_BRANCH) return 1;
        if (b === UNASSIGNED_BRANCH) return -1;
        return a.localeCompare(b);
      })
      .map(([branch, semMap]) => {
        const semList = Array.from(semMap.entries())
          .sort(([a], [b]) => getSemesterRank(a) - getSemesterRank(b))
          .map(([semester, list]) => {
            const sorted = [...list].sort((a, b) => {
              const ra = getStudentStatusRank(a);
              const rb = getStudentStatusRank(b);
              if (ra !== rb) return ra - rb;
              return (a.full_name || "").localeCompare(b.full_name || "");
            });
            return { semester, students: sorted };
          });
        const totalStudents = semList.reduce(
          (sum, s) => sum + s.students.length,
          0
        );
        return { branch, semesters: semList, totalStudents };
      });
  }, [filteredStudents]);

  // Summary counts
  const stats = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    for (const s of filteredStudents) {
      if (s.is_approved && s.role === "student") approved++;
      else if (s.rejection_reason) rejected++;
      else pending++;
    }
    return {
      total: filteredStudents.length,
      approved,
      pending,
      rejected,
    };
  }, [filteredStudents]);

  // Auto-open first branch and semester initially
  useEffect(() => {
    if (hierarchy.length > 0 && Object.keys(expandedBranches).length === 0) {
      const first = hierarchy[0];
      setExpandedBranches({ [first.branch]: true });
      if (first.semesters.length > 0) {
        setExpandedSemesters({
          [`${first.branch}::${first.semesters[0].semester}`]: true,
        });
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

  const uniqueBranches =
    actor.role === "faculty" &&
    actor.assignedBranches &&
    actor.assignedBranches.length > 0
      ? actor.assignedBranches
      : availableBranches;

  const uniqueSemesters =
    actor.role === "faculty" &&
    actor.assignedSemesters &&
    actor.assignedSemesters.length > 0
      ? actor.assignedSemesters
      : semesters;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12 gap-2.5 text-muted-foreground">
        <DefaultSpinner className="h-6 w-6 text-primary" />
        <span className="text-sm">Loading students...</span>
      </div>
    );
  }

  const isSearching = searchTerm.trim().length > 0;

  return (
    <TooltipProvider>
      <div className="space-y-5">
        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <Card className="border-border/70">
            <CardContent className="p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Total Matching
              </p>
              <p className="text-lg sm:text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="border-border/70">
            <CardContent className="p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Approved
              </p>
              <p className="text-lg sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {stats.approved}
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/70">
            <CardContent className="p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Pending
              </p>
              <p className="text-lg sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
                {stats.pending}
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/70">
            <CardContent className="p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Rejected
              </p>
              <p className="text-lg sm:text-2xl font-bold text-rose-600 dark:text-rose-400">
                {stats.rejected}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Card */}
        <Card className="border-border/70">
          <CardHeader className="px-4 sm:px-6 py-4">
            <CardTitle className="text-base sm:text-lg">
              Filter Students
            </CardTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search name, USN, email..."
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

              <Select value={filterBranch} onValueChange={setFilterBranch}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Filter by Branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {uniqueBranches.map((b: Branch) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                  {actor.role === "admin" && (
                    <SelectItem value={UNASSIGNED_BRANCH}>
                      {UNASSIGNED_BRANCH}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>

              <Select value={filterSemester} onValueChange={setFilterSemester}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Filter by Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {uniqueSemesters.map((s: Semester) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending Approval</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
        </Card>

        {/* Hierarchical Student List */}
        <Card className="border-border/70">
          <CardHeader className="px-4 sm:px-6 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                  <Users className="text-primary h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
                  Student List
                </CardTitle>
                <ShadCnCardDescription className="text-xs sm:text-sm mt-0.5">
                  Total students matching: {filteredStudents.length} — grouped
                  Branch-wise &rarr; Semester-wise &rarr; Students.
                </ShadCnCardDescription>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {actor?.role === "admin" && (
                  <SemesterPromotionDialog
                    students={students}
                    branches={availableBranches}
                    onPromoted={fetchStudents}
                  />
                )}
                {hierarchy.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleExpandAll}
                    className="w-full sm:w-auto gap-1.5 h-9 text-xs shrink-0"
                  >
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                    {allExpanded ? "Collapse All" : "Expand All"}
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="px-3 sm:px-6 space-y-4">
            {hierarchy.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">
                <Users className="h-10 w-10 mx-auto mb-3 opacity-50" />
                No students match the current filters.
              </div>
            ) : (
              hierarchy.map((branchGroup) => {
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
                          {branchGroup.totalStudents}{" "}
                          {branchGroup.totalStudents === 1
                            ? "Student"
                            : "Students"}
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
                                  {semGroup.students.length}
                                </Badge>
                              </button>

                              {/* Level 3: Student Cards */}
                              {isSemOpen && (
                                <div className="p-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 border-t border-border/50">
                                  {semGroup.students.map((student) => (
                                    <div
                                      key={student.id}
                                      className="flex flex-col rounded-lg border border-border/70 bg-card p-3.5 sm:p-4 hover:shadow-md hover:border-primary/40 transition-all gap-2.5"
                                    >
                                      {/* Name & Status */}
                                      <div className="flex items-start justify-between gap-2 min-w-0">
                                        <div className="min-w-0">
                                          <h4 className="font-semibold text-sm sm:text-base leading-snug break-words">
                                            {student.full_name || "N/A"}
                                          </h4>
                                          <p className="text-xs font-mono text-muted-foreground mt-0.5">
                                            {student.student_id ||
                                              student.usn ||
                                              "No USN"}
                                          </p>
                                        </div>
                                        {student.is_approved ? (
                                          <Badge
                                            variant="default"
                                            className="bg-emerald-600 text-white hover:bg-emerald-600/90 text-[11px] shrink-0"
                                          >
                                            Approved
                                          </Badge>
                                        ) : student.rejection_reason ? (
                                          <Badge
                                            variant="destructive"
                                            className="text-[11px] shrink-0"
                                          >
                                            Rejected
                                          </Badge>
                                        ) : (
                                          <Badge
                                            variant="secondary"
                                            className="bg-amber-500 text-white hover:bg-amber-600 text-[11px] shrink-0"
                                          >
                                            Pending
                                          </Badge>
                                        )}
                                      </div>

                                      {/* Contact & Date */}
                                      <div className="space-y-1 text-xs text-muted-foreground">
                                        <div className="flex items-start gap-2 min-w-0">
                                          <Mail className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                          <span className="break-all">
                                            {student.email}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                                          <span>
                                            {safeFormatDate(student.created_at)}
                                          </span>
                                        </div>
                                      </div>

                                      {student.rejection_reason && (
                                        <p className="text-[11px] text-destructive bg-destructive/10 rounded px-2 py-1 break-words">
                                          Reason: {student.rejection_reason}
                                        </p>
                                      )}

                                      {/* Actions */}
                                      <div className="mt-auto pt-2.5 border-t border-border/50 flex flex-wrap items-center justify-end gap-1">
                                        {!student.is_approved &&
                                          !student.rejection_reason && (
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="h-8 w-8 text-emerald-600 hover:text-emerald-700"
                                                  onClick={() => {
                                                    setSelectedStudent(student);
                                                    setDialogAction("approve");
                                                  }}
                                                >
                                                  <CheckCircle2 className="h-4 w-4" />
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Approve Student</p>
                                              </TooltipContent>
                                            </Tooltip>
                                          )}

                                        {!student.is_approved &&
                                          !student.rejection_reason && (
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="h-8 w-8 text-red-600 hover:text-red-700"
                                                  onClick={() => {
                                                    setSelectedStudent(student);
                                                    setDialogAction("reject");
                                                    setRejectionReason("");
                                                  }}
                                                >
                                                  <XCircle className="h-4 w-4" />
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Reject Student</p>
                                              </TooltipContent>
                                            </Tooltip>
                                          )}

                                        {actor?.role === "admin" && (
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-8 w-8 text-blue-600 hover:text-blue-700"
                                              onClick={() => {
                                                setSelectedStudent(student);
                                                setEditSemester(student.semester || "1st Sem");
                                                setEditRemarks("");
                                                setDialogAction("edit");
                                              }}
                                            >
                                              <PenLine className="h-4 w-4" />
                                            </Button>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>Update Semester</p>
                                          </TooltipContent>
                                        </Tooltip>
                                        )}

                                        {student.is_approved && (
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-orange-600 hover:text-orange-700"
                                                onClick={() => {
                                                  setSelectedStudent(student);
                                                  setDialogAction("revoke");
                                                  setRejectionReason("");
                                                }}
                                              >
                                                <ShieldAlert className="h-4 w-4" />
                                              </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                              <p>Revoke Approval / Reject</p>
                                            </TooltipContent>
                                          </Tooltip>
                                        )}

                                        {student.rejection_reason && (
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-emerald-600 hover:text-emerald-700"
                                                onClick={() => {
                                                  setSelectedStudent(student);
                                                  setDialogAction("approve");
                                                }}
                                              >
                                                <CheckCircle2 className="h-4 w-4" />
                                              </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                              <p>Re-Approve (Clear Rejection)</p>
                                            </TooltipContent>
                                          </Tooltip>
                                        )}

                                        {actor?.role === "admin" && (
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-8 w-8 text-purple-600 hover:text-purple-700"
                                              onClick={() => {
                                                setSelectedStudent(student);
                                                setDialogAction("changePassword");
                                                passwordForm.reset();
                                              }}
                                            >
                                              <VenetianMask className="h-4 w-4" />
                                            </Button>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>Change Password</p>
                                          </TooltipContent>
                                        </Tooltip>
                                        )}
                                      </div>
                                    </div>
                                  ))}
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

        {/* Approve / Reject / Revoke Dialog */}
        <AlertDialog
          open={
            !!selectedStudent &&
            (dialogAction === "approve" ||
              dialogAction === "reject" ||
              dialogAction === "revoke" ||
              dialogAction === "edit")
          }
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setDialogAction(null);
              setSelectedStudent(null);
              setRejectionReason("");
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {dialogAction
                  ? `Confirm Action: ${dialogAction
                      .charAt(0)
                      .toUpperCase()}${dialogAction.substring(1)} Student`
                  : "Confirm Action"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {dialogAction === "approve" &&
                  `Are you sure you want to approve ${
                    selectedStudent?.full_name || selectedStudent?.student_id
                  }?`}
                {dialogAction === "reject" &&
                  `Please provide a reason for rejecting ${
                    selectedStudent?.full_name || selectedStudent?.student_id
                  }.`}
                {dialogAction === "revoke" &&
                  `Are you sure you want to revoke access for ${
                    selectedStudent?.full_name || selectedStudent?.student_id
                  }? You must provide a reason.`}
                {dialogAction === "edit" &&
                  `Update semester for ${
                    selectedStudent?.full_name || selectedStudent?.student_id
                  }. The student will see your remarks on their dashboard until they clear the notice.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {dialogAction === "edit" && (
              <div className="space-y-3 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="editSemester" className="text-sm font-medium">
                    New Semester
                  </Label>
                  <Select value={editSemester} onValueChange={setEditSemester}>
                    <SelectTrigger id="editSemester">
                      <SelectValue placeholder="Select semester" />
                    </SelectTrigger>
                    <SelectContent>
                      {semesters.map((sem) => (
                        <SelectItem key={sem} value={sem}>
                          {sem}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="editRemarks" className="text-sm font-medium">
                    Remarks for Student (Required)
                  </Label>
                  <Textarea
                    id="editRemarks"
                    value={editRemarks}
                    onChange={(e) => setEditRemarks(e.target.value)}
                    placeholder="e.g., Semester updated for the new academic term. Please check your updated timetable."
                    rows={3}
                    maxLength={600}
                  />
                </div>
              </div>
            )}
            {(dialogAction === "reject" || dialogAction === "revoke") && (
              <div className="py-2">
                <Label htmlFor="rejectionReason" className="text-sm font-medium">
                  Reason (Required)
                </Label>
                <Textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder={
                    dialogAction === "reject"
                      ? "Enter reason for rejection..."
                      : "Enter reason for revoking..."
                  }
                  className="mt-1"
                  rows={3}
                />
              </div>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setDialogAction(null);
                  setSelectedStudent(null);
                  setRejectionReason("");
                }}
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleAction}
                className={
                  dialogAction === "reject" || dialogAction === "revoke"
                    ? "bg-destructive hover:bg-destructive/90"
                    : ""
                }
                disabled={
                  (dialogAction === "reject" || dialogAction === "revoke") &&
                  !rejectionReason.trim()
                }
              >
                Confirm{" "}
                {dialogAction
                  ? `${dialogAction
                      .charAt(0)
                      .toUpperCase()}${dialogAction.substring(1)}`
                  : ""}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Change Password Dialog */}
        <AlertDialog
          open={!!selectedStudent && dialogAction === "changePassword"}
          onOpenChange={(isOpen) => {
            if (!isOpen && dialogAction === "changePassword") {
              setDialogAction(null);
              setSelectedStudent(null);
              passwordForm.reset();
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Change Password for{" "}
                {selectedStudent?.full_name || selectedStudent?.student_id}
              </AlertDialogTitle>
              <AlertDialogDescription>
                Enter and confirm the new password for the student.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Form {...passwordForm}>
              <form
                onSubmit={passwordForm.handleSubmit(handleChangePassword)}
                className="space-y-4 py-2"
              >
                <FormField
                  control={passwordForm.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <PasswordInput placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="confirmNewPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm New Password</FormLabel>
                      <FormControl>
                        <PasswordInput placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <AlertDialogFooter>
                  <AlertDialogCancel
                    onClick={() => {
                      setDialogAction(null);
                      setSelectedStudent(null);
                      passwordForm.reset();
                    }}
                  >
                    Cancel
                  </AlertDialogCancel>
                  <Button
                    type="submit"
                    disabled={passwordForm.formState.isSubmitting}
                  >
                    {passwordForm.formState.isSubmitting && (
                      <DefaultSpinner className="mr-2 h-4 w-4" />
                    )}
                    Change Password
                  </Button>
                </AlertDialogFooter>
              </form>
            </Form>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}

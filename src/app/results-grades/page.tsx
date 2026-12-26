"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { SimpleRotatingSpinner } from "@/components/ui/loading-spinners";
import { semesters } from "@/types";
import {
  GraduationCap,
  Plus,
  Trash2,
  ArrowLeft,
  AlertTriangle,
  Award,
  BookOpen,
  Search,
} from "lucide-react";

interface ResultRow {
  id: string;
  student_id: string;
  usn: string | null;
  student_name: string | null;
  branch: string | null;
  semester: string;
  subject_code: string;
  subject_name: string;
  credits: number;
  cie_marks: number;
  see_marks: number;
  total_marks: number;
  grade: string;
  grade_point: number;
  status: string;
  exam_session: string | null;
}

interface StudentOption {
  id: string;
  full_name: string;
  usn: string | null;
  branch: string | null;
  semester: string | null;
}

function computeGrade(cie: number, see: number) {
  const total = Math.max(0, Math.min(100, cie + see));
  const pass = total >= 40 && cie >= 20;
  if (!pass) return { total, grade: "F", gradePoint: 0, status: "fail" };
  if (total >= 90) return { total, grade: "O", gradePoint: 10, status: "pass" };
  if (total >= 80) return { total, grade: "A+", gradePoint: 9, status: "pass" };
  if (total >= 70) return { total, grade: "A", gradePoint: 8, status: "pass" };
  if (total >= 60) return { total, grade: "B+", gradePoint: 7, status: "pass" };
  if (total >= 55) return { total, grade: "B", gradePoint: 6, status: "pass" };
  if (total >= 50) return { total, grade: "C", gradePoint: 5, status: "pass" };
  return { total, grade: "P", gradePoint: 4, status: "pass" };
}

function calcGpa(rows: ResultRow[]): string {
  const totalCredits = rows.reduce((s, r) => s + Number(r.credits || 0), 0);
  if (totalCredits <= 0) return "0.00";
  const weighted = rows.reduce((s, r) => s + Number(r.credits || 0) * Number(r.grade_point || 0), 0);
  return (weighted / totalCredits).toFixed(2);
}

export default function ResultsGradesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const isStaff = user?.role === "admin" || user?.role === "faculty";

  const [results, setResults] = useState<ResultRow[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [semFilter, setSemFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [studentId, setStudentId] = useState("");
  const [semester, setSemester] = useState<string>(semesters[0]);
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [credits, setCredits] = useState("3");
  const [cieMarks, setCieMarks] = useState("40");
  const [seeMarks, setSeeMarks] = useState("40");
  const [examSession, setExamSession] = useState("Jan/Feb 2026");

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const query = supabase
        .from("student_results")
        .select("*")
        .order("semester", { ascending: true })
        .order("subject_code", { ascending: true });

      const { data, error } = isStaff
        ? await query
        : await query.eq("student_id", user.uid);

      if (error) throw error;
      setResults((data || []) as ResultRow[]);

      if (isStaff) {
        const { data: studentRows } = await supabase
          .from("user_profiles")
          .select("id, full_name, usn, branch, semester")
          .eq("role", "student")
          .order("full_name", { ascending: true });
        setStudents((studentRows || []) as StudentOption[]);
      }
    } catch (err) {
      console.error("Error loading results:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [user, isStaff]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      setLoading(false);
      return;
    }
    void loadData();
  }, [authLoading, user, router, loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      if (semFilter !== "all" && r.semester !== semFilter) return false;
      if (!q) return true;
      return (
        r.subject_code.toLowerCase().includes(q) ||
        r.subject_name.toLowerCase().includes(q) ||
        (r.student_name || "").toLowerCase().includes(q) ||
        (r.usn || "").toLowerCase().includes(q)
      );
    });
  }, [results, semFilter, search]);

  const availableSemesters = useMemo(() => {
    const s = new Set<string>();
    results.forEach((r) => s.add(r.semester));
    return Array.from(s);
  }, [results]);

  const stats = useMemo(() => {
    const totalCredits = filtered.reduce((s, r) => s + Number(r.credits || 0), 0);
    const backlogs = filtered.filter((r) => r.status === "fail").length;
    return {
      cgpa: calcGpa(results),
      sgpa: calcGpa(filtered),
      totalCredits,
      backlogs,
    };
  }, [results, filtered]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !subjectCode.trim() || !subjectName.trim()) {
      toast({ title: "Missing Fields", description: "Please select a student and enter subject details.", variant: "destructive" });
      return;
    }
    const cie = Number(cieMarks);
    const see = Number(seeMarks);
    const cr = Number(credits);
    if (!Number.isFinite(cie) || cie < 0 || cie > 50 || !Number.isFinite(see) || see < 0 || see > 50) {
      toast({ title: "Invalid Marks", description: "CIE and SEE marks must be between 0 and 50.", variant: "destructive" });
      return;
    }
    if (!Number.isFinite(cr) || cr <= 0 || cr > 10) {
      toast({ title: "Invalid Credits", description: "Credits must be between 0.5 and 10.", variant: "destructive" });
      return;
    }
    const computed = computeGrade(cie, see);
    const selectedStudent = students.find((s) => s.id === studentId);

    setSaving(true);
    try {
      const { error } = await supabase.from("student_results").insert({
        student_id: studentId,
        usn: selectedStudent?.usn || null,
        student_name: selectedStudent?.full_name || null,
        branch: selectedStudent?.branch || null,
        semester,
        subject_code: subjectCode.trim().toUpperCase(),
        subject_name: subjectName.trim(),
        credits: cr > 0 ? cr : 3,
        cie_marks: cie,
        see_marks: see,
        total_marks: computed.total,
        grade: computed.grade,
        grade_point: computed.gradePoint,
        status: computed.status,
        exam_session: examSession.trim() || null,
        updated_by: user?.displayName || user?.email || "Staff",
      });
      if (error) throw error;

      // Best-effort audit log
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        await fetch("/api/admin/audit-logs", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            action: "result_saved",
            targetType: "student_results",
            targetId: studentId,
            summary: `Recorded ${subjectCode.trim().toUpperCase()} (${computed.grade}, ${computed.total}/100) for ${selectedStudent?.full_name || selectedStudent?.usn || studentId}`,
            metadata: { semester, cie, see, grade: computed.grade, status: computed.status },
          }),
        });
      } catch {}

      toast({ title: "Result Saved", description: `${subjectCode.toUpperCase()} recorded (${computed.grade}).` });
      setSubjectCode("");
      setSubjectName("");
      setDialogOpen(false);
      await loadData();
    } catch (err: any) {
      toast({ title: "Save Failed", description: err?.message || "Could not save result.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (typeof window !== "undefined" && !window.confirm("Delete this result entry permanently?")) {
      return;
    }
    try {
      const { error } = await supabase.from("student_results").delete().eq("id", id);
      if (error) throw error;
      setResults((prev) => prev.filter((r) => r.id !== id));
      toast({ title: "Deleted", description: "Result entry removed." });
    } catch {
      toast({ title: "Error", description: "Could not delete entry.", variant: "destructive" });
    }
  };

  if (loading || authLoading) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-10 flex justify-center items-center min-h-[70vh]">
        <SimpleRotatingSpinner className="h-10 w-10 text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Results &amp; Grades</h1>
            <p className="text-sm text-muted-foreground">
              {isStaff
                ? "Manage student CIE/SEE marks, automatic SGPA/CGPA calculations, and backlogs."
                : "View your semester-wise grades, SGPA, CGPA, and backlog status."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isStaff && (
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1.5" />
              Add Result
            </Button>
          )}
          <Button variant="outline" size="icon" asChild aria-label="Back">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="rounded-2xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{isStaff ? "Avg CGPA" : "Overall CGPA"}</p>
              <p className="text-2xl font-bold mt-0.5">{stats.cgpa}</p>
            </div>
            <Award className="h-6 w-6 text-primary shrink-0" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{semFilter === "all" ? "Filtered GPA" : `${semFilter} SGPA`}</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{stats.sgpa}</p>
            </div>
            <GraduationCap className="h-6 w-6 text-emerald-500 shrink-0" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Credits</p>
              <p className="text-2xl font-bold mt-0.5">{stats.totalCredits}</p>
            </div>
            <BookOpen className="h-6 w-6 text-blue-500 shrink-0" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Active Backlogs</p>
              <p className={`text-2xl font-bold mt-0.5 ${stats.backlogs > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                {stats.backlogs}
              </p>
            </div>
            <AlertTriangle className={`h-6 w-6 shrink-0 ${stats.backlogs > 0 ? "text-red-500" : "text-muted-foreground"}`} />
          </CardContent>
        </Card>
      </div>

      {/* Filters + Results List */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader className="pb-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Grade Sheet</CardTitle>
              <CardDescription>{filtered.length} subject record(s)</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search subject, code, USN..."
                  className="pl-9"
                />
              </div>
              <Select value={semFilter} onValueChange={setSemFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {availableSemesters.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {isStaff
                ? "No results uploaded yet. Click “Add Result” to record student marks."
                : "No results published yet for your account."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-border/70 p-4 flex flex-col gap-2.5 bg-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="font-mono text-[11px]">{r.subject_code}</Badge>
                        <Badge variant="outline" className="text-[11px]">{r.semester}</Badge>
                        <Badge
                          variant={r.status === "pass" ? "outline" : "destructive"}
                          className={
                            r.status === "pass"
                              ? "text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                              : "text-[11px]"
                          }
                        >
                          {r.grade} ({r.status.toUpperCase()})
                        </Badge>
                      </div>
                      <p className="font-semibold text-sm sm:text-base mt-1.5 truncate">{r.subject_name}</p>
                      {isStaff && (
                        <p className="text-xs text-muted-foreground">
                          {r.student_name || "Student"} {r.usn ? `(${r.usn})` : ""}
                        </p>
                      )}
                    </div>
                    {isStaff && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => void handleDelete(r.id)}
                        aria-label="Delete result"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-border/50 text-center">
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">CIE</p>
                      <p className="text-sm font-semibold">{r.cie_marks}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">SEE</p>
                      <p className="text-sm font-semibold">{r.see_marks}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">Total</p>
                      <p className="text-sm font-bold">{r.total_marks}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">Credits</p>
                      <p className="text-sm font-semibold">{r.credits}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Result Dialog (Faculty/Admin) */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Student Result</DialogTitle>
            <DialogDescription>
              Grade, grade point, and pass/fail status are calculated automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select value={studentId} onValueChange={setStudentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.full_name} {s.usn ? `(${s.usn})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Semester</Label>
                <Select value={semester} onValueChange={setSemester}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {semesters.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Exam Session</Label>
                <Input value={examSession} onChange={(e) => setExamSession(e.target.value)} placeholder="Jan/Feb 2026" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Subject Code</Label>
                <Input value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} placeholder="BCS401" required />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Subject Name</Label>
                <Input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Analysis & Design of Algorithms" required />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Credits</Label>
                <Input type="number" min="1" max="10" step="0.5" value={credits} onChange={(e) => setCredits(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>CIE (0-50)</Label>
                <Input type="number" min="0" max="50" value={cieMarks} onChange={(e) => setCieMarks(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>SEE (0-50)</Label>
                <Input type="number" min="0" max="50" value={seeMarks} onChange={(e) => setSeeMarks(e.target.value)} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Result"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

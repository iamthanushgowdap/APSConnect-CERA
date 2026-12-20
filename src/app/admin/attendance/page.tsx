"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  getAttendance,
  getUserProfiles,
  getBranches,
} from "@/lib/supabase-utils";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import type { Semester, UserProfile } from "@/types";
import { defaultBranches, semesters } from "@/types";
import ParticleBackground from "@/components/ui/particle-background";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ShieldCheck,
  UserCheck,
  Filter,
  ArrowLeft,
  Search as SearchIcon,
  X,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  ChevronsUpDown,
  User as UserIcon,
} from "lucide-react";
import { DefaultSpinner } from "@/components/ui/loading-spinners";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  addDays,
  format,
  isValid,
  isWithinInterval,
  startOfDay,
} from "date-fns";
import type { DateRange } from "react-day-picker";

interface NormalizedAttendanceRecord {
  id: string;
  studentUid: string;
  studentName: string;
  studentUsn: string;
  branch: string;
  semester: string;
  date: string;
  subject: string;
  period: string | number;
  status: "present" | "absent" | string;
  markedByUid: string;
}

function normalizeRecord(rec: any): NormalizedAttendanceRecord {
  return {
    id: String(rec.id || `${rec.student_uid || rec.studentUid}-${rec.date}-${rec.period}-${rec.subject}`),
    studentUid: String(rec.student_uid || rec.studentUid || ""),
    studentName: String(rec.student_name || rec.studentName || ""),
    studentUsn: String(rec.student_usn || rec.studentUsn || ""),
    branch: String(rec.branch || "Unassigned"),
    semester: String(rec.semester || "Unspecified"),
    date: String(rec.date || ""),
    subject: String(rec.subject || "-"),
    period: rec.period ?? "-",
    status: String(rec.status || "absent").toLowerCase(),
    markedByUid: String(rec.marked_by || rec.markedByUid || ""),
  };
}

function safeDate(val?: string | null): Date | null {
  if (!val) return null;
  const d = new Date(val);
  return isValid(d) ? d : null;
}

function getSemesterRank(sem: string): number {
  const idx = semesters.indexOf(sem as Semester);
  if (idx !== -1) return idx;
  const num = parseInt(sem, 10);
  if (!Number.isNaN(num)) return num;
  return 999;
}

function getPercentBadgeClass(pct: number): string {
  if (pct >= 75) {
    return "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700";
  }
  if (pct >= 60) {
    return "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700";
  }
  return "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-700";
}

export default function AdminAttendanceAnalyticsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [pageLoading, setPageLoading] = useState(true);

  const [allRecords, setAllRecords] = useState<NormalizedAttendanceRecord[]>([]);
  const [allStudents, setAllStudents] = useState<UserProfile[]>([]);
  const [allFaculty, setAllFaculty] = useState<UserProfile[]>([]);
  const [availableBranches, setAvailableBranches] =
    useState<string[]>(defaultBranches);

  // Filters
  const [selectedBranch, setSelectedBranch] = useState<string>("all");
  const [selectedSemester, setSelectedSemester] = useState<string>("all");
  const [selectedStudent, setSelectedStudent] = useState<string>("all");
  const [studentSearch, setStudentSearch] = useState<string>("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Collapsible semester sections
  const [expandedSemesters, setExpandedSemesters] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    setDateRange({ from: addDays(new Date(), -7), to: new Date() });
  }, []);

  const fetchRecords = useCallback(async () => {
    try {
      const [records, students, faculty, branches] = await Promise.all([
        getAttendance(),
        getUserProfiles({ role: "student" }),
        getUserProfiles({ role: "faculty" }),
        getBranches().catch(() => defaultBranches),
      ]);

      setAllRecords((records || []).map(normalizeRecord));
      setAllStudents(students || []);
      setAllFaculty(faculty || []);
      if (branches && branches.length > 0) {
        setAvailableBranches(branches);
      }
    } catch (error) {
      console.error("Error fetching attendance data:", error);
      setAllRecords([]);
      setAllStudents([]);
      setAllFaculty([]);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        router.push(user ? "/dashboard" : "/login");
      } else {
        fetchRecords().finally(() => setPageLoading(false));
      }
    }
  }, [user, authLoading, router, fetchRecords]);

  // Fast lookup maps
  const studentMap = useMemo(() => {
    const map = new Map<string, UserProfile>();
    for (const s of allStudents) map.set(s.id, s);
    return map;
  }, [allStudents]);

  const userNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of allFaculty) {
      map.set(f.id, f.full_name || f.email || f.id);
    }
    for (const s of allStudents) {
      if (!map.has(s.id)) map.set(s.id, s.full_name || s.email || s.id);
    }
    return map;
  }, [allFaculty, allStudents]);

  const isStudentSearchMode =
    selectedStudent !== "all" || studentSearch.trim().length > 0;

  const filteredRecords = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();

    return allRecords.filter((rec) => {
      if (selectedBranch !== "all" && rec.branch !== selectedBranch) {
        return false;
      }
      if (selectedSemester !== "all" && rec.semester !== selectedSemester) {
        return false;
      }
      if (selectedStudent !== "all" && rec.studentUid !== selectedStudent) {
        return false;
      }
      if (q) {
        const student = studentMap.get(rec.studentUid);
        const name = (student?.full_name || rec.studentName || "").toLowerCase();
        const usn = (student?.student_id || student?.usn || rec.studentUsn || "").toLowerCase();
        if (!name.includes(q) && !usn.includes(q)) {
          return false;
        }
      }
      if (dateRange?.from && dateRange?.to) {
        const recDate = safeDate(rec.date);
        if (!recDate) return false;
        if (
          !isWithinInterval(startOfDay(recDate), {
            start: startOfDay(dateRange.from),
            end: startOfDay(dateRange.to),
          })
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    allRecords,
    selectedBranch,
    selectedSemester,
    selectedStudent,
    studentSearch,
    dateRange,
    studentMap,
  ]);

  // Overall stats
  const overallStats = useMemo(() => {
    const total = filteredRecords.length;
    const present = filteredRecords.filter((r) => r.status === "present").length;
    const absent = total - present;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, pct };
  }, [filteredRecords]);

  // Chart data (sorted by ISO date key so sorting is always exact)
  const chartData = useMemo(() => {
    const dailyMap = new Map<
      string,
      { iso: string; label: string; present: number; absent: number }
    >();

    for (const record of filteredRecords) {
      const d = safeDate(record.date);
      if (!d) continue;
      const iso = format(d, "yyyy-MM-dd");
      if (!dailyMap.has(iso)) {
        dailyMap.set(iso, {
          iso,
          label: format(d, "MMM d"),
          present: 0,
          absent: 0,
        });
      }
      const bucket = dailyMap.get(iso)!;
      if (record.status === "present") bucket.present++;
      else bucket.absent++;
    }

    return Array.from(dailyMap.values())
      .sort((a, b) => a.iso.localeCompare(b.iso))
      .map((item) => ({
        date: item.label,
        Present: item.present,
        Absent: item.absent,
      }));
  }, [filteredRecords]);

  // Semester-wise grouped records (default view)
  const semesterGroups = useMemo(() => {
    const map = new Map<string, NormalizedAttendanceRecord[]>();
    for (const rec of filteredRecords) {
      const key = rec.semester || "Unspecified";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(rec);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => getSemesterRank(a) - getSemesterRank(b))
      .map(([semester, records]) => {
        const present = records.filter((r) => r.status === "present").length;
        const absent = records.length - present;
        const pct =
          records.length > 0 ? Math.round((present / records.length) * 100) : 0;
        const uniqueStudents = new Set(records.map((r) => r.studentUid)).size;
        return {
          semester,
          records,
          present,
          absent,
          pct,
          uniqueStudents,
        };
      });
  }, [filteredRecords]);

  // Specific student-wise grouped records (search / student selected view)
  const studentGroups = useMemo(() => {
    const map = new Map<string, NormalizedAttendanceRecord[]>();
    for (const rec of filteredRecords) {
      const key = rec.studentUid || rec.studentUsn || rec.studentName || "unknown";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(rec);
    }

    return Array.from(map.entries())
      .map(([key, records]) => {
        const first = records[0];
        const student = studentMap.get(first.studentUid);
        const name = student?.full_name || first.studentName || "Unknown Student";
        const usn = student?.student_id || student?.usn || first.studentUsn || "N/A";
        const branch = student?.branch || first.branch || "Unassigned";
        const semester = student?.semester || first.semester || "Unspecified";
        const present = records.filter((r) => r.status === "present").length;
        const absent = records.length - present;
        const pct =
          records.length > 0 ? Math.round((present / records.length) * 100) : 0;

        return {
          key,
          name,
          usn,
          branch,
          semester,
          present,
          absent,
          pct,
          records,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredRecords, studentMap]);

  // Auto-open the first semester group initially
  useEffect(() => {
    if (
      semesterGroups.length > 0 &&
      Object.keys(expandedSemesters).length === 0
    ) {
      setExpandedSemesters({ [semesterGroups[0].semester]: true });
    }
  }, [semesterGroups, expandedSemesters]);

  const toggleSemester = (sem: string) => {
    setExpandedSemesters((prev) => ({ ...prev, [sem]: !prev[sem] }));
  };

  const allSemExpanded =
    semesterGroups.length > 0 &&
    semesterGroups.every((g) => expandedSemesters[g.semester]);

  const toggleExpandAll = () => {
    if (allSemExpanded) {
      setExpandedSemesters({});
    } else {
      const next: Record<string, boolean> = {};
      for (const g of semesterGroups) next[g.semester] = true;
      setExpandedSemesters(next);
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

  const studentsForFilter =
    selectedBranch === "all" && selectedSemester === "all"
      ? allStudents.filter((s) => s.is_approved)
      : allStudents.filter(
          (s) =>
            s.is_approved &&
            (selectedBranch === "all" || s.branch === selectedBranch) &&
            (selectedSemester === "all" || s.semester === selectedSemester)
        );

  const renderRecordsTable = (
    records: NormalizedAttendanceRecord[],
    showStudentCols: boolean
  ) => (
    <div className="overflow-x-auto">
      <Table className={showStudentCols ? "min-w-[640px]" : "min-w-[460px]"}>
        <TableHeader>
          <TableRow>
            {showStudentCols && (
              <>
                <TableHead className="min-w-[140px]">Student</TableHead>
                <TableHead className="hidden sm:table-cell min-w-[100px]">
                  USN
                </TableHead>
              </>
            )}
            <TableHead className="min-w-[110px]">Date</TableHead>
            <TableHead className="min-w-[120px]">Subject</TableHead>
            <TableHead className="min-w-[70px] text-center">Period</TableHead>
            <TableHead className="min-w-[90px]">Status</TableHead>
            <TableHead className="hidden lg:table-cell min-w-[140px]">
              Marked By
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((rec) => {
            const student = studentMap.get(rec.studentUid);
            const recDate = safeDate(rec.date);
            const markedByName =
              userNameMap.get(rec.markedByUid) || rec.markedByUid || "—";

            return (
              <TableRow key={rec.id}>
                {showStudentCols && (
                  <>
                    <TableCell className="font-medium text-xs sm:text-sm">
                      <div>{student?.full_name || rec.studentName || "Unknown Student"}</div>
                      <div className="text-[11px] text-muted-foreground sm:hidden font-mono">
                        {student?.student_id || student?.usn || rec.studentUsn || "N/A"}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell font-mono text-xs">
                      {student?.student_id || student?.usn || rec.studentUsn || "N/A"}
                    </TableCell>
                  </>
                )}
                <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                  {recDate ? format(recDate, "MMM d, yyyy") : rec.date || "—"}
                </TableCell>
                <TableCell className="text-xs sm:text-sm">{rec.subject}</TableCell>
                <TableCell className="text-center text-xs sm:text-sm">
                  {rec.period}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={rec.status === "present" ? "default" : "destructive"}
                    className="capitalize text-[11px]"
                  >
                    {rec.status}
                  </Badge>
                </TableCell>
                <TableCell className="hidden lg:table-cell text-xs sm:text-sm text-muted-foreground">
                  {markedByName}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl relative overflow-hidden space-y-6">
      <ParticleBackground />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 relative z-10">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2.5">
            <UserCheck className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            Attendance Analytics
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Analyze student attendance semester-wise, or search to view a specific student.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="gap-1.5 h-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Total Records</p>
            <p className="text-xl sm:text-2xl font-bold">{overallStats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Present</p>
            <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {overallStats.present}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Absent</p>
            <p className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400">
              {overallStats.absent}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Attendance Rate</p>
            <p className="text-xl sm:text-2xl font-bold text-primary">
              {overallStats.pct}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-lg relative z-10 border-border/70">
        <CardHeader className="px-4 sm:px-6 pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-4 w-4 sm:h-5 sm:w-5" /> Filter Data
          </CardTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                {availableBranches.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {semesters.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Student" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                {studentsForFilter.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.full_name} {s.student_id ? `(${s.student_id})` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative">
              <SearchIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search student / USN..."
                className="pl-9 pr-8 h-9 text-sm"
                aria-label="Search specific student by name or USN"
              />
              {studentSearch && (
                <button
                  type="button"
                  onClick={() => setStudentSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear student search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <DateRangePicker date={dateRange} onDateChange={setDateRange} />
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Chart */}
      <Card className="shadow-lg relative z-10 border-border/70">
        <CardHeader className="px-4 sm:px-6 pb-2">
          <CardTitle className="text-lg sm:text-xl">Attendance Trend</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Present vs. absent markings over the selected period.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-2 sm:px-6 pb-4">
          {chartData.length > 0 ? (
            <div className="h-[260px] sm:h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 5, right: 16, left: -12, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="Present"
                    stroke="hsl(var(--chart-1))"
                    activeDot={{ r: 6 }}
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="Absent"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-10 text-sm">
              No data available for the selected filters to display a chart.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Detailed Records: Semester-wise by default, Student-wise when searching/selecting */}
      <Card className="shadow-lg relative z-10 border-border/70">
        <CardHeader className="px-4 sm:px-6 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                {isStudentSearchMode ? (
                  <UserIcon className="h-5 w-5 text-primary shrink-0" />
                ) : (
                  <GraduationCap className="h-5 w-5 text-primary shrink-0" />
                )}
                Detailed Records
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                {isStudentSearchMode
                  ? `Showing ${studentGroups.length} matching ${
                      studentGroups.length === 1 ? "student" : "students"
                    } (${filteredRecords.length} records)`
                  : `Grouped semester-wise — ${semesterGroups.length} ${
                      semesterGroups.length === 1 ? "semester" : "semesters"
                    } (${filteredRecords.length} records). Search a student name or USN to view individual records.`}
              </CardDescription>
            </div>

            {!isStudentSearchMode && semesterGroups.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleExpandAll}
                className="w-full sm:w-auto gap-1.5 h-8 text-xs shrink-0"
              >
                <ChevronsUpDown className="h-3.5 w-3.5" />
                {allSemExpanded ? "Collapse All" : "Expand All"}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="px-3 sm:px-6 space-y-4">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No records found for the selected filters.
            </div>
          ) : isStudentSearchMode ? (
            /* Specific Student-wise View */
            <div className="space-y-4">
              {studentGroups.map((group) => (
                <div
                  key={group.key}
                  className="rounded-xl border border-border/80 bg-card/60 overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-muted/40 border-b border-border/60">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base truncate">
                        {group.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                        <span className="font-mono">{group.usn}</span>
                        <span>&bull;</span>
                        <span>{group.branch}</span>
                        <span>&bull;</span>
                        <span>{group.semester}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <Badge variant="outline" className="text-[11px]">
                        Present: {group.present}
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        Absent: {group.absent}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-semibold ${getPercentBadgeClass(
                          group.pct
                        )}`}
                      >
                        {group.pct}%
                      </Badge>
                    </div>
                  </div>
                  <div className="p-2 sm:p-3">
                    {renderRecordsTable(group.records, false)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Default Semester-wise Collapsible View */
            <div className="space-y-3">
              {semesterGroups.map((group) => {
                const isOpen = !!expandedSemesters[group.semester];
                return (
                  <div
                    key={group.semester}
                    className="rounded-xl border border-border/80 bg-card/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSemester(group.semester)}
                      className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-muted/40 hover:bg-muted/70 transition-colors text-left"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-primary shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                        <span className="font-semibold text-sm sm:text-base truncate">
                          {group.semester}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pl-6 sm:pl-0 shrink-0">
                        <Badge variant="secondary" className="text-[11px]">
                          {group.records.length}{" "}
                          {group.records.length === 1 ? "record" : "records"}
                        </Badge>
                        <Badge variant="outline" className="text-[11px]">
                          {group.uniqueStudents}{" "}
                          {group.uniqueStudents === 1 ? "student" : "students"}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-semibold ${getPercentBadgeClass(
                            group.pct
                          )}`}
                        >
                          {group.pct}% Present
                        </Badge>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-2 sm:p-3 border-t border-border/60">
                        {renderRecordsTable(group.records, true)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

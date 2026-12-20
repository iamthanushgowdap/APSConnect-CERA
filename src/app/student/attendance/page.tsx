"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { getAttendance } from '@/lib/supabase-utils';
import type { AttendanceRecord } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import {
  ShieldCheck,
  UserCheck,
  Info,
  AlertTriangle,
  Search,
  ArrowLeft,
  Calendar,
  TrendingUp,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  ChevronsUpDown,
  User as UserIcon,
} from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { ScreenTimeCard } from '@/components/screen-time-card';
import { format, isToday, isYesterday, parseISO, isValid } from 'date-fns';
import ParticleBackground from '@/components/ui/particle-background';

interface SubjectAttendance {
  subject: string;
  present: number;
  absent: number;
  total: number;
  percentage: number;
  lastAttendance?: string;
  status: 'excellent' | 'good' | 'average' | 'poor';
}

interface AttendanceStats {
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  overallPercentage: number;
  thisMonthAttendance: number;
}

interface DateGroup {
  dateKey: string;
  displayDate: string;
  dayLabel: string;
  relativeTag: string | null;
  records: AttendanceRecord[];
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

function parseDateSafe(raw: string): Date | null {
  if (!raw) return null;
  const iso = parseISO(raw);
  if (isValid(iso)) return iso;
  const fallback = new Date(raw);
  return isValid(fallback) ? fallback : null;
}

function normalizeDateKey(raw: string): string {
  const d = parseDateSafe(raw);
  if (!d) return raw || 'unknown';
  return format(d, 'yyyy-MM-dd');
}

function safeFormat(raw: string, pattern: string, fallback = raw): string {
  const d = parseDateSafe(raw);
  return d ? format(d, pattern) : fallback;
}

function parsePeriodOrder(period?: string): number {
  if (!period) return 999;
  const match = String(period).match(/\d+/);
  return match ? parseInt(match[0], 10) : 999;
}

export default function StudentAttendancePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'this_month' | 'last_month'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'present' | 'absent' | 'late'>('all');
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  const goToDashboard = () => {
    if (!user) return;
    switch (user.role) {
      case 'admin':
        router.push('/admin');
        break;
      case 'faculty':
        router.push('/faculty');
        break;
      default:
        router.push('/student');
        break;
    }
  };

  const fetchAttendanceData = useCallback(async () => {
    if (!user?.uid) return;
    try {
      const records = await getAttendance({ student_uid: user.uid });
      const sortedRecords = [...records].sort((a, b) => {
        const da = parseDateSafe(a.date)?.getTime() ?? 0;
        const db = parseDateSafe(b.date)?.getTime() ?? 0;
        if (db !== da) return db - da;
        return parsePeriodOrder(a.period) - parsePeriodOrder(b.period);
      });
      setAttendanceRecords(sortedRecords);
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setAttendanceRecords([]);
    }
  }, [user?.uid]);

  useEffect(() => {
    const loadData = async () => {
      if (authLoading) return;
      if (user && (user.role === 'student' || user.role === 'pending')) {
        if (user.uid) {
          await fetchAttendanceData();
        }
        setPageLoading(false);
      } else {
        router.push(user ? '/dashboard' : '/login');
      }
    };
    void loadData();
  }, [user, authLoading, router, fetchAttendanceData]);

  // Filter records by period, status, and search term
  const filteredRecords = useMemo(() => {
    let records = [...attendanceRecords];

    if (selectedPeriod !== 'all') {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      records = records.filter((record) => {
        const recordDate = parseDateSafe(record.date);
        if (!recordDate) return false;
        const m = recordDate.getMonth();
        const y = recordDate.getFullYear();

        if (selectedPeriod === 'this_month') {
          return m === currentMonth && y === currentYear;
        }
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        return m === lastMonth && y === lastMonthYear;
      });
    }

    if (selectedStatus !== 'all') {
      records = records.filter((r) => r.status?.toLowerCase() === selectedStatus);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      records = records.filter(
        (record) =>
          (record.subject || '').toLowerCase().includes(term) ||
          (record.status || '').toLowerCase().includes(term) ||
          (record.marked_by_name || '').toLowerCase().includes(term) ||
          (record.notes || '').toLowerCase().includes(term) ||
          safeFormat(record.date, 'MMM dd, yyyy').toLowerCase().includes(term)
      );
    }

    return records;
  }, [attendanceRecords, searchTerm, selectedPeriod, selectedStatus]);

  // Date-wise hierarchical grouping (newest date first, periods sorted ascending)
  const dateGroups: DateGroup[] = useMemo(() => {
    const map = new Map<string, AttendanceRecord[]>();

    filteredRecords.forEach((record) => {
      const key = normalizeDateKey(record.date);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(record);
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([dateKey, recs]) => {
        const sortedRecs = [...recs].sort(
          (a, b) => parsePeriodOrder(a.period) - parsePeriodOrder(b.period)
        );
        const present = sortedRecs.filter((r) => r.status === 'present').length;
        const absent = sortedRecs.filter((r) => r.status === 'absent').length;
        const late = sortedRecs.filter((r) => (r.status as string) === 'late').length;
        const total = sortedRecs.length;
        const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

        const d = parseDateSafe(dateKey);
        let relativeTag: string | null = null;
        if (d) {
          if (isToday(d)) relativeTag = 'Today';
          else if (isYesterday(d)) relativeTag = 'Yesterday';
        }

        return {
          dateKey,
          displayDate: d ? format(d, 'dd MMM yyyy') : dateKey,
          dayLabel: d ? format(d, 'EEEE') : '',
          relativeTag,
          records: sortedRecs,
          present,
          absent,
          late,
          percentage,
        };
      });
  }, [filteredRecords]);

  // Auto-expand the 2 most recent dates whenever the list first loads
  useEffect(() => {
    if (dateGroups.length > 0 && expandedDates.size === 0) {
      setExpandedDates(new Set(dateGroups.slice(0, 2).map((g) => g.dateKey)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateGroups.length]);

  const toggleDate = (dateKey: string) => {
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(dateKey)) next.delete(dateKey);
      else next.add(dateKey);
      return next;
    });
  };

  const allExpanded =
    dateGroups.length > 0 && dateGroups.every((g) => expandedDates.has(g.dateKey));

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedDates(new Set());
    } else {
      setExpandedDates(new Set(dateGroups.map((g) => g.dateKey)));
    }
  };

  // Overall stats
  const attendanceStats: AttendanceStats = useMemo(() => {
    const totalClasses = attendanceRecords.length;
    const presentCount = attendanceRecords.filter((r) => r.status === 'present').length;
    const absentCount = totalClasses - presentCount;

    const now = new Date();
    const thisMonthRecords = attendanceRecords.filter((record) => {
      const d = parseDateSafe(record.date);
      return d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const thisMonthPresent = thisMonthRecords.filter((r) => r.status === 'present').length;
    const thisMonthAttendance =
      thisMonthRecords.length > 0 ? (thisMonthPresent / thisMonthRecords.length) * 100 : 0;

    return {
      totalClasses,
      presentCount,
      absentCount,
      overallPercentage: totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0,
      thisMonthAttendance,
    };
  }, [attendanceRecords]);

  // Subject-wise breakdown
  const subjectWiseAttendance: SubjectAttendance[] = useMemo(() => {
    const subjectMap = new Map<string, AttendanceRecord[]>();
    filteredRecords.forEach((record) => {
      if (!subjectMap.has(record.subject)) subjectMap.set(record.subject, []);
      subjectMap.get(record.subject)!.push(record);
    });

    return Array.from(subjectMap.entries())
      .map(([subject, records]) => {
        const present = records.filter((r) => r.status === 'present').length;
        const absent = records.filter((r) => r.status === 'absent').length;
        const total = records.length;
        const percentage = total > 0 ? (present / total) * 100 : 0;

        let status: SubjectAttendance['status'] = 'poor';
        if (percentage >= 85) status = 'excellent';
        else if (percentage >= 75) status = 'good';
        else if (percentage >= 60) status = 'average';

        const lastRecord = [...records].sort(
          (a, b) =>
            (parseDateSafe(b.date)?.getTime() ?? 0) -
            (parseDateSafe(a.date)?.getTime() ?? 0)
        )[0];

        return {
          subject,
          present,
          absent,
          total,
          percentage: Math.round(percentage * 10) / 10,
          lastAttendance: lastRecord ? safeFormat(lastRecord.date, 'MMM dd') : undefined,
          status,
        };
      })
      .sort((a, b) => b.percentage - a.percentage);
  }, [filteredRecords]);

  // Trend chart data (last 30 days)
  const attendanceTrendData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return format(date, 'yyyy-MM-dd');
    });

    return last30Days
      .map((dateKey) => {
        const dayRecords = attendanceRecords.filter(
          (record) => normalizeDateKey(record.date) === dateKey
        );
        const present = dayRecords.filter((r) => r.status === 'present').length;
        const total = dayRecords.length;
        return {
          date: safeFormat(dateKey, 'MMM dd'),
          attendance: total > 0 ? (present / total) * 100 : 0,
          classes: total,
          present,
        };
      })
      .filter((item) => item.classes > 0);
  }, [attendanceRecords]);

  const getStatusBadge = (status: string) => {
    const normalized = status?.toLowerCase();
    if (normalized === 'present') {
      return (
        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20">
          Present
        </Badge>
      );
    }
    if (normalized === 'absent') {
      return (
        <Badge className="bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30 hover:bg-red-500/20">
          Absent
        </Badge>
      );
    }
    return (
      <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20">
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown'}
      </Badge>
    );
  };

  const getPercentageBadgeClass = (pct: number) => {
    if (pct >= 75) {
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    }
    if (pct >= 60) {
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    }
    return 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';
  };

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <div className="text-center">
          <SimpleRotatingSpinner className="h-12 w-12 text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your attendance data...</p>
        </div>
      </div>
    );
  }

  if (!user || (user.role !== 'student' && user.role !== 'pending')) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center justify-center">
              <ShieldCheck className="mr-2 h-6 w-6" />
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">You do not have permission to view this page.</p>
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

  if (user.role === 'pending' && !user.rejectionReason) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg border-yellow-400">
          <CardHeader>
            <CardTitle className="text-yellow-600 flex items-center justify-center">
              <AlertTriangle className="mr-2 h-6 w-6" />
              Account Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Your account is pending approval. Attendance data will be available once approved.
            </p>
            <Link href="/student">
              <Button variant="outline" className="mt-6">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user.uid) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg border-orange-400">
          <CardHeader>
            <CardTitle className="text-orange-600 flex items-center justify-center">
              <Info className="mr-2 h-6 w-6" />
              Profile Incomplete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Your profile is not fully configured. Please contact administration to complete your profile.
            </p>
            <Link href="/student">
              <Button variant="outline" className="mt-6">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8 relative overflow-hidden">
      <ParticleBackground />

      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 mb-5 sm:mb-7 relative z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2 sm:gap-3">
            <UserCheck className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">My Attendance</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            Date-wise records and subject analytics across all periods
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={goToDashboard}
          aria-label="Go back"
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
      </div>

      {/* Quick Stats Cards (2x2 on mobile/tablet, 4-in-a-row on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-8 relative z-10">
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Classes</p>
                <p className="text-xl sm:text-2xl font-bold mt-0.5">{attendanceStats.totalClasses}</p>
              </div>
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Present</p>
                <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {attendanceStats.presentCount}
                </p>
              </div>
              <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-emerald-500 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Absent</p>
                <p className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400 mt-0.5">
                  {attendanceStats.absentCount}
                </p>
              </div>
              <XCircle className="h-6 w-6 sm:h-8 sm:w-8 text-red-500 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Overall Rate</p>
                <p
                  className={`text-xl sm:text-2xl font-bold mt-0.5 ${
                    attendanceStats.overallPercentage >= 75
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : attendanceStats.overallPercentage >= 60
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {attendanceStats.overallPercentage.toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-primary shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Card */}
      <div className="mb-6 sm:mb-8 relative z-10 flex justify-center">
        <div className="w-full max-w-2xl">
          <ScreenTimeCard
            totalHours={Math.floor(attendanceStats.overallPercentage)}
            totalMinutes={Math.round((attendanceStats.overallPercentage % 1) * 100)}
            barData={attendanceTrendData.slice(-7).map((item) => item.attendance / 100)}
            timeLabels={attendanceTrendData.slice(-7).map((item) => item.date)}
            topApps={[
              {
                icon: (
                  <div className="w-4 h-4 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center text-[10px] font-bold text-white">
                    📊
                  </div>
                ),
                name: 'Overall',
                duration: `${Math.round(attendanceStats.overallPercentage)}%`,
                color: '#22c55e',
              },
              {
                icon: (
                  <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-[10px] font-bold text-white">
                    📅
                  </div>
                ),
                name: 'This Month',
                duration: `${Math.round(attendanceStats.thisMonthAttendance)}%`,
                color: '#3b82f6',
              },
              {
                icon: (
                  <div className="w-4 h-4 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 flex items-center justify-center text-[10px] font-bold text-white">
                    📚
                  </div>
                ),
                name: 'Best Subject',
                duration:
                  subjectWiseAttendance.length > 0
                    ? `${Math.round(subjectWiseAttendance[0].percentage)}%`
                    : 'N/A',
                color: '#10b981',
              },
              {
                icon: (
                  <div className="w-4 h-4 rounded-full bg-gradient-to-r from-orange-400 to-orange-600 flex items-center justify-center text-[10px] font-bold text-white">
                    🎯
                  </div>
                ),
                name: 'Weekly Avg',
                duration:
                  attendanceTrendData.length > 0
                    ? `${Math.round(
                        attendanceTrendData
                          .slice(-7)
                          .reduce((sum, item) => sum + item.attendance, 0) /
                          Math.min(7, attendanceTrendData.length)
                      )}%`
                    : 'N/A',
                color: '#f97316',
              },
            ]}
          />
        </div>
      </div>

      {/* Subject-wise Breakdown */}
      <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mb-6 sm:mb-8 relative z-10">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
          <CardTitle className="text-lg sm:text-xl">Subject-wise Breakdown</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Detailed attendance percentage for each subject
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          {subjectWiseAttendance.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {subjectWiseAttendance.map((subject) => (
                <div
                  key={subject.subject}
                  className="p-3.5 sm:p-4 rounded-xl border border-white/20 bg-white/10 dark:bg-black/15 backdrop-blur-sm shadow-sm transition hover:border-primary/40"
                >
                  <div className="flex justify-between items-start gap-2 mb-2.5">
                    <h4 className="font-semibold text-sm leading-snug line-clamp-2">
                      {subject.subject}
                    </h4>
                    <Badge
                      variant="outline"
                      className={`text-xs shrink-0 ${getPercentageBadgeClass(subject.percentage)}`}
                    >
                      {subject.percentage}%
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Progress value={subject.percentage} className="h-2" />
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {subject.present}P
                        </strong>{' '}
                        /{' '}
                        <strong className="text-red-600 dark:text-red-400">
                          {subject.absent}A
                        </strong>{' '}
                        ({subject.total} total)
                      </span>
                      {subject.lastAttendance && <span>Last: {subject.lastAttendance}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Info className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No subject-wise attendance data available.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search & Filters */}
      <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mb-6 sm:mb-8 relative z-10">
        <CardHeader className="p-4 sm:p-6 pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            Search &amp; Filter
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 space-y-3">
          <Input
            type="search"
            placeholder="Search by subject, date, faculty, or notes..."
            className="w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Period filter */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {[
                { value: 'all', label: 'All Time' },
                { value: 'this_month', label: 'This Month' },
                { value: 'last_month', label: 'Last Month' },
              ].map((period) => (
                <Button
                  key={period.value}
                  variant={selectedPeriod === period.value ? 'default' : 'outline'}
                  size="sm"
                  className="text-xs sm:text-sm h-8 sm:h-9"
                  onClick={() => setSelectedPeriod(period.value as typeof selectedPeriod)}
                >
                  {period.label}
                </Button>
              ))}
            </div>

            {/* Status filter */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {[
                { value: 'all', label: 'All Status' },
                { value: 'present', label: 'Present' },
                { value: 'absent', label: 'Absent' },
                { value: 'late', label: 'Late' },
              ].map((st) => (
                <Button
                  key={st.value}
                  variant={selectedStatus === st.value ? 'secondary' : 'ghost'}
                  size="sm"
                  className="text-xs h-8 border border-border/50"
                  onClick={() => setSelectedStatus(st.value as typeof selectedStatus)}
                >
                  {st.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Date-wise Hierarchical Attendance Records */}
      <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl relative z-10">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl">Attendance Records</CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Date-wise hierarchical view ({dateGroups.length}{' '}
                {dateGroups.length === 1 ? 'day' : 'days'}, {filteredRecords.length}{' '}
                {filteredRecords.length === 1 ? 'period' : 'periods'})
                {searchTerm && ` • filtered by "${searchTerm}"`}
              </CardDescription>
            </div>
            {dateGroups.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleExpandAll}
                className="self-start sm:self-auto gap-1.5 text-xs h-8"
              >
                <ChevronsUpDown className="h-3.5 w-3.5" />
                {allExpanded ? 'Collapse All' : 'Expand All'}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-3 sm:p-6 pt-0">
          {dateGroups.length > 0 ? (
            <div className="space-y-3">
              {dateGroups.map((group) => {
                const isOpen = expandedDates.has(group.dateKey);
                return (
                  <div
                    key={group.dateKey}
                    className="rounded-xl border border-white/20 bg-background/60 dark:bg-black/20 backdrop-blur-md overflow-hidden shadow-sm"
                  >
                    {/* Date Header Row (Collapsible) */}
                    <button
                      type="button"
                      onClick={() => toggleDate(group.dateKey)}
                      aria-expanded={isOpen}
                      className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-3 sm:px-5 sm:py-3.5 text-left hover:bg-muted/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm sm:text-base">
                              {group.displayDate}
                            </span>
                            {group.dayLabel && (
                              <span className="text-xs text-muted-foreground">
                                {group.dayLabel}
                              </span>
                            )}
                            {group.relativeTag && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                {group.relativeTag}
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] sm:text-xs text-muted-foreground">
                            {group.records.length}{' '}
                            {group.records.length === 1 ? 'period' : 'periods'} recorded
                          </p>
                        </div>
                      </div>

                      {/* Daily Summary Pills */}
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pl-9 sm:pl-0">
                        <Badge
                          variant="outline"
                          className="text-[11px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                        >
                          {group.present} Present
                        </Badge>
                        {group.absent > 0 && (
                          <Badge
                            variant="outline"
                            className="text-[11px] bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/25"
                          >
                            {group.absent} Absent
                          </Badge>
                        )}
                        {group.late > 0 && (
                          <Badge
                            variant="outline"
                            className="text-[11px] bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25"
                          >
                            {group.late} Late
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-semibold ${getPercentageBadgeClass(group.percentage)}`}
                        >
                          {group.percentage}%
                        </Badge>
                      </div>
                    </button>

                    {/* Nested Period Records */}
                    {isOpen && (
                      <div className="border-t border-border/50 px-3 py-2.5 sm:px-5 sm:py-3 space-y-2 bg-muted/15">
                        {/* Desktop Column Labels */}
                        <div className="hidden md:grid md:grid-cols-12 gap-3 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          <div className="col-span-2">Period</div>
                          <div className="col-span-4">Subject</div>
                          <div className="col-span-2">Status</div>
                          <div className="col-span-2">Marked By</div>
                          <div className="col-span-2">Notes</div>
                        </div>

                        {group.records.map((record) => (
                          <div
                            key={record.id}
                            className="rounded-lg border border-border/40 bg-background/80 p-3 md:py-2.5 md:px-3 transition hover:border-primary/30"
                          >
                            {/* Mobile / Small Tablet Card Row */}
                            <div className="md:hidden space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-medium text-sm leading-snug">
                                    {record.subject}
                                  </p>
                                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <Clock className="h-3 w-3 shrink-0" />
                                    {record.period || 'Period N/A'}
                                  </p>
                                </div>
                                <div className="shrink-0">{getStatusBadge(record.status)}</div>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/30 text-[11px] text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <UserIcon className="h-3 w-3 shrink-0" />
                                  {record.marked_by_name || 'System'}
                                </span>
                                {record.notes && (
                                  <span className="truncate max-w-[200px] italic">
                                    {record.notes}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Tablet Landscape / Laptop Row */}
                            <div className="hidden md:grid md:grid-cols-12 gap-3 items-center text-sm">
                              <div className="col-span-2 text-muted-foreground font-medium flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{record.period || 'N/A'}</span>
                              </div>
                              <div className="col-span-4 font-medium truncate" title={record.subject}>
                                {record.subject}
                              </div>
                              <div className="col-span-2">{getStatusBadge(record.status)}</div>
                              <div
                                className="col-span-2 text-xs text-muted-foreground truncate"
                                title={record.marked_by_name || 'System'}
                              >
                                {record.marked_by_name || 'System'}
                              </div>
                              <div
                                className="col-span-2 text-xs text-muted-foreground truncate"
                                title={record.notes || 'No notes'}
                              >
                                {record.notes || '—'}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <Info className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm sm:text-base">
                {searchTerm || selectedPeriod !== 'all' || selectedStatus !== 'all'
                  ? 'No attendance records match your filters.'
                  : 'No attendance records found.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

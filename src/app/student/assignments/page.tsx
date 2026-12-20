"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import type { Assignment, Branch, Semester } from '@/types';
import { getAssignments } from '@/lib/supabase-utils';
import { AssignmentItem, getAssignmentStatus } from '@/components/assignments/assignment-item';
import ParticleBackground from '@/components/ui/particle-background';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import {
  ShieldCheck,
  BookMarked,
  Info,
  AlertTriangle,
  Search,
  ArrowLeft,
  Clock,
  CheckCircle2,
  Paperclip,
  RefreshCw,
} from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';

type StatusFilter = 'all' | 'upcoming' | 'due_soon' | 'overdue';
type SortMode = 'newest' | 'due_date' | 'title';

export default function StudentAssignmentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const fetchAssignments = useCallback(async (branch: Branch, semester: Semester) => {
    try {
      const assignments = await getAssignments({ branch, semester });
      setAllAssignments(Array.isArray(assignments) ? assignments : []);
    } catch (error) {
      console.error('Error fetching assignments:', error);
      setAllAssignments([]);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (authLoading) return;
      if (!user) {
        router.push('/login');
        return;
      }
      if (user.role !== 'student' && user.role !== 'pending') {
        router.push('/dashboard');
        return;
      }
      if (user.role === 'student' && user.branch && user.semester) {
        await fetchAssignments(user.branch, user.semester);
      }
      setPageLoading(false);
    };

    void loadData();
  }, [user, authLoading, router, fetchAssignments]);

  // Quick stats
  const stats = useMemo(() => {
    let overdue = 0;
    let dueSoon = 0;
    let upcoming = 0;
    let attachments = 0;

    allAssignments.forEach((a) => {
      const st = getAssignmentStatus(a.due_date);
      if (st === 'overdue') overdue++;
      else if (st === 'due_soon') dueSoon++;
      else if (st === 'upcoming') upcoming++;
      if (Array.isArray(a.attachments)) attachments += a.attachments.length;
    });

    return {
      total: allAssignments.length,
      overdue,
      dueSoon,
      upcoming,
      attachments,
    };
  }, [allAssignments]);

  // Filter & sort
  const filteredAssignments = useMemo(() => {
    let list = [...allAssignments];

    if (statusFilter !== 'all') {
      list = list.filter((a) => getAssignmentStatus(a.due_date) === statusFilter);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter((a) => {
        const atts = Array.isArray(a.attachments) ? a.attachments : [];
        const course = ((a as any).course_name || (a as any).subject || '').toLowerCase();
        return (
          (a.title || '').toLowerCase().includes(term) ||
          (a.description || '').toLowerCase().includes(term) ||
          (a.instructor_name || '').toLowerCase().includes(term) ||
          course.includes(term) ||
          atts.some((att) => (att.name || '').toLowerCase().includes(term))
        );
      });
    }

    list.sort((a, b) => {
      if (sortMode === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      if (sortMode === 'due_date') {
        const da = a.due_date ? new Date(a.due_date).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.due_date ? new Date(b.due_date).getTime() : Number.MAX_SAFE_INTEGER;
        return (Number.isNaN(da) ? Number.MAX_SAFE_INTEGER : da) -
          (Number.isNaN(db) ? Number.MAX_SAFE_INTEGER : db);
      }
      const pa = a.posted_at ? new Date(a.posted_at).getTime() : 0;
      const pb = b.posted_at ? new Date(b.posted_at).getTime() : 0;
      return (Number.isNaN(pb) ? 0 : pb) - (Number.isNaN(pa) ? 0 : pa);
    });

    return list;
  }, [allAssignments, searchTerm, statusFilter, sortMode]);

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <SimpleRotatingSpinner className="h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user || (user.role !== 'student' && user.role !== 'pending')) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive text-xl sm:text-2xl">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-12 w-12 sm:h-16 sm:w-16 text-destructive mx-auto mb-4" />
            <p className="text-sm sm:text-base text-muted-foreground">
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

  if (user.role === 'pending' && !user.rejectionReason) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg border-yellow-400">
          <CardHeader>
            <CardTitle className="text-yellow-600 text-xl sm:text-2xl flex items-center justify-center">
              <AlertTriangle className="mr-2 h-6 w-6" />
              Account Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm sm:text-base text-muted-foreground">
              Your account is pending approval. Assignments will be available once approved.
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

  if (!user.branch || !user.semester) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg border-orange-400">
          <CardHeader>
            <CardTitle className="text-orange-600 text-xl sm:text-2xl flex items-center justify-center">
              <Info className="mr-2 h-6 w-6" />
              Profile Incomplete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm sm:text-base text-muted-foreground">
              Your profile information (branch or semester) is incomplete. Please contact
              administration to update your details.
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
            <BookMarked className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">Assignments</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            {user.branch} • {user.semester} — track deadlines and download files
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh assignments"
            onClick={async () => {
              if (!user.branch || !user.semester) return;
              setIsRefreshing(true);
              await fetchAssignments(user.branch, user.semester);
              setIsRefreshing(false);
            }}
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/student')}
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      </div>

      {/* Stats Grid (2x2 on mobile/tablet, 4-in-a-row on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-7 relative z-10">
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total</p>
              <p className="text-xl sm:text-2xl font-bold mt-0.5">{stats.total}</p>
            </div>
            <BookMarked className="h-6 w-6 sm:h-7 sm:w-7 text-primary shrink-0" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Due Soon</p>
              <p className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {stats.dueSoon}
              </p>
            </div>
            <Clock className="h-6 w-6 sm:h-7 sm:w-7 text-amber-500 shrink-0" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Overdue</p>
              <p className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400 mt-0.5">
                {stats.overdue}
              </p>
            </div>
            <AlertTriangle className="h-6 w-6 sm:h-7 sm:w-7 text-red-500 shrink-0" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Files</p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {stats.attachments}
              </p>
            </div>
            <Paperclip className="h-6 w-6 sm:h-7 sm:w-7 text-emerald-500 shrink-0" />
          </CardContent>
        </Card>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mb-6 sm:mb-7 relative z-10">
        <CardContent className="p-3.5 sm:p-5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by title, subject, faculty, or filename..."
              className="pl-9 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search assignments"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'upcoming', label: 'Upcoming' },
                  { value: 'due_soon', label: 'Due Soon' },
                  { value: 'overdue', label: 'Overdue' },
                ] as const
              ).map((item) => (
                <Button
                  key={item.value}
                  variant={statusFilter === item.value ? 'default' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setStatusFilter(item.value)}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground mr-1">Sort:</span>
              {(
                [
                  { value: 'newest', label: 'Newest' },
                  { value: 'due_date', label: 'Due Date' },
                  { value: 'title', label: 'A–Z' },
                ] as const
              ).map((opt) => (
                <Button
                  key={opt.value}
                  variant={sortMode === opt.value ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 text-xs border border-border/50"
                  onClick={() => setSortMode(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignments Grid */}
      <div className="relative z-10">
        {filteredAssignments.length === 0 ? (
          <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
            <CardContent className="py-12 text-center px-4">
              {allAssignments.length === 0 ? (
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500/70 mb-3" />
              ) : (
                <BookMarked className="mx-auto h-14 w-14 text-muted-foreground/60 mb-3" />
              )}
              <p className="text-base sm:text-lg font-medium text-foreground">
                {searchTerm || statusFilter !== 'all'
                  ? 'No assignments match your filters.'
                  : 'No assignments posted for your class yet.'}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try clearing your search or switching status filters.'
                  : 'Check back later for new coursework.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {filteredAssignments.map((assignment) => (
              <AssignmentItem key={assignment.id} assignment={assignment} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

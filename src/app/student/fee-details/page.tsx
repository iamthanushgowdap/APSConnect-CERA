"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import type { FeeRecord } from '@/types';
import { getFeeRecords } from '@/lib/supabase-utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import {
  ShieldCheck,
  CreditCard,
  Info,
  AlertTriangle,
  ArrowLeft,
  Wallet,
  CheckCircle2,
  Clock,
  TrendingUp,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Calendar,
  Download,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { format, isValid, parseISO } from 'date-fns';
import { FeeStatusBadge } from '@/components/fees/fee-status-badge';
import ParticleBackground from '@/components/ui/particle-background';

type StatusFilter = 'all' | 'paid' | 'partial' | 'pending' | 'overdue';

function parseDateSafe(raw?: string | null): Date | null {
  if (!raw) return null;
  const iso = parseISO(raw);
  if (isValid(iso)) return iso;
  const fallback = new Date(raw);
  return isValid(fallback) ? fallback : null;
}

function safeFormat(raw?: string | null, pattern = 'dd MMM yyyy', fallback = 'N/A'): string {
  const d = parseDateSafe(raw);
  return d ? format(d, pattern) : fallback;
}

function formatINR(amount: number): string {
  return `₹${Math.max(0, Number(amount || 0)).toLocaleString('en-IN')}`;
}

export default function StudentFeeDetailsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const fetchFeeRecords = useCallback(async (uid: string) => {
    try {
      const records = await getFeeRecords(uid);
      const sorted = [...(records || [])].sort((a, b) => {
        const da = parseDateSafe(a.due_date)?.getTime() ?? 0;
        const db = parseDateSafe(b.due_date)?.getTime() ?? 0;
        return db - da;
      });
      setFeeRecords(sorted);
    } catch (error) {
      console.error('Error fetching fee records:', error);
      setFeeRecords([]);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (authLoading) return;
      if (user && (user.role === 'student' || user.role === 'pending')) {
        if (user.uid) {
          await fetchFeeRecords(user.uid);
        }
        setPageLoading(false);
      } else {
        router.push(user ? '/dashboard' : '/login');
      }
    };
    void loadData();
  }, [user, authLoading, router, fetchFeeRecords]);

  // Auto-expand the first record when loaded
  useEffect(() => {
    if (feeRecords.length > 0 && expandedIds.size === 0) {
      setExpandedIds(new Set([feeRecords[0].id]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feeRecords.length]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDownloadReceipt = async (feeId: string) => {
    setDownloadingId(feeId);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const res = await fetch(`/api/fees/receipt?feeId=${encodeURIComponent(feeId)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || 'Could not generate receipt PDF.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fee-receipt-${feeId.slice(0, 8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({
        title: 'Receipt Downloaded',
        description: 'Your official PDF fee receipt has been downloaded.',
      });
    } catch (error: any) {
      toast({
        title: 'Download Failed',
        description: error?.message || 'Unable to download receipt PDF.',
        variant: 'destructive',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  // Summary stats
  const stats = useMemo(() => {
    const totalAmount = feeRecords.reduce((sum, r) => sum + Number(r.total_amount || 0), 0);
    const totalPaid = feeRecords.reduce((sum, r) => sum + Number(r.paid_amount || 0), 0);
    const totalDue = feeRecords
      .filter((r) => r.payment_status !== 'paid')
      .reduce(
        (sum, r) => sum + Math.max(0, Number(r.total_amount || 0) - Number(r.paid_amount || 0)),
        0
      );
    const progress = totalAmount > 0 ? Math.min(100, Math.round((totalPaid / totalAmount) * 100)) : 0;

    return { totalAmount, totalPaid, totalDue, progress };
  }, [feeRecords]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    let list = [...feeRecords];
    if (statusFilter !== 'all') {
      list = list.filter((r) => String(r.payment_status || '').toLowerCase() === statusFilter);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter(
        (r) =>
          String(r.semester || '').toLowerCase().includes(term) ||
          String(r.payment_status || '').toLowerCase().includes(term) ||
          safeFormat(r.due_date).toLowerCase().includes(term)
      );
    }
    return list;
  }, [feeRecords, statusFilter, searchTerm]);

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
            <CardTitle className="text-destructive">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-16 w-16 text-destructive mx-auto mb-4" />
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
              Your account is pending approval. Fee details will be available once approved.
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
            <CreditCard className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">My Fee Details</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            Payment history, semester breakdowns, and pending dues
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh fee records"
            onClick={async () => {
              if (!user.uid) return;
              setIsRefreshing(true);
              await fetchFeeRecords(user.uid);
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-5 sm:mb-6 relative z-10">
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Fees</p>
              <p className="text-lg sm:text-2xl font-bold mt-0.5 truncate">
                {formatINR(stats.totalAmount)}
              </p>
            </div>
            <Wallet className="h-6 w-6 sm:h-7 sm:w-7 text-blue-500 shrink-0" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Paid</p>
              <p className="text-lg sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                {formatINR(stats.totalPaid)}
              </p>
            </div>
            <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7 text-emerald-500 shrink-0" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Pending Due</p>
              <p
                className={`text-lg sm:text-2xl font-bold mt-0.5 truncate ${
                  stats.totalDue > 0
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {formatINR(stats.totalDue)}
              </p>
            </div>
            <Clock
              className={`h-6 w-6 sm:h-7 sm:w-7 shrink-0 ${
                stats.totalDue > 0 ? 'text-red-500' : 'text-emerald-500'
              }`}
            />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Completed</p>
              <p className="text-lg sm:text-2xl font-bold text-primary mt-0.5">
                {stats.progress}%
              </p>
            </div>
            <TrendingUp className="h-6 w-6 sm:h-7 sm:w-7 text-primary shrink-0" />
          </CardContent>
        </Card>
      </div>

      {/* Overall Payment Progress Bar */}
      {feeRecords.length > 0 && (
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mb-6 sm:mb-7 relative z-10">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-medium text-foreground">Overall Payment Progress</span>
              <span className="text-muted-foreground">
                {formatINR(stats.totalPaid)} of {formatINR(stats.totalAmount)} paid ({stats.progress}%)
              </span>
            </div>
            <Progress value={stats.progress} className="h-2.5" />
          </CardContent>
        </Card>
      )}

      {/* Search & Status Filter */}
      {feeRecords.length > 0 && (
        <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mb-6 sm:mb-7 relative z-10">
          <CardContent className="p-3.5 sm:p-5 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by semester, status, or date..."
                className="pl-9 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'paid', label: 'Paid' },
                  { value: 'partial', label: 'Partial' },
                  { value: 'pending', label: 'Pending' },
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
          </CardContent>
        </Card>
      )}

      {/* Fee Records List (Responsive Expandable Semester Cards) */}
      <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl relative z-10">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
          <CardTitle className="text-lg sm:text-xl">Fee Records</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Tap any semester card to view the full fee breakdown.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-3 sm:p-6 pt-0">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Info className="mx-auto h-12 w-12 mb-3 opacity-50" />
              <p className="text-sm sm:text-base">
                {feeRecords.length === 0
                  ? 'No fee records have been assigned to you yet.'
                  : 'No fee records match your filters.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecords.map((rec) => {
                const total = Number(rec.total_amount || 0);
                const paid = Number(rec.paid_amount || 0);
                const balance = Math.max(0, total - paid);
                const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
                const isOpen = expandedIds.has(rec.id);

                const breakdownItems = [
                  { label: 'Tuition Fee', value: Number(rec.tuition_fee || 0) },
                  { label: 'Hostel Fee', value: Number(rec.hostel_fee || 0) },
                  { label: 'Library Fee', value: Number(rec.library_fee || 0) },
                  { label: 'Lab Fee', value: Number(rec.lab_fee || 0) },
                  { label: 'Other Fees', value: Number(rec.other_fees || 0) },
                ];

                return (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-white/20 bg-background/70 dark:bg-black/25 backdrop-blur-md overflow-hidden shadow-sm transition hover:border-primary/40"
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(rec.id)}
                      aria-expanded={isOpen}
                      className="w-full p-3.5 sm:p-5 text-left hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Left: Semester + Due Date */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm sm:text-base">
                                {rec.semester}
                              </span>
                              <FeeStatusBadge status={rec.payment_status} />
                            </div>
                            <p className="text-[11px] sm:text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Calendar className="h-3 w-3 shrink-0" />
                              Due: {safeFormat(rec.due_date)}
                              {rec.paid_at && (
                                <span className="ml-2 hidden sm:inline">
                                  • Paid on {safeFormat(rec.paid_at)}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Right: Amounts */}
                        <div className="grid grid-cols-3 gap-3 sm:flex sm:items-center sm:gap-6 pl-10 sm:pl-0">
                          <div>
                            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                              Total
                            </p>
                            <p className="text-xs sm:text-sm font-semibold">{formatINR(total)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                              Paid
                            </p>
                            <p className="text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                              {formatINR(paid)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                              Balance
                            </p>
                            <p
                              className={`text-xs sm:text-sm font-semibold ${
                                balance > 0
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {formatINR(balance)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 pl-10 sm:pl-10">
                        <Progress value={pct} className="h-1.5" />
                      </div>
                    </button>

                    {/* Expandable Fee Breakdown */}
                    {isOpen && (
                      <div className="border-t border-border/50 bg-muted/20 px-4 py-3.5 sm:px-6 sm:py-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Fee Breakdown
                          </h4>
                          <Badge variant="outline" className="text-[11px]">
                            {pct}% Paid
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                          {breakdownItems.map((item) => (
                            <div
                              key={item.label}
                              className="rounded-lg border border-border/50 bg-background/80 p-2.5"
                            >
                              <p className="text-[11px] text-muted-foreground">{item.label}</p>
                              <p className="text-sm font-semibold mt-0.5">
                                {formatINR(item.value)}
                              </p>
                            </div>
                          ))}
                        </div>

                        {rec.paid_at && (
                          <p className="text-xs text-muted-foreground sm:hidden">
                            Last payment date: <strong>{safeFormat(rec.paid_at)}</strong>
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={downloadingId === rec.id}
                            onClick={() => void handleDownloadReceipt(rec.id)}
                          >
                            <Download className="h-4 w-4 mr-1.5" />
                            {downloadingId === rec.id ? 'Generating PDF...' : 'Download Receipt PDF'}
                          </Button>
                        </div>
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

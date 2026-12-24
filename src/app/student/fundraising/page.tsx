"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import type { FundraisingCampaign, StudentFundraisingStatus } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import {
  ShieldCheck,
  HandCoins,
  Info,
  AlertTriangle,
  ArrowLeft,
  QrCode,
  Calendar,
  Phone,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { useToast } from '@/hooks/use-toast';
import { format, isBefore, isValid, parseISO } from 'date-fns';
import ParticleBackground from '@/components/ui/particle-background';

type CampaignFilter = 'all' | 'active' | 'upcoming' | 'ended';

function parseDateSafe(raw?: string | null): Date | null {
  if (!raw) return null;
  const iso = parseISO(raw);
  if (isValid(iso)) return iso;
  const fallback = new Date(raw);
  return isValid(fallback) ? fallback : null;
}

function safeFormat(raw?: string | null, pattern = 'dd MMM yyyy'): string {
  const d = parseDateSafe(raw);
  return d ? format(d, pattern) : 'TBA';
}

function getCampaignStatus(campaign: FundraisingCampaign): 'active' | 'upcoming' | 'ended' {
  const now = new Date();
  const start = parseDateSafe(campaign.startDate);
  const end = parseDateSafe(campaign.endDate);
  if (start && isBefore(now, start)) return 'upcoming';
  if (end && isBefore(now, end)) return 'active';
  return end ? 'ended' : 'active';
}

export default function StudentFundraisingPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [campaigns, setCampaigns] = useState<FundraisingCampaign[]>([]);
  const [studentStatuses, setStudentStatuses] = useState<Record<string, StudentFundraisingStatus>>({});
  const [pageLoading, setPageLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<CampaignFilter>('all');

  const [selectedCampaign, setSelectedCampaign] = useState<FundraisingCampaign | null>(null);
  const [currentStatus, setCurrentStatus] = useState<'paid' | 'not_paid' | 'pending'>('pending');
  const [currentRemarks, setCurrentRemarks] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchCampaignsAndStatus = useCallback(async () => {
    if (!user?.uid || !user?.branch || !user?.semester) return;

    const { data: campaignsData, error: campaignsError } = await supabase
      .from('fundraising_campaigns')
      .select('*')
      .contains('target_branches', [user.branch])
      .contains('target_semesters', [user.semester]);

    if (campaignsError) {
      console.error('Error fetching campaigns:', campaignsError);
      return;
    }

    const relevantCampaigns: FundraisingCampaign[] = (campaignsData || []).map((c: any) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      qrCodeDataUrl: c.qr_code_image_url,
      contactDetails: c.contact_details,
      startDate: c.startDate,
      endDate: c.endDate,
      targetBranches: c.target_branches,
      targetSemesters: c.target_semesters,
      createdByUid: c.created_by_uid,
      createdAt: c.created_at,
      goalAmount: Number(c.goalAmount || 0),
      currentAmount: Number(c.currentAmount || 0),
    }));

    setCampaigns(
      relevantCampaigns.sort(
        (a, b) =>
          (parseDateSafe(b.endDate)?.getTime() ?? 0) -
          (parseDateSafe(a.endDate)?.getTime() ?? 0)
      )
    );

    const { data: statusData, error: statusError } = await supabase
      .from('student_fundraising_status')
      .select('*')
      .eq('student_uid', user.uid);

    if (statusError) {
      console.error('Error fetching statuses:', statusError);
      return;
    }

    const statusesMap = (statusData || []).reduce((acc, status) => {
      acc[status.campaign_id] = {
        campaignId: status.campaign_id,
        studentUid: status.student_uid,
        status: status.status,
        remarks: status.remarks,
        updatedAt: status.updated_at,
      };
      return acc;
    }, {} as Record<string, StudentFundraisingStatus>);
    setStudentStatuses(statusesMap);
  }, [user?.uid, user?.branch, user?.semester]);

  useEffect(() => {
    const loadData = async () => {
      if (authLoading) return;
      if (!user || (user.role !== 'student' && user.role !== 'pending')) {
        router.push(user ? '/dashboard' : '/login');
      } else if (user.role === 'pending' && user.rejectionReason) {
        router.push('/student');
      } else {
        await fetchCampaignsAndStatus();
        setPageLoading(false);
      }
    };
    void loadData();
  }, [user, authLoading, router, fetchCampaignsAndStatus]);

  const stats = useMemo(() => {
    const active = campaigns.filter((c) => getCampaignStatus(c) === 'active').length;
    const paidCount = campaigns.filter((c) => studentStatuses[c.id]?.status === 'paid').length;
    return { total: campaigns.length, active, paidCount };
  }, [campaigns, studentStatuses]);

  const filteredCampaigns = useMemo(() => {
    if (filter === 'all') return campaigns;
    return campaigns.filter((c) => getCampaignStatus(c) === filter);
  }, [campaigns, filter]);

  const openStatusModal = (campaign: FundraisingCampaign) => {
    setSelectedCampaign(campaign);
    const myStatus = studentStatuses[campaign.id];
    setCurrentStatus(myStatus?.status || 'pending');
    setCurrentRemarks(myStatus?.remarks || '');
  };

  const handleStatusUpdate = async () => {
    if (!selectedCampaign || !user) return;
    setIsSaving(true);

    const { data: existingRecord } = await supabase
      .from('student_fundraising_status')
      .select('id')
      .eq('campaign_id', selectedCampaign.id)
      .eq('student_uid', user.uid)
      .maybeSingle();

    let error;
    if (existingRecord) {
      const { error: updateError } = await supabase
        .from('student_fundraising_status')
        .update({
          status: currentStatus,
          remarks: currentRemarks,
          updated_at: new Date().toISOString(),
        })
        .eq('campaign_id', selectedCampaign.id)
        .eq('student_uid', user.uid);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from('student_fundraising_status')
        .insert([
          {
            campaign_id: selectedCampaign.id,
            student_uid: user.uid,
            status: currentStatus,
            remarks: currentRemarks,
          },
        ]);
      error = insertError;
    }

    if (error) {
      toast({
        title: 'Error',
        description: `Failed to update status: ${error.message}`,
        variant: 'destructive',
      });
      setIsSaving(false);
      return;
    }

    setStudentStatuses((prev) => ({
      ...prev,
      [selectedCampaign.id]: {
        campaignId: selectedCampaign.id,
        studentUid: user.uid,
        status: currentStatus,
        remarks: currentRemarks,
        updatedAt: new Date().toISOString(),
      },
    }));

    toast({
      title: 'Status Updated',
      description: `Your contribution status for "${selectedCampaign.title}" has been saved.`,
    });
    setIsSaving(false);
    setSelectedCampaign(null);
  };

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
              Your account is pending approval. Fundraising campaigns will be available once approved.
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
            <HandCoins className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">Fundraising Campaigns</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            Support campus initiatives and track your contribution status
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh campaigns"
            onClick={async () => {
              setIsRefreshing(true);
              await fetchCampaignsAndStatus();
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

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-6 relative z-10 max-w-2xl">
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-3.5 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-muted-foreground">Total</p>
              <p className="text-lg sm:text-2xl font-bold mt-0.5">{stats.total}</p>
            </div>
            <HandCoins className="hidden sm:block h-6 w-6 text-primary shrink-0" />
          </CardContent>
        </Card>
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-3.5 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-muted-foreground">Active</p>
              <p className="text-lg sm:text-2xl font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                {stats.active}
              </p>
            </div>
            <Clock className="hidden sm:block h-6 w-6 text-blue-500 shrink-0" />
          </CardContent>
        </Card>
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-3.5 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-muted-foreground">Paid</p>
              <p className="text-lg sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {stats.paidCount}
              </p>
            </div>
            <CheckCircle2 className="hidden sm:block h-6 w-6 text-emerald-500 shrink-0" />
          </CardContent>
        </Card>
      </div>

      {/* Filter Pills */}
      {campaigns.length > 0 && (
        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6 relative z-10">
          {(['all', 'active', 'upcoming', 'ended'] as const).map((st) => (
            <Button
              key={st}
              variant={filter === st ? 'default' : 'outline'}
              size="sm"
              className="h-8 text-xs capitalize"
              onClick={() => setFilter(st)}
            >
              {st}
            </Button>
          ))}
        </div>
      )}

      {/* Campaigns Grid */}
      {filteredCampaigns.length === 0 ? (
        <Card className="relative z-10 shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-10 text-center text-muted-foreground">
            <Info className="mx-auto h-12 w-12 mb-3 opacity-50" />
            <p className="text-sm sm:text-base">
              {campaigns.length === 0
                ? 'There are no active fundraising campaigns for your branch right now.'
                : 'No campaigns match the selected filter.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 relative z-10">
          {filteredCampaigns.map((campaign) => {
            const status = getCampaignStatus(campaign);
            const myStatus = studentStatuses[campaign.id]?.status || 'pending';
            const goal = Number(campaign.goalAmount || 0);
            const raised = Number(campaign.currentAmount || 0);
            const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

            return (
              <Card
                key={campaign.id}
                className="flex flex-col shadow-lg hover:shadow-xl transition-all border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl rounded-2xl overflow-hidden"
              >
                <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/40">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base sm:text-lg leading-snug">
                      {campaign.title}
                    </CardTitle>
                    <Badge
                      variant={
                        status === 'active'
                          ? 'default'
                          : status === 'upcoming'
                            ? 'secondary'
                            : 'destructive'
                      }
                      className="capitalize shrink-0 text-[10px]"
                    >
                      {status}
                    </Badge>
                  </div>
                  {campaign.description && (
                    <CardDescription className="text-xs sm:text-sm mt-1">
                      {campaign.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="flex-1 p-4 sm:p-5 space-y-3">
                  {/* Funding Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">
                        ₹{raised.toLocaleString('en-IN')}{' '}
                        <span className="font-normal text-muted-foreground">
                          of ₹{goal.toLocaleString('en-IN')}
                        </span>
                      </span>
                      <span className="font-medium text-primary">{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>

                  <div className="space-y-1.5 text-xs sm:text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>
                        {safeFormat(campaign.startDate)} – {safeFormat(campaign.endDate)}
                      </span>
                    </p>
                    {campaign.contactDetails && (
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span className="truncate">{campaign.contactDetails}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-medium text-muted-foreground">Your Status:</span>
                    <Badge
                      className={`capitalize text-[11px] ${
                        myStatus === 'paid'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : myStatus === 'not_paid'
                            ? 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {myStatus.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col sm:flex-row gap-2 border-t border-border/40 bg-muted/20 p-3.5 sm:px-5">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full sm:w-auto gap-1.5">
                        <QrCode className="h-4 w-4" />
                        View QR
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl">
                      <DialogHeader>
                        <DialogTitle>Payment QR Code</DialogTitle>
                        <DialogDescription>
                          Scan to contribute to &ldquo;{campaign.title}&rdquo;.
                        </DialogDescription>
                      </DialogHeader>
                      {campaign.qrCodeDataUrl &&
                      (/^(https:\/\/|data:image\/(png|jpeg|jpg|webp);base64,)/i.test(campaign.qrCodeDataUrl.trim())) ? (
                        <img
                          src={campaign.qrCodeDataUrl.trim()}
                          alt="Payment QR Code"
                          className="rounded-xl mx-auto max-h-72 object-contain border border-border/50"
                        />
                      ) : (
                        <p className="text-sm text-center text-muted-foreground py-8">
                          No QR code uploaded for this campaign.
                        </p>
                      )}
                    </DialogContent>
                  </Dialog>

                  <Button
                    size="sm"
                    onClick={() => openStatusModal(campaign)}
                    disabled={status === 'ended'}
                    className="w-full sm:flex-1"
                  >
                    Update My Status
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {selectedCampaign && (
        <Dialog
          open={!!selectedCampaign}
          onOpenChange={(open) => !open && setSelectedCampaign(null)}
        >
          <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle>Update Contribution Status</DialogTitle>
              <DialogDescription>For campaign: &ldquo;{selectedCampaign.title}&rdquo;</DialogDescription>
            </DialogHeader>
            <div className="py-3 space-y-4">
              <div className="space-y-2">
                <Label>My Payment Status</Label>
                <RadioGroup
                  value={currentStatus}
                  onValueChange={(value: 'paid' | 'not_paid' | 'pending') => setCurrentStatus(value)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="paid" id="paid" />
                    <Label htmlFor="paid">Paid</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="not_paid" id="not_paid" />
                    <Label htmlFor="not_paid">Not Paid</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks (Optional)</Label>
                <Textarea
                  id="remarks"
                  value={currentRemarks}
                  onChange={(e) => setCurrentRemarks(e.target.value)}
                  placeholder="e.g., Paid via UPI / cash to coordinator."
                />
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleStatusUpdate} disabled={isSaving}>
                {isSaving ? <SimpleRotatingSpinner className="h-4 w-4" /> : 'Save Status'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

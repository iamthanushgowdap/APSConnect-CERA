"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Report, ReportRecipientType, Branch, Semester, UserProfile } from '@/types';
import { ShieldCheck, AlertTriangle, ArrowLeft, Send, MessageSquareWarning } from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import ParticleBackground from '@/components/ui/particle-background';

const MAX_REPORT_LENGTH = 2000;

const reportSchema = z.object({
  recipientType: z.enum(['faculty', 'admin'], {
    required_error: 'Please select a recipient.',
  }) as z.ZodSchema<ReportRecipientType>,
  recipient_uid: z.string().optional(),
  reportContent: z
    .string()
    .min(20, 'Report must be at least 20 characters.')
    .max(MAX_REPORT_LENGTH, `Report cannot exceed ${MAX_REPORT_LENGTH} characters.`),
});

type ReportFormValues = z.infer<typeof reportSchema>;

export default function ReportConcernPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [pageLoading, setPageLoading] = useState(true);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [studentContext, setStudentContext] = useState<{ branch?: Branch; semester?: Semester }>({});
  const [recipientOptions, setRecipientOptions] = useState<UserProfile[]>([]);
  const [loadingRecipients, setLoadingRecipients] = useState(false);

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      recipientType: undefined,
      reportContent: '',
    },
  });

  const reportContentValue = form.watch('reportContent') || '';

  const fetchRecipients = useCallback(
    async (type: ReportRecipientType) => {
      setLoadingRecipients(true);
      try {
        const { data, error } = await supabase
          .from('user_profiles')
          .select('id, full_name, email, role, branch, semester, assigned_branches, assigned_semesters')
          .eq('is_approved', true)
          .eq('role', type);

        if (error) throw error;

        let filteredData = data || [];
        if (type === 'faculty' && studentContext.branch && studentContext.semester) {
          filteredData = filteredData.filter((faculty) => {
            const hasBranch =
              !faculty.assigned_branches ||
              faculty.assigned_branches.length === 0 ||
              faculty.assigned_branches.includes(studentContext.branch);
            const hasSemester =
              !faculty.assigned_semesters ||
              faculty.assigned_semesters.length === 0 ||
              faculty.assigned_semesters.includes(studentContext.semester);
            return hasBranch && hasSemester;
          });
        }

        setRecipientOptions(
          filteredData.map((profile) => ({
            id: profile.id,
            email: profile.email,
            full_name: profile.full_name,
            role: profile.role,
            branch: profile.branch,
            semester: profile.semester,
            assigned_branches: profile.assigned_branches,
            assigned_semesters: profile.assigned_semesters,
            created_at: '',
            updated_at: '',
            is_approved: true,
            display_name: profile.full_name,
          }))
        );
      } catch (error) {
        console.error('Error fetching recipients:', error);
        setRecipientOptions([]);
      } finally {
        setLoadingRecipients(false);
      }
    },
    [studentContext.branch, studentContext.semester]
  );

  const handleRecipientTypeChange = (value: ReportRecipientType) => {
    form.setValue('recipientType', value, { shouldValidate: true });
    form.setValue('recipient_uid', undefined);
    if (value) {
      void fetchRecipients(value);
    } else {
      setRecipientOptions([]);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
    } else if (user.role !== 'student' && user.role !== 'pending') {
      router.push('/dashboard');
    } else {
      setStudentContext({ branch: user.branch, semester: user.semester });
      setPageLoading(false);
    }
  }, [user, authLoading, router]);

  async function onSubmit(data: ReportFormValues) {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to submit a report.',
        variant: 'destructive',
      });
      return;
    }
    setFormSubmitting(true);
    try {
      const recipient = recipientOptions.find((r) => r.id === data.recipient_uid);
      const newReport: Report = {
        id: crypto.randomUUID(),
        recipientType: data.recipientType,
        recipient_uid: data.recipient_uid,
        recipient_name: recipient?.full_name || recipient?.email,
        reportContent: data.reportContent.trim(),
        submittedAt: new Date().toISOString(),
        status: 'new',
        contextBranch: studentContext.branch,
        contextSemester: studentContext.semester,
        submittedByUid: user.uid,
        submittedByName: user.displayName || undefined,
        submittedByUsn: user.usn || undefined,
      };

      const { error } = await supabase.from('reports').insert({
        id: newReport.id,
        recipientType: newReport.recipientType,
        recipient_uid: newReport.recipient_uid,
        recipient_name: newReport.recipient_name,
        reportContent: newReport.reportContent,
        submittedAt: newReport.submittedAt,
        status: newReport.status,
        contextBranch: newReport.contextBranch,
        contextSemester: newReport.contextSemester,
        submittedByUid: newReport.submittedByUid,
        submittedByName: newReport.submittedByName,
        submittedByUsn: newReport.submittedByUsn,
      });

      if (error) throw error;

      // Notify recipient (faculty/admin) about the submitted concern (best-effort)
      try {
        const now = new Date().toISOString();
        if (newReport.recipient_uid) {
          const href = newReport.recipientType === 'admin' ? '/admin/reports' : '/faculty/reports';
          await supabase.from('notifications').insert({
            id: `report-${newReport.id}-${newReport.recipient_uid}`,
            user_id: newReport.recipient_uid,
            type: 'report',
            title: 'New Concern Submitted',
            message: `${newReport.submittedByName || 'A student'} submitted a concern${newReport.contextBranch ? ` (${newReport.contextBranch})` : ''}.`,
            href,
            created_at: now,
            read: false,
          });
        } else {
          const targetRole = newReport.recipientType === 'admin' ? 'admin' : 'faculty';
          const { data: targets } = await supabase
            .from('user_profiles')
            .select('id')
            .eq('role', targetRole);
          if (targets && targets.length > 0) {
            const href = targetRole === 'admin' ? '/admin/reports' : '/faculty/reports';
            await supabase.from('notifications').insert(
              targets.map((t) => ({
                id: `report-${newReport.id}-${t.id}`,
                user_id: t.id,
                type: 'report',
                title: 'New Concern Submitted',
                message: `${newReport.submittedByName || 'A student'} submitted a concern${newReport.contextBranch ? ` (${newReport.contextBranch})` : ''}.`,
                href,
                created_at: now,
                read: false,
              }))
            );
          }
        }
      } catch (notifErr) {
        console.warn('Could not send report notification:', notifErr);
      }

      toast({
        title: 'Report Submitted',
        description: 'Your concern has been submitted. Thank you.',
        duration: 3000,
      });
      form.reset();
      router.push('/student');
    } catch (error) {
      console.error('Error submitting report:', error);
      toast({
        title: 'Submission Failed',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setFormSubmitting(false);
    }
  }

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
              You do not have permission to access this page.
            </p>
            <Link href={user ? '/student' : '/login'}>
              <Button variant="outline" className="mt-6">
                Go Back
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-3 sm:px-6 py-5 sm:py-8 relative overflow-hidden">
      <ParticleBackground />

      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 mb-5 sm:mb-7 relative z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2 sm:gap-3">
            <MessageSquareWarning className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">Report a Concern</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            Share feedback or report issues directly to faculty or administration
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push('/student')}
          aria-label="Back to dashboard"
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
      </div>

      <Card className="w-full shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl rounded-2xl relative z-10">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4 border-b border-border/40">
          <CardTitle className="text-base sm:text-lg">Submission Form</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Your identity (Name &amp; USN) will be visible to the selected recipient so they can
            follow up constructively.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="recipientType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report To</FormLabel>
                      <Select onValueChange={handleRecipientTypeChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Faculty or Admin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="faculty">Faculty (Branch concerns)</SelectItem>
                          <SelectItem value="admin">Administration (College-wide)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="recipient_uid"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specific Recipient (Optional)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={loadingRecipients || recipientOptions.length === 0}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                loadingRecipients
                                  ? 'Loading recipients...'
                                  : recipientOptions.length === 0
                                    ? 'Select recipient type first'
                                    : 'Choose recipient'
                              }
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {recipientOptions.map((recipient) => (
                            <SelectItem key={recipient.id} value={recipient.id}>
                              {recipient.full_name || recipient.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="reportContent"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel>Your Concern / Issue</FormLabel>
                      <span
                        className={`text-[11px] tabular-nums ${
                          reportContentValue.length > MAX_REPORT_LENGTH * 0.9
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {reportContentValue.length}/{MAX_REPORT_LENGTH}
                      </span>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="Clearly describe your concern. Include specific details, dates, or context where possible."
                        rows={7}
                        maxLength={MAX_REPORT_LENGTH}
                        className="resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Minimum 20 characters required.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-start gap-2.5 p-3 sm:p-3.5 bg-amber-50/80 border border-amber-300/70 rounded-xl text-xs text-amber-800 dark:bg-amber-950/30 dark:border-amber-700/60 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  <strong>Please Note:</strong> Your name and USN will be shared with the selected
                  recipient. Misuse of this system may lead to disciplinary action.
                </p>
              </div>

              <Button type="submit" className="w-full h-11" disabled={formSubmitting}>
                {formSubmitting ? (
                  <SimpleRotatingSpinner className="mr-2 h-4 w-4" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {formSubmitting ? 'Submitting...' : 'Submit Report'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

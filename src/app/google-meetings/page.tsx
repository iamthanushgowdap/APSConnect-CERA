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
import { Textarea } from "@/components/ui/textarea";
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
import { defaultBranches, semesters } from "@/types";
import {
  Video,
  Plus,
  ExternalLink,
  Copy,
  Trash2,
  ArrowLeft,
  Calendar,
  Clock,
  PlayCircle,
  User as UserIcon,
} from "lucide-react";
import { format, isValid, parseISO } from "date-fns";

interface MeetingRow {
  id: string;
  title: string;
  description: string | null;
  meet_url: string;
  branch: string | null;
  semester: string | null;
  subject: string | null;
  scheduled_at: string;
  duration_minutes: number;
  recording_url: string | null;
  status: string;
  host_id: string | null;
  host_name: string | null;
}

function isValidGoogleMeetUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" && parsed.hostname === "meet.google.com" && parsed.pathname.length > 1;
  } catch {
    return false;
  }
}

function isSafeHttpsUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getMeetingState(scheduledAt: string, durationMinutes: number) {
  const start = new Date(scheduledAt).getTime();
  const end = start + (durationMinutes || 60) * 60 * 1000;
  const now = Date.now();
  if (Number.isNaN(start)) return { label: "Scheduled", style: "bg-muted text-foreground" };
  if (now >= start && now <= end) {
    return {
      label: "Live Now",
      style: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40",
    };
  }
  if (now < start && start - now <= 30 * 60 * 1000) {
    return {
      label: "Starting Soon",
      style: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40",
    };
  }
  if (now > end) {
    return {
      label: "Completed",
      style: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30",
    };
  }
  return {
    label: "Upcoming",
    style: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  };
}

export default function GoogleMeetingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const isStaff = user?.role === "admin" || user?.role === "faculty";

  const [meetings, setMeetings] = useState<MeetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [branchFilter, setBranchFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [meetUrl, setMeetUrl] = useState("");
  const [branch, setBranch] = useState<string>("ALL");
  const [semester, setSemester] = useState<string>("ALL");
  const [subject, setSubject] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [duration, setDuration] = useState("60");
  const [description, setDescription] = useState("");
  const [recordingUrl, setRecordingUrl] = useState("");

  const loadMeetings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("google_meetings")
        .select("*")
        .order("scheduled_at", { ascending: false });
      if (error) throw error;
      setMeetings((data || []) as MeetingRow[]);
    } catch (err) {
      console.error("Error loading meetings:", err);
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      setLoading(false);
      return;
    }
    void loadMeetings();
  }, [authLoading, user, router, loadMeetings]);

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (branchFilter !== "all" && m.branch && m.branch !== "ALL" && m.branch !== branchFilter) {
        return false;
      }
      if (!isStaff && user?.role === "student") {
        const matchBranch = !m.branch || m.branch === "ALL" || m.branch === user.branch;
        const matchSem = !m.semester || m.semester === "ALL" || m.semester === user.semester;
        return matchBranch && matchSem;
      }
      return true;
    });
  }, [meetings, branchFilter, isStaff, user]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidGoogleMeetUrl(meetUrl)) {
      toast({
        title: "Invalid Google Meet Link",
        description: "Please enter a valid Google Meet URL starting with https://meet.google.com/",
        variant: "destructive",
      });
      return;
    }
    if (recordingUrl.trim() && !isSafeHttpsUrl(recordingUrl)) {
      toast({
        title: "Invalid Recording Link",
        description: "Recording URL must start with https://",
        variant: "destructive",
      });
      return;
    }
    if (!scheduledAt) {
      toast({ title: "Date Required", description: "Please pick a meeting date and time.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from("google_meetings").insert({
        title: title.trim(),
        description: description.trim() || null,
        meet_url: meetUrl.trim(),
        branch: branch === "ALL" ? null : branch,
        semester: semester === "ALL" ? null : semester,
        subject: subject.trim() || null,
        scheduled_at: new Date(scheduledAt).toISOString(),
        duration_minutes: Math.max(15, Number(duration) || 60),
        recording_url: recordingUrl.trim() || null,
        status: "scheduled",
        host_id: user?.uid || null,
        host_name: user?.displayName || user?.email || "Faculty",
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
            action: "meeting_scheduled",
            targetType: "google_meetings",
            targetId: title.trim(),
            summary: `Scheduled Google Meet: ${title.trim()} (${branch} · ${semester})`,
            metadata: { scheduledAt, branch, semester, meet_url: meetUrl.trim() },
          }),
        });
      } catch {}

      toast({ title: "Meeting Scheduled", description: "Google Meet session has been published." });
      setTitle("");
      setMeetUrl("");
      setSubject("");
      setDescription("");
      setRecordingUrl("");
      setScheduledAt("");
      setDialogOpen(false);
      await loadMeetings();
    } catch (err: any) {
      toast({ title: "Failed", description: err?.message || "Could not schedule meeting.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link Copied", description: "Google Meet link copied to clipboard." });
    } catch {
      toast({ title: "Copy Failed", description: "Could not copy link.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("google_meetings").delete().eq("id", id);
      if (error) throw error;
      setMeetings((prev) => prev.filter((m) => m.id !== id));
      toast({ title: "Removed", description: "Meeting has been deleted." });
    } catch {
      toast({ title: "Error", description: "Could not delete meeting.", variant: "destructive" });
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
    <div className="container mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Video className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Google Meet Classes</h1>
            <p className="text-sm text-muted-foreground">
              Online classes, doubt-clearing sessions, and webinars hosted exclusively on Google Meet.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isStaff && (
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1.5" />
              Schedule Meet
            </Button>
          )}
          <Button variant="outline" size="icon" asChild aria-label="Back">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {isStaff && (
        <div className="flex items-center gap-2">
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {defaultBranches.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {filtered.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {isStaff
              ? "No Google Meet sessions scheduled yet. Click “Schedule Meet” to publish one."
              : "No upcoming Google Meet sessions for your branch and semester."}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((m) => {
            const state = getMeetingState(m.scheduled_at, m.duration_minutes);
            const parsed = parseISO(m.scheduled_at);
            const dateStr = isValid(parsed) ? format(parsed, "EEE, dd MMM yyyy · hh:mm a") : m.scheduled_at;
            return (
              <Card key={m.id} className="rounded-2xl shadow-md flex flex-col">
                <CardHeader className="pb-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className={`text-[11px] font-medium ${state.style}`}>
                        {state.label}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px]">
                        {m.branch || "All Branches"} · {m.semester || "All Sem"}
                      </Badge>
                    </div>
                    {isStaff && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => void handleDelete(m.id)}
                        aria-label="Delete meeting"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <CardTitle className="text-base sm:text-lg leading-snug">{m.title}</CardTitle>
                  {m.subject && <CardDescription>{m.subject}</CardDescription>}
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-3 text-sm">
                  {m.description && (
                    <p className="text-xs sm:text-sm text-muted-foreground">{m.description}</p>
                  )}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      {dateStr}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {m.duration_minutes || 60} mins
                    </p>
                    <p className="flex items-center gap-1.5">
                      <UserIcon className="h-3.5 w-3.5 shrink-0" />
                      Host: {m.host_name || "Faculty"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-auto pt-2">
                    {isValidGoogleMeetUrl(m.meet_url) ? (
                      <Button size="sm" asChild className="flex-1 sm:flex-none">
                        <a href={m.meet_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-1.5" />
                          Join Google Meet
                        </a>
                      </Button>
                    ) : (
                      <Button size="sm" disabled className="flex-1 sm:flex-none">
                        Invalid Meet Link
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => void handleCopy(m.meet_url)}>
                      <Copy className="h-4 w-4 mr-1.5" />
                      Copy Link
                    </Button>
                    {isSafeHttpsUrl(m.recording_url) && (
                      <Button size="sm" variant="secondary" asChild>
                        <a href={m.recording_url!} target="_blank" rel="noopener noreferrer">
                          <PlayCircle className="h-4 w-4 mr-1.5" />
                          Recording
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Schedule Google Meet Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Schedule Google Meet Session</DialogTitle>
            <DialogDescription>
              Only verified <strong>meet.google.com</strong> links are accepted.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSchedule} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Session Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., DBMS Module 3 Doubt Clearing" required />
            </div>
            <div className="space-y-1.5">
              <Label>Google Meet URL</Label>
              <Input value={meetUrl} onChange={(e) => setMeetUrl(e.target.value)} placeholder="https://meet.google.com/abc-defg-hij" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Branch</Label>
                <Select value={branch} onValueChange={setBranch}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Branches</SelectItem>
                    {defaultBranches.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Semester</Label>
                <Select value={semester} onValueChange={setSemester}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Semesters</SelectItem>
                    {semesters.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date &amp; Time</Label>
                <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Duration (mins)</Label>
                <Input type="number" min="15" max="300" value={duration} onChange={(e) => setDuration(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Subject (Optional)</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g., Database Management Systems" />
            </div>
            <div className="space-y-1.5">
              <Label>Description (Optional)</Label>
              <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Agenda or instructions for students..." />
            </div>
            <div className="space-y-1.5">
              <Label>Recording URL (Optional)</Label>
              <Input value={recordingUrl} onChange={(e) => setRecordingUrl(e.target.value)} placeholder="https://drive.google.com/..." />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Scheduling..." : "Publish Meeting"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useAuth, User } from "@/components/auth-provider";
import { SemesterNoticeBanner } from "@/components/student/SemesterNoticeBanner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ShieldCheck,
  BookOpen,
  CalendarClock,
  Calendar,
  MessageSquareWarning,
  ArrowRight,
  Sparkles,
  BookMarked,
  UserCheck,
  CreditCard,
  Users as UsersIcon,
  Briefcase,
  GraduationCap,
  HandCoins,
  Bot,
  Search,
  AlertTriangle,
  Clock,
  X,
} from "lucide-react";
import type { UserProfile, Semester } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { SimpleRotatingSpinner, DefaultSpinner } from "@/components/ui/loading-spinners";
import { DownloadAppSection } from "@/components/layout/download-app-section";
import ChatbotButton from "@/components/ui/chatbot-button";
import { EventsPreview } from "@/components/dashboard/EventsPreview";
import WaveBackground from "@/components/ui/wave-background";
import { TextRotate } from "@/components/ui/text-rotate";

interface ToolItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  link: string;
  actionText: string;
  keywords: string;
}

const ALL_TOOLS: ToolItem[] = [
  {
    title: "CERA AI Assistant",
    description:
      "Get instant answers to your academic queries, attendance, fees, and timetable.",
    icon: <Bot className="h-6 w-6 text-violet-600 dark:text-violet-400" />,
    iconBg: "bg-violet-500/10",
    link: "/cera",
    actionText: "Chat with CERA",
    keywords: "ai assistant chatbot help query",
  },
  {
    title: "Campus Events",
    description:
      "Discover and participate in upcoming campus events and activities.",
    icon: <Calendar className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
    iconBg: "bg-rose-500/10",
    link: "/events",
    actionText: "View Events",
    keywords: "fest workshop seminar activities",
  },
  {
    title: "My Attendance",
    description:
      "View date-wise records, subject-wise, and overall attendance percentage.",
    icon: <UserCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
    iconBg: "bg-blue-500/10",
    link: "/student/attendance",
    actionText: "View Attendance",
    keywords: "present absent percentage",
  },
  {
    title: "View Timetable",
    description:
      "Check your class and lab schedules with day/week views and calendar export.",
    icon: (
      <CalendarClock className="h-6 w-6 text-green-600 dark:text-green-400" />
    ),
    iconBg: "bg-green-500/10",
    link: "/student/timetable",
    actionText: "View Timetable",
    keywords: "schedule classes labs periods",
  },
  {
    title: "Clubs & Groups",
    description: "Access official and student chat groups for your class.",
    icon: (
      <UsersIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
    ),
    iconBg: "bg-purple-500/10",
    link: "/clubs",
    actionText: "View Groups",
    keywords: "chat messages community club",
  },
  {
    title: "Assignments",
    description: "View and download assignments posted by your faculty.",
    icon: (
      <BookMarked className="h-6 w-6 text-orange-600 dark:text-orange-400" />
    ),
    iconBg: "bg-orange-500/10",
    link: "/student/assignments",
    actionText: "View Assignments",
    keywords: "homework tasks deadlines",
  },
  {
    title: "My Fee Details",
    description:
      "Check your semester-wise fee payment status, receipts, and due dates.",
    icon: (
      <CreditCard className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
    ),
    iconBg: "bg-emerald-500/10",
    link: "/student/fee-details",
    actionText: "View Fees",
    keywords: "payment tuition dues receipt",
  },
  {
    title: "Study Materials",
    description:
      "Access notes, presentations, and resources shared by faculty.",
    icon: <BookOpen className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
    iconBg: "bg-indigo-500/10",
    link: "/student/study-materials",
    actionText: "View Materials",
    keywords: "notes pdf slides syllabus",
  },
  {
    title: "Fundraising",
    description: "View and contribute to active campus fundraising campaigns.",
    icon: <HandCoins className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
    iconBg: "bg-amber-500/10",
    link: "/student/fundraising",
    actionText: "View Campaigns",
    keywords: "donate contribution charity",
  },
  {
    title: "Report a Concern",
    description:
      "Submit anonymous feedback or report issues to faculty and admin.",
    icon: (
      <MessageSquareWarning className="h-6 w-6 text-red-600 dark:text-red-400" />
    ),
    iconBg: "bg-red-500/10",
    link: "/student/report-concern",
    actionText: "Submit Report",
    keywords: "complaint feedback anonymous issue",
  },
  {
    title: "Alumni & Placements",
    description: "Connect with alumni and explore career opportunities.",
    icon: <Briefcase className="h-6 w-6 text-teal-600 dark:text-teal-400" />,
    iconBg: "bg-teal-500/10",
    link: "/student/jobs",
    actionText: "Browse Jobs",
    keywords: "jobs internship career placement",
  },
  {
    title: "Coming Soon",
    description:
      "Explore upcoming features like campus map, skill building, and more.",
    icon: <Sparkles className="h-6 w-6 text-pink-600 dark:text-pink-400" />,
    iconBg: "bg-pink-500/10",
    link: "/coming-soon",
    actionText: "Explore Features",
    keywords: "library map grades polls",
  },
];

export default function StudentDashboardPage() {
  const { user: authUser, isLoading: authLoading } = useAuth();
  const [studentUser, setStudentUser] = useState<User | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [siteSettings, setSiteSettings] = useState<{
    enablealumnitransition?: boolean;
  } | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isAlumniDialogOpen, setIsAlumniDialogOpen] = useState(false);
  const [graduationYear, setGraduationYear] = useState(String(new Date().getFullYear()));
  const [placementCompany, setPlacementCompany] = useState("");
  const [placementJobTitle, setPlacementJobTitle] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [referralInfo, setReferralInfo] = useState("");
  const [semesterNotice, setSemesterNotice] = useState<{
    fromSemester: string | null;
    toSemester: string | null;
    message: string;
    updatedAt: string | null;
  } | null>(null);
  const { toast } = useToast();

  const fetchStudentData = useCallback(async () => {
    if (authLoading) return;
    if (!authUser) {
      return;
    }

    const userProfileKey = `apsconnect_user_${authUser.uid}`;
    const profileStr =
      typeof window !== "undefined"
        ? localStorage.getItem(userProfileKey)
        : null;
    let latestUser: User | null = null;

    try {
      const { data: dbProfile, error } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", authUser.uid)
        .maybeSingle();

      if (!error && dbProfile) {
        if (typeof window !== "undefined") {
          localStorage.setItem(userProfileKey, JSON.stringify(dbProfile));
        }

        latestUser = {
          ...authUser,
          displayName: dbProfile.display_name || dbProfile.full_name || null,
          role: dbProfile.role,
          branch: dbProfile.branch || dbProfile.department,
          semester: dbProfile.semester || dbProfile.year_of_study?.toString(),
          usn: dbProfile.usn || dbProfile.student_id,
          rejectionReason: dbProfile.rejection_reason,
          is_approved: dbProfile.is_approved,
        };

        if (
          dbProfile.semester_notice_message &&
          dbProfile.semester_notice_dismissed !== true
        ) {
          setSemesterNotice({
            fromSemester: dbProfile.semester_notice_from || null,
            toSemester: dbProfile.semester || null,
            message: dbProfile.semester_notice_message,
            updatedAt: dbProfile.semester_notice_at || null,
          });
        } else {
          setSemesterNotice(null);
        }
      }
    } catch (dbError) {
      console.error("Failed to fetch fresh profile from database:", dbError);
    }

    if (!latestUser && profileStr) {
      try {
        const fullProfile = JSON.parse(profileStr) as UserProfile;
        latestUser = {
          ...authUser,
          displayName: fullProfile.full_name || null,
          role: fullProfile.role,
          branch: fullProfile.branch,
          semester: fullProfile.semester as Semester,
          usn: fullProfile.usn || fullProfile.student_id,
          rejectionReason: fullProfile.rejection_reason,
          is_approved: fullProfile.is_approved,
        };
      } catch {
        // Ignore corrupted cache
      }
    }

    setStudentUser(latestUser || authUser);
    setPageLoading(false);
  }, [authUser]);

  useEffect(() => {
    if (authLoading) return;
    if (!authUser) {
      window.location.assign("/login");
      return;
    }
    fetchStudentData();
  }, [authLoading, authUser, fetchStudentData]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.key === `apsconnect_user_${authUser?.uid}` ||
        event.key === "apsconnect_posts"
      ) {
        fetchStudentData();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [authUser?.uid, fetchStudentData]);

  useEffect(() => {
    const loadSiteSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("site_settings")
          .select("enablealumnitransition")
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          setSiteSettings(data);
        }
      } catch (error) {
        console.error("Error loading site settings:", error);
      }
    };
    loadSiteSettings();
  }, []);

  const handleAlumniTransition = async () => {
    if (!authUser?.uid) return;
    setIsTransitioning(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const res = await fetch("/api/student/transition-to-alumni", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          graduationYear,
          placementCompany,
          placementJobTitle,
          linkedinUrl,
          referralInfo,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast({
          title: "Transition Failed",
          description:
            data?.error || "Failed to switch to alumni status. Please try again.",
          variant: "destructive",
        });
        return;
      }

      const userProfileKey = `apsconnect_user_${authUser.uid}`;
      try {
        localStorage.removeItem(userProfileKey);
      } catch {
        // Ignore storage errors
      }

      setIsAlumniDialogOpen(false);
      toast({
        title: "Welcome to Alumni Network!",
        description:
          "Your account has been transitioned to alumni status. Redirecting to the Alumni Portal...",
      });
      window.location.assign("/alumni");
    } catch {
      toast({
        title: "Transition Failed",
        description: "An unexpected error occurred. Please contact support.",
        variant: "destructive",
      });
    } finally {
      setIsTransitioning(false);
    }
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_TOOLS;
    return ALL_TOOLS.filter(
      (tool) =>
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.includes(q)
    );
  }, [searchQuery]);

  if (pageLoading || authLoading || !authUser || !studentUser) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-8 flex flex-col justify-center items-center min-h-[calc(100vh-10rem)] gap-3">
        <DefaultSpinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  const isPendingApproval =
    !studentUser.is_approved &&
    studentUser.role === "pending" &&
    !studentUser.rejectionReason;
  const isRejected = !!studentUser.rejectionReason;
  const isApprovedStudent = studentUser.role === "student";
  const isFinalSemesterStudent =
    studentUser.role === "student" && studentUser.semester === "8th Sem";
  const showAlumniTransition =
    isFinalSemesterStudent && siteSettings?.enablealumnitransition;

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 space-y-6 sm:space-y-8 relative overflow-hidden max-w-7xl">
      <WaveBackground />

      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary flex items-center gap-2.5">
            <span className="truncate">Student Dashboard</span>
            {isApprovedStudent && (
              <span
                className="inline-flex shrink-0 items-center justify-center w-6 h-6 text-green-800 bg-green-100 rounded-full dark:bg-green-900/40 dark:text-green-400"
                title="Verified Student"
              >
                <svg
                  className="w-3.5 h-3.5"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill="currentColor"
                    d="m18.774 8.245-.892-.893a1.5 1.5 0 0 1-.437-1.052V5.036a2.484 2.484 0 0 0-2.48-2.48H13.7a1.5 1.5 0 0 1-1.052-.438l-.893-.892a2.484 2.484 0 0 0-3.51 0l-.893.892a1.5 1.5 0 0 1-1.052.437H5.036a2.484 2.484 0 0 0-2.48 2.481V6.3a1.5 1.5 0 0 1-.438 1.052l-.892.893a2.484 2.484 0 0 0 0 3.51l.892.893a1.5 1.5 0 0 1 .437 1.052v1.264a2.484 2.484 0 0 0 2.481 2.481H6.3a1.5 1.5 0 0 1 1.052.437l.893.892a2.484 2.484 0 0 0 3.51 0l.893-.892a1.5 1.5 0 0 1 1.052-.437h1.264a2.484 2.484 0 0 0 2.481-2.48V13.7a1.5 1.5 0 0 1 .437-1.052l.892-.893a2.484 2.484 0 0 0 0-3.51Z"
                  />
                  <path
                    fill="#fff"
                    d="M8 13a1 1 0 0 1-.707-.293l-2-2a1 1 0 1 1 1.414-1.414l1.42 1.42 5.318-3.545a1 1 0 0 1 1.11 1.664l-6 4A1 1 0 0 1 8 13Z"
                  />
                </svg>
                <span className="sr-only">Verified Student</span>
              </span>
            )}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-muted-foreground mt-1 break-words">
            Welcome, {studentUser.displayName || studentUser.email}! Access your
            academic resources and tools.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge variant="secondary" className="text-xs sm:text-sm font-medium">
              Branch: {studentUser.branch || "Not Assigned"}
            </Badge>
            <Badge variant="secondary" className="text-xs sm:text-sm font-medium">
              Semester: {studentUser.semester || "Not Specified"}
            </Badge>
            {studentUser.usn && (
              <Badge variant="outline" className="text-xs sm:text-sm font-mono">
                {studentUser.usn}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex-shrink-0">
          <TextRotate
            texts={[
              "Explore Features",
              "Study Smart",
              "Achieve Goals",
              "Learn Daily",
              "Stay Focused",
            ]}
            mainClassName="px-3.5 py-1.5 bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 rounded-lg overflow-hidden justify-center shadow-md text-xs sm:text-sm font-medium"
            staggerFrom={"last"}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-120%" }}
            staggerDuration={0.025}
            splitLevelClassName="overflow-hidden pb-0.5"
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            rotationInterval={3000}
          />
        </div>
      </header>

      {/* Persistent Semester Updated Notice (stays until student clears it) */}
      {semesterNotice && (
        <SemesterNoticeBanner
          fromSemester={semesterNotice.fromSemester}
          toSemester={semesterNotice.toSemester}
          message={semesterNotice.message}
          updatedAt={semesterNotice.updatedAt}
          onDismissed={() => setSemesterNotice(null)}
        />
      )}

      {/* Account Status Banners */}
      {isPendingApproval && (
        <Card className="relative z-10 border-amber-500/40 bg-amber-50/80 dark:bg-amber-950/30">
          <CardContent className="p-4 flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-semibold text-sm sm:text-base text-amber-900 dark:text-amber-200">
                Account Pending Approval
              </p>
              <p className="text-xs sm:text-sm text-amber-800/80 dark:text-amber-300/80">
                Your profile is awaiting verification by faculty or admin. Some
                actions may remain restricted until approved.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {isRejected && (
        <Card className="relative z-10 border-destructive/40 bg-destructive/10">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-semibold text-sm sm:text-base text-destructive">
                Account Needs Attention
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Reason: {studentUser.rejectionReason}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {showAlumniTransition && (
        <Card className="relative z-10 border-teal-500/40 bg-teal-50/80 dark:bg-teal-950/30">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <GraduationCap className="h-6 w-6 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-semibold text-sm sm:text-base text-teal-900 dark:text-teal-100">
                  Graduating? Join the Alumni Network
                </p>
                <p className="text-xs sm:text-sm text-teal-800/80 dark:text-teal-300/80">
                  Transition your account to alumni status to mentor juniors and
                  post job referrals.
                </p>
              </div>
            </div>
            <Button
              onClick={() => setIsAlumniDialogOpen(true)}
              disabled={isTransitioning}
              className="w-full sm:w-auto shrink-0 bg-teal-600 hover:bg-teal-700 text-white"
            >
              Switch to Alumni
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Alumni Transition Confirmation Dialog */}
      <Dialog open={isAlumniDialogOpen} onOpenChange={setIsAlumniDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-teal-600" />
              Switch to Alumni Account
            </DialogTitle>
            <DialogDescription>
              Confirming will permanently move your account from the Student
              Dashboard to the Alumni Portal. Your past records remain preserved,
              but student-only tools (attendance, assignments, fees) will no
              longer be accessible.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="alumni-grad-year">Graduation Year</Label>
                <Input
                  id="alumni-grad-year"
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="e.g., 2026"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="alumni-company">Company (Optional)</Label>
                <Input
                  id="alumni-company"
                  value={placementCompany}
                  onChange={(e) => setPlacementCompany(e.target.value)}
                  placeholder="e.g., Google"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="alumni-job-title">Job Title (Optional)</Label>
                <Input
                  id="alumni-job-title"
                  value={placementJobTitle}
                  onChange={(e) => setPlacementJobTitle(e.target.value)}
                  placeholder="e.g., Software Engineer"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="alumni-linkedin">LinkedIn URL (Optional)</Label>
                <Input
                  id="alumni-linkedin"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="alumni-referral">Referral Info (Optional)</Label>
              <Textarea
                id="alumni-referral"
                rows={2}
                value={referralInfo}
                onChange={(e) => setReferralInfo(e.target.value)}
                placeholder="How can juniors reach you for referrals or mentorship?"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAlumniDialogOpen(false)}
              disabled={isTransitioning}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAlumniTransition}
              disabled={isTransitioning}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              {isTransitioning ? "Switching..." : "Confirm & Switch to Alumni"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Events Preview */}
      <div className="relative z-10">
        <EventsPreview
          user={{
            uid: studentUser.uid,
            role: studentUser.role,
            branch: studentUser.branch,
            semester: studentUser.semester,
          }}
        />
      </div>

      {/* Academic Tools Grid */}
      <Card className="shadow-xl rounded-xl border border-border/70 relative z-10 bg-background/85 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                Academic Tools
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Showing {filteredTools.length} of {ALL_TOOLS.length} tools
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools..."
                className="pl-9 pr-8 h-9 text-sm"
                aria-label="Search academic tools"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTools.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <p className="text-sm">No tools match &ldquo;{searchQuery}&rdquo;.</p>
              <Button
                variant="link"
                size="sm"
                onClick={() => setSearchQuery("")}
                className="mt-1"
              >
                Clear search
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredTools.map((tool) => (
                <StyledActionCard
                  key={tool.title}
                  tool={tool}
                  disabled={!isApprovedStudent && !isPendingApproval}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <DownloadAppSection />
      <ChatbotButton />
    </div>
  );
}

function StyledActionCard({
  tool,
  disabled = false,
}: {
  tool: ToolItem;
  disabled?: boolean;
}) {
  return (
    <Card
      className={`group border border-border/60 bg-card/80 backdrop-blur-md transition-all duration-200 flex flex-col rounded-xl hover:shadow-lg hover:border-primary/40 ${
        disabled ? "opacity-60 pointer-events-none" : ""
      }`}
    >
      <CardHeader className="pb-3 pt-4 px-4 sm:px-5">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              disabled ? "bg-muted" : tool.iconBg
            }`}
          >
            {tool.icon}
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base sm:text-lg font-semibold text-foreground leading-snug">
              {tool.title}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm mt-1 text-muted-foreground line-clamp-2">
              {tool.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-end mt-auto px-4 sm:px-5 pb-4">
        <Link
          href={disabled ? "#" : (tool.link as any)}
          className={`w-full ${disabled ? "pointer-events-none" : ""}`}
        >
          <Button
            className="w-full h-9 sm:h-10 text-xs sm:text-sm rounded-lg"
            disabled={disabled}
          >
            {tool.actionText}
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

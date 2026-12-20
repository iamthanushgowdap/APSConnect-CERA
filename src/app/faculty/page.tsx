"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  UserCircle,
  ShieldCheck,
  ArrowRight,
  CalendarClock,
  Calendar,
  BookOpen,
  Sparkles,
  BookMarked,
  UserCheck,
  CreditCard,
  HandCoins,
  MessageSquareWarning,
  Search,
  X,
} from "lucide-react";
import { useAuth, User } from "@/components/auth-provider";
import { DownloadAppSection } from "@/components/layout/download-app-section";
import { SimpleRotatingSpinner } from "@/components/ui/loading-spinners";
import WaveBackground from "@/components/ui/wave-background";
import ChatbotButton from "@/components/ui/chatbot-button";
import { EventsPreview } from "@/components/dashboard/EventsPreview";

interface ToolItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  link: string;
  actionText: string;
  keywords: string;
}

const FACULTY_TOOLS: ToolItem[] = [
  {
    title: "Manage Students",
    description:
      "View, approve, and manage student accounts within your assigned branches.",
    icon: <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
    iconBg: "bg-blue-500/10",
    link: "/faculty/user-management",
    actionText: "Manage Students",
    keywords: "users approve students branch",
  },
  {
    title: "Campus Events",
    description:
      "Discover and participate in upcoming campus events and activities.",
    icon: <Calendar className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
    iconBg: "bg-rose-500/10",
    link: "/events",
    actionText: "View Events",
    keywords: "fest workshop seminar",
  },
  {
    title: "View Timetables",
    description: "View class schedules for your assigned branches.",
    icon: (
      <CalendarClock className="h-6 w-6 text-green-600 dark:text-green-400" />
    ),
    iconBg: "bg-green-500/10",
    link: "/faculty/timetables",
    actionText: "View Timetables",
    keywords: "schedule classes labs",
  },
  {
    title: "Assignments",
    description: "Create, edit, and manage assignments for your classes.",
    icon: (
      <BookMarked className="h-6 w-6 text-orange-600 dark:text-orange-400" />
    ),
    iconBg: "bg-orange-500/10",
    link: "/faculty/assignments",
    actionText: "Manage Assignments",
    keywords: "homework tasks deadlines",
  },
  {
    title: "Mark Attendance",
    description:
      "Take daily attendance for your assigned subjects and classes.",
    icon: (
      <UserCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
    ),
    iconBg: "bg-indigo-500/10",
    link: "/faculty/attendance",
    actionText: "Take Attendance",
    keywords: "present absent roll call",
  },
  {
    title: "View Reports",
    description:
      "Review and respond to student reports and concerns addressed to you.",
    icon: (
      <MessageSquareWarning className="h-6 w-6 text-red-600 dark:text-red-400" />
    ),
    iconBg: "bg-red-500/10",
    link: "/faculty/reports",
    actionText: "View Reports",
    keywords: "concerns feedback complaints",
  },
  {
    title: "Track Fee Status",
    description:
      "View fee payment status for students in your assigned branches.",
    icon: (
      <CreditCard className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
    ),
    iconBg: "bg-emerald-500/10",
    link: "/faculty/fee-management",
    actionText: "Track Fees",
    keywords: "payment dues tuition",
  },
  {
    title: "Fundraising",
    description: "Create and manage fundraising campaigns for your students.",
    icon: <HandCoins className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
    iconBg: "bg-amber-500/10",
    link: "/faculty/fundraising",
    actionText: "Manage Campaigns",
    keywords: "donate charity campaign",
  },
  {
    title: "Study Materials",
    description: "Upload and manage study materials for your branches.",
    icon: (
      <BookOpen className="h-6 w-6 text-purple-600 dark:text-purple-400" />
    ),
    iconBg: "bg-purple-500/10",
    link: "/faculty/study-materials",
    actionText: "Manage Materials",
    keywords: "notes pdf slides syllabus",
  },
  {
    title: "My Profile",
    description: "View and edit your faculty profile details.",
    icon: <UserCircle className="h-6 w-6 text-teal-600 dark:text-teal-400" />,
    iconBg: "bg-teal-500/10",
    link: "/profile/settings",
    actionText: "View Profile",
    keywords: "settings account password",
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

export default function FacultyDashboardPage() {
  const router = useRouter();
  const { user: authUser, isLoading: authLoading } = useAuth();
  const [facultyUser, setFacultyUser] = useState<User | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!authLoading) {
      if (authUser && authUser.role === "faculty") {
        setFacultyUser(authUser);
      } else if (authUser && authUser.role !== "faculty") {
        router.push("/dashboard");
      } else if (!authUser) {
        router.push("/login");
      }
      setPageLoading(false);
    }
  }, [authUser, authLoading, router]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FACULTY_TOOLS;
    return FACULTY_TOOLS.filter(
      (tool) =>
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.includes(q)
    );
  }, [searchQuery]);

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-8 flex justify-center items-center min-h-[60vh]">
        <SimpleRotatingSpinner className="h-10 w-10 text-primary" />
      </div>
    );
  }

  if (!facultyUser) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-8 text-center">
        <Card className="max-w-md mx-auto shadow-2xl border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive text-xl sm:text-2xl">
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-14 w-14 text-destructive mx-auto mb-4" />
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

  const assignedBranches = facultyUser.assignedBranches || [];

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl space-y-6 sm:space-y-8 relative overflow-hidden">
      <WaveBackground />

      <header className="relative z-10 space-y-2">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary flex items-center gap-2.5">
          <span>Faculty Dashboard</span>
          <span
            className="inline-flex shrink-0 items-center justify-center w-6 h-6 text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900/40 dark:text-blue-400"
            title="Verified Faculty"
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
            <span className="sr-only">Verified Faculty</span>
          </span>
        </h1>
        <p className="text-sm sm:text-base lg:text-lg text-muted-foreground break-words">
          Welcome, {facultyUser.displayName || facultyUser.email}! Manage your
          students, classes, and resources.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs sm:text-sm text-muted-foreground">
            Assigned Branches:
          </span>
          {assignedBranches.length > 0 ? (
            assignedBranches.map((branch) => (
              <Badge key={branch} variant="secondary" className="text-xs">
                {branch}
              </Badge>
            ))
          ) : (
            <Badge variant="outline" className="text-xs">
              Not Assigned
            </Badge>
          )}
        </div>
      </header>

      <div className="relative z-10">
        <EventsPreview
          user={{
            uid: facultyUser.uid,
            role: facultyUser.role,
            branch: undefined,
            semester: undefined,
          }}
        />
      </div>

      <Card className="shadow-xl rounded-xl border border-border/70 relative z-10 bg-background/85 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                Key Actions
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Showing {filteredTools.length} of {FACULTY_TOOLS.length} tools
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools..."
                className="pl-9 pr-8 h-9 text-sm"
                aria-label="Search faculty tools"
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
                <Card
                  key={tool.title}
                  className="group border border-border/60 bg-card/80 backdrop-blur-md transition-all duration-200 flex flex-col rounded-xl hover:shadow-lg hover:border-primary/40"
                >
                  <CardHeader className="pb-3 pt-4 px-4 sm:px-5">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className={`p-2.5 rounded-xl shrink-0 ${tool.iconBg}`}>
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
                    <Link href={tool.link as any} className="w-full">
                      <Button className="w-full h-9 sm:h-10 text-xs sm:text-sm rounded-lg">
                        {tool.actionText}
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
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

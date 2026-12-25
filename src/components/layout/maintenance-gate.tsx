"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Wrench,
  Bot,
  RefreshCw,
  LogOut,
  Home,
  Loader2,
  LifeBuoy,
  Clock,
} from "lucide-react";
import {
  DEFAULT_MAINTENANCE_SETTINGS,
  MaintenanceSettings,
  formatCountdown,
  getActiveMaintenanceFlags,
  normalizeMaintenanceSettings,
} from "@/lib/maintenance";

export type MaintenanceScope = "student" | "faculty" | "alumni" | "cera";

const PUBLIC_EXACT_PATHS = new Set(["/"]);
const PUBLIC_PREFIX_PATHS = [
  "/departments",
  "/naac",
  "/apsconnect",
  "/privacy",
  "/terms",
  "/coming-soon",
  "/support",
  "/student/report-concern",
  "/login",
  "/register",
  "/forgot-password",
];

function isPublicOrAllowedPath(pathname: string | null): boolean {
  if (!pathname) return true;
  if (PUBLIC_EXACT_PATHS.has(pathname)) return true;
  return PUBLIC_PREFIX_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const SCOPE_META: Record<
  MaintenanceScope,
  { title: string; badge: string; defaultMessage: string }
> = {
  student: {
    title: "Student Portal Under Maintenance",
    badge: "Students Paused",
    defaultMessage:
      "The student portal is temporarily paused for scheduled maintenance. Please check back shortly.",
  },
  faculty: {
    title: "Faculty Portal Under Maintenance",
    badge: "Faculty Paused",
    defaultMessage:
      "The faculty portal is temporarily paused for scheduled maintenance. Please check back shortly.",
  },
  alumni: {
    title: "Alumni Portal Under Maintenance",
    badge: "Alumni Paused",
    defaultMessage:
      "The alumni portal is temporarily paused for scheduled maintenance. Please check back shortly.",
  },
  cera: {
    title: "CERA AI Under Maintenance",
    badge: "CERA Paused for Students",
    defaultMessage:
      "CERA AI is temporarily unavailable for students while we perform updates. All other portal features remain available.",
  },
};

export function GlobalMaintenanceGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [settings, setSettings] = useState<MaintenanceSettings>(
    DEFAULT_MAINTENANCE_SETTINGS
  );
  const [checking, setChecking] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const loadFlags = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select(
          "maintenance_students, maintenance_faculty, maintenance_alumni, maintenance_cera_students, maintenance_message, maintenance_until"
        )
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setSettings(normalizeMaintenanceSettings(data));
      }
    } catch {
      // Fail open on transient network error so legitimate users aren't falsely locked out
    }
  }, []);

  useEffect(() => {
    void loadFlags();

    const channel = supabase
      .channel("global-maintenance-gate")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_settings" },
        () => {
          void loadFlags();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadFlags]);

  // Live 1-second tick only while maintenance_until is set so countdown updates & auto-unlocks
  useEffect(() => {
    if (!settings.maintenance_until) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.maintenance_until]);

  const handleRecheck = async () => {
    setChecking(true);
    setNowMs(Date.now());
    await loadFlags();
    setChecking(false);
  };

  // Never block public/auth/support pages or admins
  if (isPublicOrAllowedPath(pathname)) {
    return <>{children}</>;
  }

  const role = user?.role?.toLowerCase();
  if (!role || role === "admin") {
    return <>{children}</>;
  }

  const active = getActiveMaintenanceFlags(settings, nowMs);
  const isStudentLike = role === "student" || role === "pending";
  const isCeraPath =
    pathname === "/cera" || Boolean(pathname?.startsWith("/cera/"));

  let blockedScope: MaintenanceScope | null = null;

  if (isStudentLike) {
    if (active.students) {
      blockedScope = "student";
    } else if (isCeraPath && active.ceraStudents) {
      blockedScope = "cera";
    }
  } else if (role === "faculty" && active.faculty) {
    blockedScope = "faculty";
  } else if (role === "alumni" && active.alumni) {
    blockedScope = "alumni";
  }

  if (!blockedScope) {
    return <>{children}</>;
  }

  const meta = SCOPE_META[blockedScope];
  const isCeraOnly = blockedScope === "cera";
  const countdown = formatCountdown(settings.maintenance_until, nowMs);

  return (
    <div className="min-h-[75dvh] w-full flex items-center justify-center px-4 py-16 sm:py-24">
      <Card className="w-full max-w-lg border-border/80 shadow-lg rounded-2xl overflow-hidden">
        <CardContent className="p-6 sm:p-8 text-center space-y-5">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            {isCeraOnly ? (
              <Bot className="h-7 w-7" />
            ) : (
              <Wrench className="h-7 w-7" />
            )}
          </div>

          <div className="space-y-2">
            <Badge variant="secondary" className="text-xs font-medium">
              {meta.badge}
            </Badge>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              {meta.title}
            </h1>
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/50 px-4 py-3.5 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words">
            {settings.maintenance_message || meta.defaultMessage}
          </div>

          {countdown && (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>Expected back online in {countdown}</span>
            </div>
          )}

          <p className="text-xs sm:text-sm text-muted-foreground">
            Need urgent help during maintenance? Visit our Support page to reach the college team.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <Button
              type="button"
              onClick={handleRecheck}
              disabled={checking}
              className="w-full"
            >
              {checking ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              Check Again
            </Button>

            <Button
              type="button"
              variant="secondary"
              asChild
              className="w-full"
            >
              <Link href="/support">
                <LifeBuoy className="mr-2 h-4 w-4" />
                Contact Support
              </Link>
            </Button>

            {isCeraOnly ? (
              <Button
                type="button"
                variant="outline"
                asChild
                className="w-full sm:col-span-2"
              >
                <Link href="/student">
                  <Home className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="w-full"
                >
                  <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    Campus Home
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => void signOut()}
                  className="w-full"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

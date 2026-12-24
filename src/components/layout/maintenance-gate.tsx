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
} from "lucide-react";

export type MaintenanceScope = "student" | "faculty" | "alumni" | "cera";

interface MaintenanceFlags {
  maintenance_students: boolean;
  maintenance_faculty: boolean;
  maintenance_alumni: boolean;
  maintenance_cera_students: boolean;
  maintenance_message: string;
}

const DEFAULT_FLAGS: MaintenanceFlags = {
  maintenance_students: false,
  maintenance_faculty: false,
  maintenance_alumni: false,
  maintenance_cera_students: false,
  maintenance_message: "",
};

const PUBLIC_EXACT_PATHS = new Set(["/"]);
const PUBLIC_PREFIX_PATHS = [
  "/departments",
  "/naac",
  "/apsconnect",
  "/privacy",
  "/terms",
  "/coming-soon",
  "/support",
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
  const [flags, setFlags] = useState<MaintenanceFlags>(DEFAULT_FLAGS);
  const [checking, setChecking] = useState(false);

  const loadFlags = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select(
          "maintenance_students, maintenance_faculty, maintenance_alumni, maintenance_cera_students, maintenance_message"
        )
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setFlags({
          maintenance_students: Boolean(data.maintenance_students),
          maintenance_faculty: Boolean(data.maintenance_faculty),
          maintenance_alumni: Boolean(data.maintenance_alumni),
          maintenance_cera_students: Boolean(data.maintenance_cera_students),
          maintenance_message:
            typeof data.maintenance_message === "string"
              ? data.maintenance_message.trim()
              : "",
        });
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

  const handleRecheck = async () => {
    setChecking(true);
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

  const isStudentLike = role === "student" || role === "pending";
  const isCeraPath =
    pathname === "/cera" || Boolean(pathname?.startsWith("/cera/"));

  let blockedScope: MaintenanceScope | null = null;

  if (isStudentLike) {
    if (flags.maintenance_students) {
      blockedScope = "student";
    } else if (isCeraPath && flags.maintenance_cera_students) {
      blockedScope = "cera";
    }
  } else if (role === "faculty" && flags.maintenance_faculty) {
    blockedScope = "faculty";
  } else if (role === "alumni" && flags.maintenance_alumni) {
    blockedScope = "alumni";
  }

  if (!blockedScope) {
    return <>{children}</>;
  }

  const meta = SCOPE_META[blockedScope];
  const isCeraOnly = blockedScope === "cera";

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
            {flags.maintenance_message || meta.defaultMessage}
          </div>

          <p className="text-xs sm:text-sm text-muted-foreground">
            Need urgent help during maintenance? Visit our Support page to reach the college team.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 pt-1">
            <Button
              type="button"
              onClick={handleRecheck}
              disabled={checking}
              className="w-full sm:w-auto"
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
              className="w-full sm:w-auto"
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
                className="w-full sm:w-auto"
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
                  className="w-full sm:w-auto"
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
                  className="w-full sm:w-auto"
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

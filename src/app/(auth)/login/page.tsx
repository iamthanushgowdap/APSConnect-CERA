"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState, useEffect } from "react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useToast } from "@/hooks/use-toast";
import { useAuth, User } from "@/components/auth-provider";
import { DotMatrixAuthShell } from "@/components/ui/modern-login-signup";
import { supabase } from "@/lib/supabase";
import {
  DEFAULT_MAINTENANCE_SETTINGS,
  MaintenanceSettings,
  formatCountdown,
  getActiveMaintenanceFlags,
  normalizeMaintenanceSettings,
} from "@/lib/maintenance";
import { AlertTriangle } from "lucide-react";

type LoginFormValues = {
  email: string;
  password: string;
};

const INPUT_CLS =
  "h-11 w-full rounded-lg border border-black/15 dark:border-[#333] bg-white dark:bg-black px-3.5 text-sm text-black dark:text-white placeholder:text-[#8a8a8a] dark:placeholder:text-[#666] focus-visible:ring-1 focus-visible:ring-black/30 dark:focus-visible:ring-[#666] focus-visible:border-black/40 dark:focus-visible:border-[#666]";

export default function LoginPage() {
  const { toast } = useToast();
  const { signIn, user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [maintenanceSettings, setMaintenanceSettings] =
    useState<MaintenanceSettings>(DEFAULT_MAINTENANCE_SETTINGS);

  useEffect(() => {
    let active = true;
    const loadMaintenance = async () => {
      try {
        const { data } = await supabase
          .from("site_settings")
          .select(
            "maintenance_students, maintenance_faculty, maintenance_alumni, maintenance_cera_students, maintenance_message, maintenance_until"
          )
          .limit(1)
          .maybeSingle();
        if (active && data) {
          setMaintenanceSettings(normalizeMaintenanceSettings(data));
        }
      } catch {
        // Non-blocking notice
      }
    };
    void loadMaintenance();
    return () => {
      active = false;
    };
  }, []);

  const activeMaintenance = getActiveMaintenanceFlags(maintenanceSettings);
  const pausedRoles = [
    activeMaintenance.students ? "Students" : null,
    activeMaintenance.faculty ? "Faculty" : null,
    activeMaintenance.alumni ? "Alumni" : null,
    !activeMaintenance.students && activeMaintenance.ceraStudents
      ? "CERA AI (Students)"
      : null,
  ].filter(Boolean) as string[];
  const etaCountdown = formatCountdown(maintenanceSettings.maintenance_until);

  // Redirect already logged-in users directly to their dashboard
  useEffect(() => {
    if (!authLoading && user) {
      const targetRoute =
        user.role === "admin"
          ? "/admin"
          : user.role === "faculty"
            ? "/faculty"
            : user.role === "alumni"
              ? "/alumni"
              : "/student";
      window.location.replace(targetRoute);
    }
  }, [authLoading, user]);

  const form = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginFormValues) {
    const identifier = data.email.trim();
    const password = data.password;

    if (!identifier) {
      form.setError("email", {
        type: "manual",
        message: "Please enter your email address or USN.",
      });
      return;
    }

    if (identifier.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(identifier)) {
        form.setError("email", {
          type: "manual",
          message: "Please enter a valid email address.",
        });
        return;
      }
    }

    if (!password) {
      form.setError("password", {
        type: "manual",
        message: "Please enter your password.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const loggedInUser: User = await signIn({
        username: identifier,
        password,
      });

      let targetRoute = "/student";
      if (loggedInUser.role === "admin") {
        targetRoute = "/admin";
      } else if (loggedInUser.role === "faculty") {
        targetRoute = "/faculty";
      } else if (loggedInUser.role === "alumni") {
        targetRoute = "/alumni";
      }

      toast({
        title: "Login Successful",
        description: `Welcome back${loggedInUser.displayName ? `, ${loggedInUser.displayName}` : ""}!`,
        duration: 2500,
      });

      // Full navigation ensures fresh @supabase/ssr cookies are sent to middleware
      window.location.assign(targetRoute);
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description:
          error?.message ||
          "Invalid credentials or an unexpected error occurred. Please try again.",
        variant: "destructive",
        duration: 4000,
      });
      setIsLoading(false);
    }
  }

  return (
    <DotMatrixAuthShell
      title="Sign in to APSConnect"
      subtitle="Enter your email address or USN to continue."
      footer={
        <span>
          APS College of Engineering &middot;{" "}
          <Link
            href="/"
            className="text-black/70 dark:text-[#a3a3a3] underline underline-offset-2 hover:text-black dark:hover:text-white"
          >
            Back to campus site
          </Link>
        </span>
      }
    >
      <Form {...form}>
        {pausedRoles.length > 0 && (
          <div className="mb-4 w-full rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-left text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1 min-w-0">
                <p className="font-medium">
                  Maintenance active for: {pausedRoles.join(", ")}
                </p>
                {maintenanceSettings.maintenance_message && (
                  <p className="text-[11px] opacity-90 break-words">
                    {maintenanceSettings.maintenance_message}
                  </p>
                )}
                {etaCountdown && (
                  <p className="text-[11px] opacity-85">
                    Expected back online in {etaCountdown}.
                  </p>
                )}
                <p className="text-[11px] opacity-80">
                  Admins can still sign in normally.{" "}
                  <Link href="/support" className="underline underline-offset-2 font-medium">
                    Need help?
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}
        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                  Email or USN
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="text"
                    autoComplete="username"
                    placeholder="name@example.com or 1AP23CS001"
                    className={INPUT_CLS}
                    suppressHydrationWarning
                  />
                </FormControl>
                <FormMessage className="text-xs text-[#f87171]" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                    Password
                  </FormLabel>
                  <Link
                    href="/forgot-password"
                    className="text-xs text-[#717171] dark:text-[#8a8a8a] hover:text-black dark:hover:text-white transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput
                    {...field}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={INPUT_CLS}
                    suppressHydrationWarning
                  />
                </FormControl>
                <FormMessage className="text-xs text-[#f87171]" />
              </FormItem>
            )}
          />

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full h-11 rounded-lg bg-black dark:bg-[#ededed] text-white dark:text-black text-sm font-medium transition-opacity hover:opacity-85 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>

          <div className="h-px w-full bg-black/[0.08] dark:bg-[#262626] my-4" />

          <p className="text-center text-sm text-[#666] dark:text-[#8a8a8a]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="text-black dark:text-white font-medium hover:underline underline-offset-2"
            >
              Sign Up
            </Link>
          </p>
        </form>
      </Form>
    </DotMatrixAuthShell>
  );
}

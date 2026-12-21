"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { createUserProfile, checkExistingUser, getBranches } from "@/lib/supabase-utils";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import type { Branch, UserRole, Semester } from "@/types";
import { defaultBranches, semesters } from "@/types";
import { DotMatrixAuthShell } from "@/components/ui/modern-login-signup";

const usnSuffixRegex = /^[0-9]{2}[A-Za-z]{2}[0-9]{3}$/;

const registerSchema = z
  .object({
    displayName: z
      .string()
      .min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().email({ message: "Invalid email address." }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string(),
    usnSuffix: z
      .string()
      .length(7, { message: "USN Suffix must be 7 characters (e.g., 23CS001)." })
      .regex(usnSuffixRegex, {
        message:
          "Format: YYBBBNNN (e.g., 23CS001 where YY is year, BB branch, NNN roll no).",
      })
      .transform(
        (val) =>
          val.substring(0, 2) +
          val.substring(2, 4).toUpperCase() +
          val.substring(4, 7)
      ),
    branch: z.string().min(1, { message: "Please select your branch." }),
    semester: z.string().min(1, { message: "Please select your semester." }),
    pronouns: z
      .string()
      .max(50, { message: "Pronouns cannot exceed 50 characters." })
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const INPUT_CLS =
  "h-11 w-full rounded-lg border border-black/15 dark:border-[#333] bg-white dark:bg-black px-3.5 text-sm text-black dark:text-white placeholder:text-[#8a8a8a] dark:placeholder:text-[#666] focus-visible:ring-1 focus-visible:ring-black/30 dark:focus-visible:ring-[#666] focus-visible:border-black/40 dark:focus-visible:border-[#666]";

const SELECT_CLS =
  "h-11 w-full rounded-lg border border-black/15 dark:border-[#333] bg-white dark:bg-black px-3 text-sm text-black dark:text-white outline-none focus:ring-1 focus:ring-black/30 dark:focus:ring-[#666] focus:border-black/40 dark:focus:border-[#666]";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { updateUserContext, user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [availableBranches, setAvailableBranches] =
    useState<Branch[]>(defaultBranches);
  const [studentRegistrationEnabled, setStudentRegistrationEnabled] =
    useState(true);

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

  useEffect(() => {
    setStudentRegistrationEnabled(true);

    const fetchBranches = async () => {
      try {
        const branchList = await getBranches();
        if (branchList && branchList.length > 0) {
          setAvailableBranches(branchList);
        }
      } catch {
        setAvailableBranches(defaultBranches);
      }
    };

    fetchBranches();
  }, []);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
      usnSuffix: "",
      branch: "",
      semester: "",
      pronouns: "",
    },
  });

  async function onSubmit(data: RegisterFormValues) {
    setIsLoading(true);
    const fullUsn = `1AP${data.usnSuffix}`;

    try {
      // Check if USN already exists in Supabase
      const existingUsers = await checkExistingUser(fullUsn, fullUsn);
      if (existingUsers && existingUsers.length > 0) {
        toast({
          title: "Registration Failed",
          description:
            "This USN is already registered. Please contact your faculty.",
          variant: "destructive",
          duration: 5000,
        });
        setIsLoading(false);
        return;
      }

      const semesterToYear: Record<string, number> = {
        "1st Sem": 1,
        "2nd Sem": 2,
        "3rd Sem": 3,
        "4th Sem": 4,
        "5th Sem": 5,
        "6th Sem": 6,
        "7th Sem": 7,
        "8th Sem": 8,
      };
      const yearOfStudy = semesterToYear[data.semester] || 1;

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email.toLowerCase(),
        password: data.password,
        options: {
          data: {
            displayName: data.displayName,
            role: "pending",
            usn: fullUsn,
            branch: data.branch,
            semester: data.semester,
          },
        },
      });

      if (authError) {
        throw new Error(`Authentication setup failed: ${authError.message}`);
      }

      if (!authData.user) {
        throw new Error("Failed to create authentication account");
      }

      const userProfileData = {
        email: data.email.toLowerCase(),
        full_name: data.displayName,
        role: "pending" as UserRole,
        usn: fullUsn,
        student_id: fullUsn,
        department: data.branch,
        year_of_study: yearOfStudy.toString(),
        pronouns: data.pronouns || undefined,
        branch: data.branch,
        semester: data.semester,
        is_approved: false,
      };

      await createUserProfile({
        ...userProfileData,
        id: authData.user.id,
      });

      if (typeof window !== "undefined") {
        localStorage.setItem(
          `apsconnect_user_${authData.user.id}`,
          JSON.stringify({
            ...userProfileData,
            id: authData.user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
        );
      }

      updateUserContext({
        uid: authData.user.id,
        email: data.email.toLowerCase(),
        displayName: data.displayName,
        role: "pending" as UserRole,
        usn: fullUsn,
        branch: data.branch,
        semester: data.semester as Semester,
        rejectionReason: undefined,
        is_approved: false,
      });

      toast({
        title: "Registration Submitted",
        description:
          "Your registration is pending admin/faculty approval. You will be notified once approved.",
        duration: 3000,
      });
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description:
          error?.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <DotMatrixAuthShell
      title={studentRegistrationEnabled ? "Create Student Account" : "Registration Disabled"}
      subtitle={
        studentRegistrationEnabled
          ? "Register with your APS College USN and email."
          : "Student registration is currently disabled by the administrator."
      }
      cardClassName="max-w-[480px]"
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
      {studentRegistrationEnabled ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                    Full Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Your full name"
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
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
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
              name="usnSuffix"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                    University Seat Number (USN)
                  </FormLabel>
                  <div className="flex items-center gap-2">
                    <span className="h-11 px-3.5 rounded-lg border border-black/15 dark:border-[#333] bg-[#f4f4f4] dark:bg-[#1a1a1a] text-sm font-mono font-medium text-black dark:text-[#e5e5e5] grid place-items-center shrink-0">
                      1AP
                    </span>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="23CS001"
                        maxLength={7}
                        onInput={(e) => {
                          const inputVal = e.currentTarget.value;
                          if (inputVal.length >= 2) {
                            const yearPart = inputVal.substring(0, 2);
                            const branchPart = inputVal
                              .substring(2, 4)
                              .toUpperCase();
                            const rollPart = inputVal.substring(4);
                            e.currentTarget.value =
                              yearPart + branchPart + rollPart;
                          }
                          field.onChange(e);
                        }}
                        className={`${INPUT_CLS} font-mono tracking-wide`}
                        suppressHydrationWarning
                      />
                    </FormControl>
                  </div>
                  <p className="text-[11px] text-[#737373]">
                    Format: YYBBBNNN (e.g., 23CS001)
                  </p>
                  <FormMessage className="text-xs text-[#f87171]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField
                control={form.control}
                name="branch"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                      Branch
                    </FormLabel>
                    <FormControl>
                      <select
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                        className={SELECT_CLS}
                      >
                        <option value="" disabled className="bg-white dark:bg-[#121212] text-[#737373]">
                          Select Branch
                        </option>
                        {availableBranches.length > 0 ? (
                          availableBranches.map((branchName) => (
                            <option
                              key={branchName}
                              value={branchName}
                              className="bg-white dark:bg-[#121212] text-black dark:text-white"
                            >
                              {branchName}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled className="bg-white dark:bg-[#121212] text-[#737373]">
                            No branches configured
                          </option>
                        )}
                      </select>
                    </FormControl>
                    <FormMessage className="text-xs text-[#f87171]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="semester"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                      Semester
                    </FormLabel>
                    <FormControl>
                      <select
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                        className={SELECT_CLS}
                      >
                        <option value="" disabled className="bg-white dark:bg-[#121212] text-[#737373]">
                          Select Semester
                        </option>
                        {semesters.map((sem) => (
                          <option
                            key={sem}
                            value={sem}
                            className="bg-white dark:bg-[#121212] text-black dark:text-white"
                          >
                            {sem}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage className="text-xs text-[#f87171]" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="pronouns"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                    Pronouns (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="she/her, he/him, they/them"
                      className={INPUT_CLS}
                      suppressHydrationWarning
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-[#f87171]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                      Password
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        autoComplete="new-password"
                        placeholder="Min 6 characters"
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
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium text-[#484848] dark:text-[#c7c7c7]">
                      Confirm Password
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        className={INPUT_CLS}
                        suppressHydrationWarning
                      />
                    </FormControl>
                    <FormMessage className="text-xs text-[#f87171]" />
                  </FormItem>
                )}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full h-11 rounded-lg bg-black dark:bg-[#ededed] text-white dark:text-black text-sm font-medium transition-opacity hover:opacity-85 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? "Creating account..." : "Create Account"}
            </button>

            <div className="h-px w-full bg-black/[0.08] dark:bg-[#262626] my-4" />

            <p className="text-center text-sm text-[#666] dark:text-[#8a8a8a]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-black dark:text-white font-medium hover:underline underline-offset-2"
              >
                Sign In
              </Link>
            </p>
          </form>
        </Form>
      ) : (
        <div className="text-center space-y-5 py-4">
          <p className="text-sm text-[#8a8a8a] leading-relaxed">
            Please contact your faculty or try again later.
          </p>
          <Link
            href="/login"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-black dark:bg-[#ededed] text-white dark:text-black text-sm font-medium transition-opacity hover:opacity-85"
          >
            Go to Sign In
          </Link>
        </div>
      )}
    </DotMatrixAuthShell>
  );
}

"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, GraduationCap, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { format, isValid } from "date-fns";

export function SemesterNoticeBanner({
  fromSemester,
  toSemester,
  message,
  updatedAt,
  onDismissed,
}: {
  fromSemester?: string | null;
  toSemester?: string | null;
  message: string;
  updatedAt?: string | null;
  onDismissed: () => void;
}) {
  const { toast } = useToast();
  const [isClearing, setIsClearing] = useState(false);

  const formattedDate =
    updatedAt && isValid(new Date(updatedAt))
      ? format(new Date(updatedAt), "PPp")
      : null;

  const handleDismiss = async () => {
    setIsClearing(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Authentication required");
      }

      const res = await fetch("/api/student/dismiss-semester-notice", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Could not clear message.");
      }

      toast({
        title: "Notice Cleared",
        description: "You can always view this in your notifications.",
        duration: 3000,
      });
      onDismissed();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to clear notice. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <Card className="relative z-10 border-primary/40 bg-primary/5 dark:bg-primary/10 shadow-sm overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5">
              <GraduationCap className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-foreground">
                  Semester Updated
                </h2>
                {fromSemester && toSemester && (
                  <div className="inline-flex items-center gap-1.5 text-xs">
                    <Badge variant="outline" className="bg-background/80">
                      {fromSemester}
                    </Badge>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <Badge>{toSemester}</Badge>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-border/70 bg-background/85 px-3.5 py-2.5 text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
                <span className="font-medium text-muted-foreground mr-1.5">
                  Admin remarks:
                </span>
                {message}
              </div>

              {formattedDate && (
                <p className="text-[11px] text-muted-foreground">
                  Updated on {formattedDate}
                </p>
              )}
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handleDismiss}
            disabled={isClearing}
            className="w-full sm:w-auto shrink-0 sm:self-center"
          >
            {isClearing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Clearing...
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Got it, Clear Message
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

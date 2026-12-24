"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  GraduationCap,
  Loader2,
  Users,
  AlertCircle,
} from "lucide-react";
import type { UserProfile, Semester } from "@/types";
import { semesters } from "@/types";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const PROMOTABLE_SEMESTERS: Semester[] = semesters.slice(0, 7); // 1st Sem .. 7th Sem

export function SemesterPromotionDialog({
  students,
  branches,
  onPromoted,
}: {
  students: UserProfile[];
  branches: string[];
  onPromoted: () => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>("ALL");
  const [fromSemester, setFromSemester] = useState<Semester>("1st Sem");
  const [remarks, setRemarks] = useState<string>("");
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nextSemester = useMemo(() => {
    const idx = semesters.indexOf(fromSemester);
    return idx >= 0 && idx < semesters.length - 1 ? semesters[idx + 1] : null;
  }, [fromSemester]);

  const eligibleStudents = useMemo(() => {
    return students
      .filter((s) => s.role === "student" && s.is_approved === true)
      .filter((s) => s.semester === fromSemester)
      .filter((s) => selectedBranch === "ALL" || s.branch === selectedBranch)
      .sort((a, b) =>
        (a.full_name || a.student_id || "").localeCompare(
          b.full_name || b.student_id || ""
        )
      );
  }, [students, fromSemester, selectedBranch]);

  // Reset excluded checkboxes when filter changes
  useEffect(() => {
    setExcludedIds(new Set());
  }, [selectedBranch, fromSemester, open]);

  const selectedCount = eligibleStudents.filter(
    (s) => !excludedIds.has(s.id)
  ).length;
  const skippedCount = eligibleStudents.length - selectedCount;

  const toggleStudent = (id: string) => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setExcludedIds(new Set());
  const deselectAll = () =>
    setExcludedIds(new Set(eligibleStudents.map((s) => s.id)));

  const handlePromote = async () => {
    if (!nextSemester) return;
    const trimmedRemarks = remarks.trim();
    if (!trimmedRemarks) {
      toast({
        title: "Remarks Required",
        description:
          "Please enter a message/remarks that students will see until they clear it.",
        variant: "destructive",
      });
      return;
    }
    if (selectedCount === 0) {
      toast({
        title: "No Students Selected",
        description: "Select at least one student to promote.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Authentication required");
      }

      const res = await fetch("/api/admin/promote-semester", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          mode: "bulk",
          branch: selectedBranch,
          fromSemester,
          excludeIds: Array.from(excludedIds),
          remarks: trimmedRemarks,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || "Failed to promote students.");
      }

      toast({
        title: "Semester Promotion Complete",
        description: `Promoted ${payload.promotedCount} student(s) from ${fromSemester} to ${nextSemester}${payload.skippedCount ? ` (${payload.skippedCount} skipped)` : ""}.`,
        duration: 5000,
      });

      setRemarks("");
      setExcludedIds(new Set());
      setOpen(false);
      onPromoted();
    } catch (error: unknown) {
      toast({
        title: "Promotion Failed",
        description:
          error instanceof Error
            ? error.message
            : "Could not promote students right now.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto shrink-0">
          <GraduationCap className="mr-2 h-4 w-4" />
          Promote Semester
        </Button>
      </DialogTrigger>

      <DialogContent className="w-[95vw] max-w-3xl max-h-[90dvh] flex flex-col p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-4 sm:px-6 pt-5 pb-4 border-b bg-background">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <GraduationCap className="h-5 w-5 shrink-0" />
            Bulk Semester Promotion
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Promote approved students to the next semester and display a persistent
            notice with your remarks on their dashboard until they clear it.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5">
          {/* Selection Controls Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 p-4 rounded-xl border bg-muted/30">
            <div className="space-y-1.5">
              <Label htmlFor="promo-branch" className="text-xs font-medium">
                Branch
              </Label>
              <Select
                value={selectedBranch}
                onValueChange={setSelectedBranch}
                disabled={isSubmitting}
              >
                <SelectTrigger id="promo-branch" className="bg-background">
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Branches</SelectItem>
                  {branches.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="promo-from-sem" className="text-xs font-medium">
                Current Semester
              </Label>
              <Select
                value={fromSemester}
                onValueChange={(v) => setFromSemester(v as Semester)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="promo-from-sem" className="bg-background">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {PROMOTABLE_SEMESTERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {nextSemester && (
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                  <Badge variant="outline">{fromSemester}</Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <Badge>{nextSemester}</Badge>
                </div>
                <span className="text-xs text-muted-foreground">
                  8th Sem students remain on Alumni Transition
                </span>
              </div>
            )}
          </div>

          {/* Admin Remarks */}
          <div className="space-y-2">
            <Label htmlFor="promo-remarks" className="text-sm font-medium">
              Remarks / Notice Message for Students *
            </Label>
            <Textarea
              id="promo-remarks"
              rows={3}
              maxLength={600}
              disabled={isSubmitting}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={`e.g., Welcome to ${nextSemester || "the new semester"}! Please review your updated timetable, subjects, and fee schedule.`}
            />
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>
                Shown on each promoted student&apos;s dashboard until they clear it.
              </span>
              <span>{remarks.length}/600</span>
            </div>
          </div>

          {/* Eligible Students List */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  Eligible Students ({eligibleStudents.length})
                </span>
                <Badge variant="secondary" className="text-[11px]">
                  Promoting {selectedCount}
                  {skippedCount > 0 ? ` · Skipping ${skippedCount}` : ""}
                </Badge>
              </div>
              {eligibleStudents.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2"
                    onClick={selectAll}
                    disabled={isSubmitting}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2"
                    onClick={deselectAll}
                    disabled={isSubmitting}
                  >
                    Skip All
                  </Button>
                </div>
              )}
            </div>

            {eligibleStudents.length === 0 ? (
              <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                <AlertCircle className="h-5 w-5 opacity-60" />
                <span>
                  No approved students found in{" "}
                  <strong>
                    {selectedBranch === "ALL" ? "any branch" : selectedBranch}
                  </strong>{" "}
                  ({fromSemester}).
                </span>
              </div>
            ) : (
              <div className="rounded-xl border divide-y max-h-56 overflow-y-auto bg-background">
                {eligibleStudents.map((student) => {
                  const checked = !excludedIds.has(student.id);
                  return (
                    <label
                      key={student.id}
                      className="flex items-center gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-muted/40 transition-colors"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleStudent(student.id)}
                        disabled={isSubmitting}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {student.full_name || student.email}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                          <span className="font-mono">
                            {student.usn || student.student_id || "No USN"}
                          </span>
                          {student.branch && <span>• {student.branch}</span>}
                        </div>
                      </div>
                      <Badge
                        variant={checked ? "secondary" : "outline"}
                        className="text-[10px] shrink-0"
                      >
                        {checked ? nextSemester : "Skipped"}
                      </Badge>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="px-4 sm:px-6 py-3.5 border-t bg-background flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handlePromote}
            disabled={isSubmitting || selectedCount === 0 || !remarks.trim()}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Promoting Students...
              </>
            ) : (
              <>
                <GraduationCap className="mr-2 h-4 w-4" />
                Promote {selectedCount} Student{selectedCount === 1 ? "" : "s"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

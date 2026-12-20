"use client";

import React, { useState } from 'react';
import type { Assignment, AssignmentAttachment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  BookMarked,
  Calendar,
  Clock,
  Download,
  Eye,
  FileText,
  Paperclip,
  User as UserIcon,
} from 'lucide-react';
import { downloadFile } from '@/lib/supabase-utils';
import { useToast } from '@/hooks/use-toast';
import { differenceInCalendarDays, format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

interface AssignmentItemProps {
  assignment: Assignment;
}

function parseDateSafe(raw?: string | null): Date | null {
  if (!raw) return null;
  const iso = parseISO(raw);
  if (isValid(iso)) return iso;
  const fallback = new Date(raw);
  return isValid(fallback) ? fallback : null;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export type AssignmentStatus = 'overdue' | 'due_soon' | 'upcoming' | 'none';

export function getAssignmentStatus(dueDateStr?: string | null): AssignmentStatus {
  const due = parseDateSafe(dueDateStr);
  if (!due) return 'none';
  const days = differenceInCalendarDays(due, new Date());
  if (days < 0) return 'overdue';
  if (days <= 3) return 'due_soon';
  return 'upcoming';
}

export function AssignmentItem({ assignment }: AssignmentItemProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [downloadingPath, setDownloadingPath] = useState<string | null>(null);

  const attachments = Array.isArray(assignment.attachments) ? assignment.attachments : [];
  const dueDate = parseDateSafe(assignment.due_date);
  const postedDate = parseDateSafe(assignment.posted_at);
  const status = getAssignmentStatus(assignment.due_date);
  const daysUntilDue = dueDate ? differenceInCalendarDays(dueDate, new Date()) : null;

  const courseName = (assignment as any).course_name || (assignment as any).subject || '';

  const handleDownload = async (attachment: AssignmentAttachment) => {
    setDownloadingPath(attachment.filePath);
    try {
      toast({
        title: 'Download Started',
        description: `Downloading ${attachment.name}...`,
        duration: 2500,
      });
      const blob = await downloadFile('chat-attachments', attachment.filePath);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({
        title: 'Download Complete',
        description: `${attachment.name} downloaded successfully.`,
        duration: 2000,
      });
    } catch (error) {
      console.error('Error downloading file:', error);
      toast({
        title: 'Download Failed',
        description: `Failed to download ${attachment.name}.`,
        variant: 'destructive',
      });
    } finally {
      setDownloadingPath(null);
    }
  };

  const statusBadge = () => {
    if (status === 'overdue') {
      return (
        <Badge className="bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30 text-[10px] sm:text-[11px] shrink-0">
          Overdue
        </Badge>
      );
    }
    if (status === 'due_soon') {
      return (
        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] sm:text-[11px] shrink-0">
          {daysUntilDue === 0 ? 'Due Today' : daysUntilDue === 1 ? 'Due Tomorrow' : `Due in ${daysUntilDue}d`}
        </Badge>
      );
    }
    if (status === 'upcoming') {
      return (
        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] sm:text-[11px] shrink-0">
          Upcoming
        </Badge>
      );
    }
    return null;
  };

  return (
    <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-all duration-200 border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl rounded-2xl overflow-hidden hover:border-primary/40">
      <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/40 space-y-2.5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <BookMarked className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0">
              <CardTitle className="text-sm sm:text-base font-semibold leading-snug line-clamp-2 text-foreground">
                {assignment.title}
              </CardTitle>
              <CardDescription className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
                <UserIcon className="h-3 w-3 shrink-0" />
                <span className="truncate">{assignment.instructor_name || 'Faculty'}</span>
              </CardDescription>
            </div>
          </div>
          {statusBadge()}
        </div>

        {courseName && (
          <div>
            <Badge variant="outline" className="text-[10px] font-medium">
              {courseName}
            </Badge>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 sm:p-5 gap-3">
        {assignment.description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {assignment.description}
          </p>
        )}

        {dueDate && (
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
              status === 'overdue'
                ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
                : status === 'due_soon'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-border/50 bg-background/50 text-foreground'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              Due {format(dueDate, 'dd MMM yyyy')}
            </span>
            <span className="text-[11px] opacity-80 shrink-0">
              {formatDistanceToNow(dueDate, { addSuffix: true })}
            </span>
          </div>
        )}

        {/* Attachment quick preview chips */}
        {attachments.length > 0 && (
          <div className="space-y-1.5 mt-auto pt-1">
            <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              <Paperclip className="h-3 w-3" />
              {attachments.length} {attachments.length === 1 ? 'Attachment' : 'Attachments'}
            </p>
            <div className="space-y-1.5">
              {attachments.slice(0, 2).map((att) => (
                <button
                  key={att.filePath}
                  type="button"
                  disabled={downloadingPath === att.filePath}
                  onClick={() => void handleDownload(att)}
                  className="w-full flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/70 px-2.5 py-2 text-left text-xs transition hover:border-primary/40 hover:bg-muted/50 disabled:opacity-60"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate font-medium">{att.name}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0 text-[10px] text-muted-foreground">
                    {formatFileSize(att.size) && <span>{formatFileSize(att.size)}</span>}
                    <Download className="h-3.5 w-3.5 text-primary" />
                  </span>
                </button>
              ))}
              {attachments.length > 2 && (
                <p className="text-[11px] text-muted-foreground pl-1">
                  +{attachments.length - 2} more in details
                </p>
              )}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-border/40 bg-muted/20">
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground truncate">
          <Clock className="h-3 w-3 shrink-0" />
          {postedDate ? formatDistanceToNow(postedDate, { addSuffix: true }) : 'Recently posted'}
        </span>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1 shrink-0">
              <Eye className="h-3 w-3" />
              Details
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-start justify-between gap-3 pr-6">
                <DialogTitle className="text-base sm:text-lg leading-snug">
                  {assignment.title}
                </DialogTitle>
                {statusBadge()}
              </div>
              <DialogDescription className="text-xs flex flex-wrap items-center gap-2 pt-1">
                <span>Posted by {assignment.instructor_name || 'Faculty'}</span>
                {courseName && (
                  <>
                    <span>•</span>
                    <Badge variant="outline" className="text-[10px]">
                      {courseName}
                    </Badge>
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              {dueDate && (
                <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5 text-xs sm:text-sm">
                  <Calendar className="h-4 w-4 shrink-0 text-primary" />
                  <span>
                    Due: <strong>{format(dueDate, 'PPP')}</strong> ({formatDistanceToNow(dueDate, { addSuffix: true })})
                  </span>
                </div>
              )}

              {assignment.description && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    Instructions
                  </h4>
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {assignment.description}
                  </p>
                </div>
              )}

              {attachments.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                    Attachments ({attachments.length})
                  </h4>
                  <div className="space-y-2">
                    {attachments.map((att) => (
                      <div
                        key={att.filePath}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background p-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 shrink-0 text-primary" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium truncate">{att.name}</p>
                            {formatFileSize(att.size) && (
                              <p className="text-[11px] text-muted-foreground">
                                {formatFileSize(att.size)}
                              </p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={downloadingPath === att.filePath}
                          onClick={() => void handleDownload(att)}
                          className="h-8 text-xs gap-1.5 shrink-0"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Download</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}

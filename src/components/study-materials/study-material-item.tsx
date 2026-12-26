"use client";

import React, { useState } from 'react';
import type { StudyMaterial, StudyMaterialAttachment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BookOpen,
  Clock,
  Download,
  FileText,
  Paperclip,
  User as UserIcon,
  BadgeCheck,
} from 'lucide-react';
import { formatDistanceToNow, isValid, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

interface StudyMaterialItemProps {
  material: StudyMaterial;
}

const TYPE_META: Record<string, { label: string; className: string }> = {
  pyq: {
    label: 'PYQ Paper',
    className: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
  },
  syllabus: {
    label: 'Syllabus',
    className: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35',
  },
  lab_manual: {
    label: 'Lab Manual',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  },
  assignment: {
    label: 'Assignment',
    className: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/35',
  },
  notes: {
    label: 'Notes',
    className: 'bg-primary/10 text-primary border-primary/25',
  },
};

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function parseDateSafe(raw?: string | null): Date | null {
  if (!raw) return null;
  const iso = parseISO(raw);
  if (isValid(iso)) return iso;
  const fallback = new Date(raw);
  return isValid(fallback) ? fallback : null;
}

export function StudyMaterialItem({ material }: StudyMaterialItemProps) {
  const { toast } = useToast();
  const [downloads, setDownloads] = useState<number>(Number(material.download_count || 0));
  const attachments = Array.isArray(material.attachments) ? material.attachments : [];
  const createdDate = parseDateSafe(material.created_at);
  const typeKey = (material.material_type || 'notes').toLowerCase();
  const typeMeta = TYPE_META[typeKey] || TYPE_META.notes;

  const handleDownload = async (attachment: StudyMaterialAttachment) => {
    try {
      if (attachment.base64Content) {
        const base64Data = attachment.base64Content.includes(',')
          ? attachment.base64Content.split(',')[1]
          : attachment.base64Content;
        const binaryData = atob(base64Data);
        const bytes = new Uint8Array(binaryData.length);
        for (let i = 0; i < binaryData.length; i++) {
          bytes[i] = binaryData.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: attachment.type || 'application/octet-stream' });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setDownloads((prev) => prev + 1);
        void supabase.rpc('increment_study_material_download', { material_id: material.id });

        toast({
          title: 'Download Started',
          description: `Downloading ${attachment.name}...`,
          duration: 2500,
        });
      } else {
        toast({
          title: 'Download Error',
          description: `File content not available for ${attachment.name}`,
          variant: 'destructive',
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('Error downloading file:', error);
      toast({
        title: 'Download Error',
        description: `Failed to download ${attachment.name}`,
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  return (
    <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-all duration-200 border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl rounded-2xl overflow-hidden hover:border-primary/40">
      <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/40 space-y-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-1.5">
              <CardTitle className="text-sm sm:text-base font-semibold leading-snug line-clamp-2 text-foreground flex-1">
                {material.title}
              </CardTitle>
              {material.is_verified !== false && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" aria-label="Verified upload" />
              )}
            </div>
            <CardDescription className="text-[11px] sm:text-xs text-muted-foreground mt-1.5 flex flex-wrap gap-1.5">
              <Badge variant="outline" className={`text-[10px] font-medium ${typeMeta.className}`}>
                {typeMeta.label}
              </Badge>
              {material.subject_code && (
                <Badge variant="secondary" className="text-[10px] font-mono">
                  {material.subject_code}
                </Badge>
              )}
              {material.module_number && (
                <Badge variant="outline" className="text-[10px]">
                  {material.module_number}
                </Badge>
              )}
              {material.exam_year && (
                <Badge variant="outline" className="text-[10px]">
                  {material.exam_year}
                </Badge>
              )}
              <Badge variant="outline" className="text-[10px]">
                {material.branch} · {material.semester}
              </Badge>
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 sm:p-5 gap-3">
        {material.subject && (
          <p className="text-xs font-medium text-foreground/85">{material.subject}</p>
        )}
        {material.description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {material.description}
          </p>
        )}

        {attachments.length > 0 && (
          <div className="space-y-1.5 mt-auto pt-1">
            <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              <Paperclip className="h-3 w-3" />
              {attachments.length} {attachments.length === 1 ? 'File' : 'Files'}
            </p>
            <div className="space-y-1.5">
              {attachments.map((att, idx) => (
                <button
                  key={att.mockFileId || `${att.name}-${idx}`}
                  type="button"
                  onClick={() => void handleDownload(att)}
                  className="w-full flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/70 px-2.5 py-2 text-left text-xs transition hover:border-primary/40 hover:bg-muted/50"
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
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-border/40 bg-muted/20 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1 truncate">
          <UserIcon className="h-3 w-3 shrink-0" />
          <span className="truncate">{material.uploaded_by_display_name || 'Faculty'}</span>
        </span>
        <span className="inline-flex items-center gap-2.5 shrink-0">
          {downloads > 0 && (
            <span className="inline-flex items-center gap-1">
              <Download className="h-3 w-3 shrink-0" />
              {downloads}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 shrink-0" />
            {createdDate ? formatDistanceToNow(createdDate, { addSuffix: true }) : 'Recently'}
          </span>
        </span>
      </CardFooter>
    </Card>
  );
}

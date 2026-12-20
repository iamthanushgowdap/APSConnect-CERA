"use client";

import React from 'react';
import type { StudyMaterial, StudyMaterialAttachment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Clock, Download, FileText, Paperclip, User as UserIcon } from 'lucide-react';
import { formatDistanceToNow, isValid, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface StudyMaterialItemProps {
  material: StudyMaterial;
}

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
  const attachments = Array.isArray(material.attachments) ? material.attachments : [];
  const createdDate = parseDateSafe(material.created_at);

  const handleDownload = (attachment: StudyMaterialAttachment) => {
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
            <CardTitle className="text-sm sm:text-base font-semibold leading-snug line-clamp-2 text-foreground">
              {material.title}
            </CardTitle>
            <CardDescription className="text-[11px] sm:text-xs text-muted-foreground mt-1 flex flex-wrap gap-1.5">
              <Badge variant="outline" className="text-[10px]">
                {material.branch}
              </Badge>
              <Badge variant="secondary" className="text-[10px]">
                {material.semester}
              </Badge>
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 sm:p-5 gap-3">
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
                  onClick={() => handleDownload(att)}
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
        <span className="inline-flex items-center gap-1 shrink-0">
          <Clock className="h-3 w-3 shrink-0" />
          {createdDate ? formatDistanceToNow(createdDate, { addSuffix: true }) : 'Recently'}
        </span>
      </CardFooter>
    </Card>
  );
}

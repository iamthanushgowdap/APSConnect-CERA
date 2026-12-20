"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { EngFacultyMember } from "@/data/aps-engineering";

function getInitials(name: string): string {
  const cleaned = name.replace(/\b(Dr|Prof|Mr|Mrs|Ms)\.?/gi, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function FacultyCard({ member }: { member: EngFacultyMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(member.photoUrl) && !imgFailed;

  return (
    <article className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-[6px] bg-white dark:bg-[#111820] overflow-hidden">
      <div className="aspect-[4/5] w-full bg-slate-100 dark:bg-slate-800/60 overflow-hidden flex items-center justify-center">
        {showImage ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <span className="text-2xl font-mono font-semibold tracking-tight text-slate-500 dark:text-slate-400">
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {member.name}
          </h3>
          {member.designation && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-snug">
              {member.designation}
            </p>
          )}
        </div>

        {member.profileUrl && (
          <a
            href={member.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-[#1E3A5F] dark:text-[#60A5FA] hover:underline"
          >
            Profile PDF
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          </a>
        )}
      </div>
    </article>
  );
}

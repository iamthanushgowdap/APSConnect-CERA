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
    <article className="group flex flex-col border border-[#E6E3DD] dark:border-[#2A2926] rounded-[10px] bg-white dark:bg-[#171614] overflow-hidden transition-colors hover:border-[#141414]/40 dark:hover:border-[#F5F3EE]/40">
      <div className="aspect-[4/5] w-full bg-[#EFECE6] dark:bg-[#22211E] overflow-hidden flex items-center justify-center">
        {showImage ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <span className="font-display italic text-3xl text-[#6F6E6A] dark:text-[#A3A19B]">
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-[#121212] dark:text-[#F5F3EE] leading-snug">
            {member.name}
          </h3>
          {member.designation && (
            <p className="mt-1 text-xs text-[#6F6E6A] dark:text-[#A3A19B] leading-snug">
              {member.designation}
            </p>
          )}
        </div>

        {member.profileUrl && (
          <a
            href={member.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between gap-2 pt-2.5 border-t border-[#EFECE6] dark:border-[#262522] text-xs font-medium text-[#121212] dark:text-[#F5F3EE] hover:opacity-70 transition-opacity"
          >
            <span>Profile PDF</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          </a>
        )}
      </div>
    </article>
  );
}

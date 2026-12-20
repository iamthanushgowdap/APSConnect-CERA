"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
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
  const reduce = useReducedMotion();
  const showImage = Boolean(member.photoUrl) && !imgFailed;

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="group relative flex flex-col border border-[#E4E0D8] dark:border-[#2B2926] rounded-[14px] bg-white dark:bg-[#171614] overflow-hidden shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_10px_24px_-18px_rgba(20,18,15,0.18)] dark:shadow-[0_16px_32px_-20px_rgba(0,0,0,0.65)] transition-colors duration-300 hover:border-[#141414]/40 dark:hover:border-[#F5F3EE]/35"
    >
      <div className="aspect-[4/5] w-full bg-[#EFECE6] dark:bg-[#22211E] overflow-hidden flex items-center justify-center relative">
        {showImage ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top grayscale-[18%] transition-all duration-500 ease-out group-hover:grayscale-0 group-hover:scale-[1.05]"
          />
        ) : (
          <span className="font-display italic text-3xl text-[#6F6E6A] dark:text-[#A3A19B] transition-transform duration-300 group-hover:scale-110">
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-display text-[17px] font-medium tracking-[-0.02em] text-[#121212] dark:text-[#F5F3EE] leading-snug">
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
            className="inline-flex items-center justify-between gap-2 pt-2.5 border-t border-[#EFECE6] dark:border-[#262522] text-xs font-medium text-[#121212] dark:text-[#F5F3EE] group-hover:opacity-100 opacity-80 transition-opacity"
          >
            <span>Profile PDF</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.6}
            />
          </a>
        )}
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#141414] dark:bg-[#F5F3EE] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
    </motion.article>
  );
}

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
      className="group relative flex flex-col rounded-[14px] eng-card overflow-hidden transition-colors duration-300"
    >
      <div className="aspect-[4/5] w-full eng-surface-muted overflow-hidden flex items-center justify-center relative">
        {showImage ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top grayscale-[18%] transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:grayscale-0 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="eng-display text-3xl eng-ink-muted transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105">
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="eng-display text-[17px] font-medium tracking-[-0.02em] eng-ink leading-snug">
            {member.name}
          </h3>
          {member.designation && (
            <p className="mt-1 text-xs eng-ink-muted leading-snug">
              {member.designation}
            </p>
          )}
        </div>

        {member.profileUrl && (
          <a
            href={member.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between gap-2 pt-2.5 border-t eng-rule-soft text-xs font-medium eng-ink opacity-85 group-hover:opacity-100 transition-opacity"
          >
            <span>Profile PDF</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.6}
            />
          </a>
        )}
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 eng-underline-bar transition-transform duration-500 motion-reduce:transition-none group-hover:scale-x-100"
      />
    </motion.article>
  );
}

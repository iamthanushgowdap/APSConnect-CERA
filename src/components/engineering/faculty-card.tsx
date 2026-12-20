"use client";

import React, { useState } from "react";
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
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="group flex flex-col eng-faculty-card overflow-hidden"
    >
      <div className="aspect-[4/5] w-full eng-paper-3 overflow-hidden flex items-center justify-center">
        {showImage ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <span className="eng-display text-3xl font-bold eng-muted">
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="eng-display text-[17px] font-bold tracking-[-0.015em] eng-ink leading-snug">
            {member.name}
          </h3>
          {member.designation && (
            <p className="mt-1 text-xs eng-muted leading-snug">
              {member.designation}
            </p>
          )}
        </div>

        {member.profileUrl && (
          <a
            href={member.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pt-2.5 border-t eng-rule text-xs font-medium eng-ink eng-link self-start"
          >
            Profile PDF
          </a>
        )}
      </div>
    </motion.article>
  );
}

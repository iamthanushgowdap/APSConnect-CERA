"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { RevealBlock } from "@/components/engineering/eng-motion";
import { NAAC_DATA } from "@/data/aps-engineering";

export default function NaacPage() {
  return (
    <EngShell>
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Home
          </Link>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-mono text-[#1E3A5F] dark:text-[#60A5FA] uppercase tracking-[0.16em]">
              {NAAC_DATA.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {NAAC_DATA.title}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-[65ch]">
              {NAAC_DATA.intro}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-[6px] bg-[#F6F7F8] dark:bg-[#0B1016]">
            {NAAC_DATA.stats.map((stat, idx) => (
              <RevealBlock
                key={stat.label}
                delay={idx * 0.05}
                className="p-6 sm:p-7"
              >
                <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        {NAAC_DATA.sections.map((section, sIdx) => (
          <RevealBlock key={section.title} delay={sIdx * 0.05} className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-3">
              {section.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {section.documents.map((doc) => (
                <a
                  key={doc.href}
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 p-4 rounded-[6px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] hover:border-[#1E3A5F] dark:hover:border-[#60A5FA] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText
                      className="h-5 w-5 shrink-0 mt-0.5 text-[#1E3A5F] dark:text-[#60A5FA]"
                      strokeWidth={1.5}
                    />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug">
                      {doc.label}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#1E3A5F] dark:text-[#60A5FA] shrink-0">
                    PDF
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                </a>
              ))}
            </div>
          </RevealBlock>
        ))}
      </section>
    </EngShell>
  );
}

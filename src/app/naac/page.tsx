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
      <section className="border-b eng-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm eng-ink-muted hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>Home</span>
          </Link>

          <div className="max-w-3xl space-y-4">
            <h1 className="eng-display text-4xl sm:text-5xl lg:text-[4rem] font-medium tracking-[-0.035em] leading-[1.02] eng-ink">
              NAAC and IQAC
            </h1>
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed eng-ink-secondary max-w-[65ch]">
              {NAAC_DATA.intro}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 border eng-rule rounded-[12px] eng-surface-alt overflow-hidden">
            {NAAC_DATA.stats.map((stat, idx) => (
              <RevealBlock
                key={stat.label}
                delay={idx * 0.04}
                className={`p-6 sm:p-8 eng-rule ${
                  idx % 2 === 1 ? "border-l" : ""
                } ${idx >= 2 ? "border-t lg:border-t-0" : ""} ${
                  idx > 0 ? "lg:border-l" : ""
                }`}
              >
                <p className="eng-display text-3xl sm:text-4xl lg:text-5xl eng-ink tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs sm:text-sm eng-ink-muted">
                  {stat.label}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        {NAAC_DATA.sections.map((section, sIdx) => (
          <RevealBlock
            key={section.title}
            delay={sIdx * 0.04}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start"
          >
            <div className="lg:col-span-4 space-y-1">
              <span className="eng-display text-2xl eng-ink-subtle tabular-nums">
                {String(sIdx + 1).padStart(2, "0")}
              </span>
              <h2 className="eng-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] eng-ink">
                {section.title}
              </h2>
            </div>

            <div className="lg:col-span-8 border-t eng-rule divide-y eng-divide">
              {section.documents.map((doc) => (
                <a
                  key={doc.href}
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex items-center justify-between gap-4 py-4 sm:py-5 px-3 -mx-3 rounded-[8px] transition-colors duration-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText
                      className="h-4 w-4 shrink-0 mt-1 eng-ink"
                      strokeWidth={1.5}
                    />
                    <span className="text-sm sm:text-[15px] font-medium eng-ink leading-snug">
                      {doc.label}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs eng-ink-muted shrink-0">
                    <span>PDF</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.5}
                    />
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

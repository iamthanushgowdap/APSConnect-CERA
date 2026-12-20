"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { RevealBlock } from "@/components/engineering/eng-motion";
import { NAAC_DATA } from "@/data/aps-engineering";

export default function NaacPage() {
  return (
    <EngShell>
      {/* Flat Ultramarine Header */}
      <section className="eng-field">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 pb-14 sm:pb-18 space-y-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm eng-field-muted hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            <span>Home</span>
          </Link>

          <div className="max-w-3xl space-y-4">
            <h1 className="eng-display text-4xl sm:text-5xl lg:text-[4.25rem] font-bold tracking-[-0.04em] leading-[0.98]">
              NAAC and IQAC
            </h1>
            <p className="text-base sm:text-lg leading-relaxed eng-field-muted max-w-[62ch]">
              {NAAC_DATA.intro}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-white/25">
            {NAAC_DATA.stats.map((stat) => (
              <div key={stat.label}>
                <p className="eng-display text-4xl sm:text-5xl font-bold tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs sm:text-sm eng-field-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 space-y-16">
        {NAAC_DATA.sections.map((section, sIdx) => (
          <RevealBlock
            key={section.title}
            delay={sIdx * 0.04}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start"
          >
            <div className="lg:col-span-4">
              <h2 className="eng-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] eng-ink">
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
                  className="flex items-center justify-between gap-4 py-4 sm:py-5 eng-ink eng-link"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText
                      className="h-4 w-4 shrink-0 mt-1 eng-ink"
                      strokeWidth={1.6}
                    />
                    <span className="text-sm sm:text-[15px] font-medium leading-snug">
                      {doc.label}
                    </span>
                  </div>
                  <span className="text-xs font-medium eng-muted shrink-0">PDF</span>
                </a>
              ))}
            </div>
          </RevealBlock>
        ))}
      </section>
    </EngShell>
  );
}

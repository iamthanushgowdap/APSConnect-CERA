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
      {/* Editorial Hero Header */}
      <section className="border-b border-[#E6E3DD] dark:border-[#242320] bg-white dark:bg-[#141413]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#6F6E6A] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Home
          </Link>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B] uppercase tracking-[0.16em]">
              {NAAC_DATA.eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-medium tracking-[-0.04em] leading-[1.0] text-[#121212] dark:text-[#F5F3EE]">
              Accreditation &amp; <em className="italic font-normal">quality assurance.</em>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB] max-w-[65ch]">
              {NAAC_DATA.intro}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E6E3DD] dark:border-[#2A2926] rounded-[12px] bg-[#FBFAF7] dark:bg-[#181816] overflow-hidden">
            {NAAC_DATA.stats.map((stat, idx) => (
              <RevealBlock
                key={stat.label}
                delay={idx * 0.05}
                className={`p-6 sm:p-8 border-[#E6E3DD] dark:border-[#2A2926] ${
                  idx % 2 === 1 ? "border-l" : ""
                } ${idx >= 2 ? "border-t lg:border-t-0" : ""} ${
                  idx > 0 ? "lg:border-l" : ""
                }`}
              >
                <p className="font-display italic text-3xl sm:text-4xl lg:text-5xl text-[#121212] dark:text-[#F5F3EE] tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-[#6F6E6A] dark:text-[#A3A19B]">
                  {stat.label}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Hairline Editorial Document Ledgers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        {NAAC_DATA.sections.map((section, sIdx) => (
          <RevealBlock key={section.title} delay={sIdx * 0.05} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-1">
              <span className="font-display italic text-2xl text-[#8B8A87]">
                {String(sIdx + 1).padStart(2, "0")}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                {section.title}
              </h2>
            </div>

            <div className="lg:col-span-8 border-t border-[#E6E3DD] dark:border-[#262522] divide-y divide-[#E6E3DD] dark:divide-[#262522]">
              {section.documents.map((doc) => (
                <a
                  key={doc.href}
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex items-center justify-between gap-4 py-4 sm:py-5 px-3 -mx-3 rounded-[8px] transition-colors duration-200 hover:bg-white dark:hover:bg-[#171614]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText
                      className="h-4 w-4 shrink-0 mt-1 text-[#121212] dark:text-[#F5F3EE]"
                      strokeWidth={1.5}
                    />
                    <span className="text-sm sm:text-[15px] font-medium text-[#121212] dark:text-[#F5F3EE] leading-snug">
                      {doc.label}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B] shrink-0">
                    PDF
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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

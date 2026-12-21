"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import { ArcadeShell } from "@/components/engineering/arcade-shell";
import { NAAC_DATA } from "@/data/aps-engineering";

export default function NaacPage() {
  return (
    <ArcadeShell>
      {/* Header Band */}
      <section className="max-w-[1436px] mx-auto px-4 sm:px-7 lg:px-[46px] pt-10 sm:pt-16 pb-14 sm:pb-16 space-y-8 border-b border-[#f3f4f6]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[12px] bg-[#f4f4f4] text-sm font-medium text-[#484848] hover:bg-[#e7e7e7] hover:text-black transition-colors"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>Home</span>
        </Link>

        <div className="space-y-4 max-w-3xl">
          <h1 className="text-[36px] sm:text-[48px] lg:text-[56px] font-normal tracking-[-0.03em] leading-[1.06] text-black">
            NAAC &amp; IQAC
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-[#717171] max-w-[62ch]">
            {NAAC_DATA.intro}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
          {NAAC_DATA.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[24px] bg-[#fafafa] border border-black/[0.06] p-6"
            >
              <p className="text-3xl sm:text-[40px] font-medium tracking-[-0.03em] text-black tabular-nums leading-none">
                {stat.value}
              </p>
              <p className="mt-2.5 text-xs sm:text-sm text-[#717171]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Document Sections */}
      <section className="max-w-[1436px] mx-auto px-4 sm:px-7 lg:px-[46px] py-16 sm:py-24 space-y-14">
        {NAAC_DATA.sections.map((section) => (
          <div
            key={section.title}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start pb-14 border-b border-[#f3f4f6] last:border-b-0 last:pb-0"
          >
            <div className="lg:col-span-4">
              <h2 className="text-2xl sm:text-[28px] font-normal tracking-[-0.02em] text-black">
                {section.title}
              </h2>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {section.documents.map((doc) => (
                <a
                  key={doc.href}
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-[20px] bg-[#fafafa] border border-black/[0.06] p-5 flex items-start justify-between gap-3 transition-[background-color,border-color] duration-150 hover:bg-[#f4f4f4] hover:border-black/[0.1]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="h-8 w-8 rounded-[10px] bg-white border border-black/[0.06] grid place-items-center shrink-0">
                      <FileText className="h-4 w-4 text-black" strokeWidth={1.6} />
                    </span>
                    <span className="text-sm font-medium text-black leading-snug pt-1">
                      {doc.label}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 mt-1.5 text-[#717171] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.6}
                  />
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
    </ArcadeShell>
  );
}

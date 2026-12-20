"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { RevealBlock } from "@/components/engineering/eng-motion";
import {
  DEPARTMENT_CATEGORIES,
  DEPARTMENTS,
  type EngDepartment,
} from "@/data/aps-engineering";

const ORDERED_GROUPS: EngDepartment["category"][] = [
  "Undergraduate Engineering",
  "Postgraduate",
  "Sciences & Humanities",
  "Centres",
];

export default function DepartmentsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const grouped = useMemo(() => {
    const groups =
      selectedCategory === "All"
        ? ORDERED_GROUPS
        : ORDERED_GROUPS.filter((g) => g === selectedCategory);

    return groups
      .map((category) => ({
        category,
        items: DEPARTMENTS.filter((d) => d.category === category),
      }))
      .filter((g) => g.items.length > 0);
  }, [selectedCategory]);

  return (
    <EngShell>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-10">
        <RevealBlock className="max-w-3xl space-y-4">
          <p className="text-xs font-mono text-[#1E3A5F] dark:text-[#60A5FA] uppercase tracking-[0.16em]">
            Academics
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Departments
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-[65ch]">
            Academic departments at APS College of Engineering: overview, vision and mission, faculty, laboratories, syllabus and course materials.
          </p>
        </RevealBlock>

        {/* Category Filter Tabs (square architectural tabs, zero pills) */}
        <div
          role="tablist"
          aria-label="Filter departments by category"
          className="mt-10 flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-4"
        >
          {DEPARTMENT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`h-9 px-3.5 rounded-[4px] text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#1E3A5F] dark:bg-[#60A5FA] text-white dark:text-[#0B1016] border-[#1E3A5F] dark:border-[#60A5FA]"
                    : "bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-slate-500 dark:hover:border-slate-500"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24 space-y-16">
        {grouped.map((group) => (
          <div key={group.category} className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {group.category}
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {group.items.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {group.items.map((dept, idx) => (
                <RevealBlock key={dept.slug} delay={idx * 0.04} className="h-full">
                  <Link
                    href={`/departments/${dept.slug}` as any}
                    className="group h-full flex flex-col justify-between border border-slate-200 dark:border-slate-800 rounded-[6px] bg-white dark:bg-[#111820] p-6 hover:border-[#1E3A5F] dark:hover:border-[#60A5FA] transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium text-[#1E3A5F] dark:text-[#60A5FA]">
                          {dept.shortName}
                        </span>
                        {dept.stats[0] && (
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {dept.stats[0].label === "Established"
                              ? `Est. ${dept.stats[0].value}`
                              : `${dept.stats[0].value} ${dept.stats[0].label}`}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-[#1E3A5F] dark:group-hover:text-[#60A5FA] transition-colors">
                        {dept.name}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {dept.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-medium text-[#1E3A5F] dark:text-[#60A5FA]">
                      <span>View department</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        strokeWidth={1.5}
                      />
                    </div>
                  </Link>
                </RevealBlock>
              ))}
            </div>
          </div>
        ))}
      </section>
    </EngShell>
  );
}

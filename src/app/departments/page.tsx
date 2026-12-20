"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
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
      {/* Flat Ultramarine Header Band */}
      <section className="eng-field">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <h1 className="eng-display text-4xl sm:text-5xl lg:text-[4.25rem] font-bold tracking-[-0.04em] leading-[0.98]">
              Academic departments
            </h1>
            <p className="text-base sm:text-lg eng-field-muted max-w-[54ch]">
              Overview, faculty, laboratories, syllabus, and course materials across all 11 departments.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="eng-display text-6xl sm:text-7xl font-bold leading-none tabular-nums">
              {DEPARTMENTS.length}
            </p>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-24 space-y-14">
        <div
          role="tablist"
          aria-label="Filter departments by category"
          className="flex items-center gap-6 overflow-x-auto pb-2 border-b eng-rule [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                className={`relative pb-2 text-sm sm:text-[15px] font-medium whitespace-nowrap transition-colors ${
                  active ? "eng-mark-text" : "eng-muted hover:opacity-100"
                }`}
              >
                {category}
                {active && (
                  <motion.span
                    layoutId="dept-page-tab-line"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute left-0 right-0 -bottom-px h-[2px] eng-underline-active"
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-16"
          >
            {grouped.map((group) => (
              <div key={group.category} className="space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="eng-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] eng-ink">
                    {group.category}
                  </h2>
                  <span className="eng-display text-2xl font-bold eng-muted tabular-nums">
                    {group.items.length}
                  </span>
                </div>

                <div className="border-t eng-rule divide-y eng-divide">
                  {group.items.map((dept, idx) => (
                    <RevealBlock key={dept.slug} delay={idx * 0.03}>
                      <Link
                        href={`/departments/${dept.slug}` as any}
                        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-8 py-5 sm:py-6 transition-opacity hover:opacity-75"
                      >
                        <h3 className="eng-display text-xl sm:text-2xl font-bold tracking-[-0.02em] eng-ink leading-snug">
                          {dept.name}
                        </h3>

                        <div className="flex items-center gap-6 shrink-0 text-sm eng-muted tabular-nums">
                          <span>
                            {dept.stats[0]
                              ? dept.stats[0].label === "Established"
                                ? `Est. ${dept.stats[0].value}`
                                : `${dept.stats[0].value} ${dept.stats[0].label}`
                              : dept.shortName}
                          </span>
                          {dept.faculty.length > 0 && (
                            <span className="w-24 sm:text-right">{dept.faculty.length} faculty</span>
                          )}
                          <span className="hidden sm:inline-block eng-link font-medium eng-ink">
                            Open
                          </span>
                        </div>
                      </Link>
                    </RevealBlock>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </section>
    </EngShell>
  );
}

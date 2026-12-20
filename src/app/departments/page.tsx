"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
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
          <h1 className="eng-display text-4xl sm:text-5xl lg:text-[4rem] font-medium tracking-[-0.035em] leading-[1.02] eng-ink">
            Academic departments
          </h1>
          <p className="text-sm sm:text-base lg:text-lg eng-ink-muted leading-relaxed max-w-[60ch]">
            Overview, faculty, laboratories, syllabus, and course materials across all 11 departments.
          </p>
        </RevealBlock>

        <div
          role="tablist"
          aria-label="Filter departments by category"
          className="mt-10 flex items-center gap-6 overflow-x-auto pb-1 border-b eng-rule [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? "eng-ink" : "eng-ink-muted hover:opacity-100"
                }`}
              >
                {category}
                {active && (
                  <motion.span
                    layoutId="dept-page-tab-line"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute left-0 right-0 -bottom-px h-[2px] eng-underline-bar"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-16"
          >
            {grouped.map((group) => (
              <div key={group.category}>
                <div className="flex items-baseline justify-between border-b eng-rule-strong pb-3.5">
                  <h2 className="eng-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] eng-ink">
                    {group.category}
                  </h2>
                  <span className="eng-display text-xl eng-ink-subtle tabular-nums">
                    {String(group.items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="divide-y eng-divide">
                  {group.items.map((dept, idx) => (
                    <RevealBlock key={dept.slug} delay={idx * 0.035}>
                      <Link
                        href={`/departments/${dept.slug}` as any}
                        className="group flex items-center justify-between gap-4 sm:gap-8 py-5 sm:py-6 px-2 -mx-2 rounded-[10px] transition-colors duration-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                      >
                        <div className="flex items-baseline gap-4 sm:gap-7 min-w-0">
                          <span className="eng-display text-lg sm:text-2xl eng-ink-subtle opacity-60 leading-none shrink-0 tabular-nums transition-opacity duration-200 group-hover:opacity-100">
                            {String(idx + 1).padStart(2, "0")}
                          </span>

                          <div className="min-w-0">
                            <h3 className="eng-display text-xl sm:text-2xl font-medium tracking-[-0.02em] eng-ink leading-snug">
                              {dept.name}
                            </h3>
                            <p className="mt-1 text-xs eng-ink-muted tabular-nums">
                              {dept.stats[0]
                                ? dept.stats[0].label === "Established"
                                  ? `Est. ${dept.stats[0].value}`
                                  : `${dept.stats[0].value} ${dept.stats[0].label}`
                                : dept.shortName}
                              {dept.faculty.length > 0
                                ? `, ${dept.faculty.length} faculty`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <ArrowUpRight
                          className="h-5 w-5 shrink-0 eng-ink-muted transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          strokeWidth={1.5}
                        />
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

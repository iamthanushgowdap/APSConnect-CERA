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
          <div className="flex items-center gap-3 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
            <span className="h-[1px] w-7 bg-[#141414] dark:bg-[#F5F3EE]" />
            <span>Academics</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-medium tracking-[-0.04em] leading-[1.0] text-[#121212] dark:text-[#F5F3EE]">
            All academic <em className="italic font-normal">departments.</em>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-[#6F6E6A] dark:text-[#A3A19B] leading-relaxed max-w-[64ch]">
            Academic departments at APS College of Engineering: overview, vision and mission, faculty, laboratories, syllabus and course materials.
          </p>
        </RevealBlock>

        {/* Animated Underline Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter departments by category"
          className="mt-10 flex items-center gap-6 overflow-x-auto pb-1 border-b border-[#E6E3DD] dark:border-[#262522] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                  active
                    ? "text-[#121212] dark:text-[#F5F3EE]"
                    : "text-[#6F6E6A] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE]"
                }`}
              >
                {category}
                {active && (
                  <motion.span
                    layoutId="dept-page-tab-line"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#141414] dark:bg-[#F5F3EE]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Open Hairline Editorial Index (Zero Generic Box Grids) */}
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
                <div className="flex items-baseline justify-between border-b border-[#141414]/20 dark:border-white/20 pb-3.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                    {group.category}
                  </h2>
                  <span className="font-display italic text-xl text-[#8B8A87] tabular-nums">
                    {String(group.items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="divide-y divide-[#E4E0D8] dark:divide-[#262522]">
                  {group.items.map((dept, idx) => (
                    <RevealBlock key={dept.slug} delay={idx * 0.035}>
                      <Link
                        href={`/departments/${dept.slug}` as any}
                        className="group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start md:items-center py-6 sm:py-7 active:bg-black/[0.03] dark:active:bg-white/[0.04] transition-colors"
                      >
                        <div className="md:col-span-2 flex items-center gap-3">
                          <span className="font-display italic text-2xl text-[#B5B2A8] dark:text-[#4D4B45] leading-none tabular-nums transition-colors group-hover:text-[#121212] dark:group-hover:text-[#F5F3EE]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-[#121212] dark:text-[#F5F3EE]">
                            {dept.shortName}
                          </span>
                        </div>

                        <div className="md:col-span-4 space-y-1">
                          <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE] leading-snug">
                            {dept.name}
                          </h3>
                          <p className="text-[11px] font-mono text-[#6F6E6A] dark:text-[#A3A19B] tabular-nums">
                            {dept.stats[0]
                              ? dept.stats[0].label === "Established"
                                ? `Est. ${dept.stats[0].value}`
                                : `${dept.stats[0].value} ${dept.stats[0].label}`
                              : ""}
                            {dept.faculty.length > 0
                              ? `${dept.stats[0] ? " · " : ""}${dept.faculty.length} faculty`
                              : ""}
                          </p>
                        </div>

                        <p className="md:col-span-5 text-sm text-[#6F6E6A] dark:text-[#A3A19B] leading-relaxed line-clamp-2">
                          {dept.summary}
                        </p>

                        <div className="md:col-span-1 flex md:justify-end">
                          <span className="h-9 w-9 rounded-[8px] border border-[#E4E0D8] dark:border-[#32312D] grid place-items-center text-[#121212] dark:text-[#F5F3EE] transition-all duration-200 group-hover:bg-[#141414] group-hover:text-[#FBFAF7] group-hover:border-[#141414] dark:group-hover:bg-[#F5F3EE] dark:group-hover:text-[#121212] dark:group-hover:border-[#F5F3EE]">
                            <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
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

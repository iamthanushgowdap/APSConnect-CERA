"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { RevealBlock } from "@/components/engineering/eng-motion";
import { EditorialCard } from "@/components/engineering/editorial-card";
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
              <div key={group.category} className="space-y-6">
                <div className="flex items-baseline justify-between border-b border-[#E6E3DD] dark:border-[#262522] pb-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                    {group.category}
                  </h2>
                  <span className="font-display italic text-xl text-[#8B8A87] tabular-nums">
                    {String(group.items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.items.map((dept, idx) => (
                    <RevealBlock key={dept.slug} delay={idx * 0.04} className="h-full">
                      <EditorialCard className="h-full" lift={-5}>
                        <Link
                          href={`/departments/${dept.slug}` as any}
                          className="h-full flex flex-col justify-between p-6"
                        >
                          <div className="space-y-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-[5px] bg-[#F4F2ED] dark:bg-[#242320] border border-[#E6E3DD] dark:border-[#32312D] text-[#121212] dark:text-[#F5F3EE] transition-colors group-hover:bg-[#141414] group-hover:text-[#FBFAF7] dark:group-hover:bg-[#F5F3EE] dark:group-hover:text-[#121212]">
                                {dept.shortName}
                              </span>
                              {dept.stats[0] && (
                                <span className="text-[11px] font-mono text-[#6F6E6A] dark:text-[#A3A19B] tabular-nums">
                                  {dept.stats[0].label === "Established"
                                    ? `Est. ${dept.stats[0].value}`
                                    : `${dept.stats[0].value} ${dept.stats[0].label}`}
                                </span>
                              )}
                            </div>

                            <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE] leading-snug">
                              {dept.name}
                            </h3>

                            <p className="text-sm text-[#6F6E6A] dark:text-[#A3A19B] leading-relaxed line-clamp-3">
                              {dept.summary}
                            </p>
                          </div>

                          <div className="mt-6 pt-4 border-t border-[#F0EDE7] dark:border-[#262522] flex items-center justify-between text-xs sm:text-sm font-medium text-[#121212] dark:text-[#F5F3EE]">
                            <span>
                              {dept.faculty.length > 0
                                ? `${dept.faculty.length} faculty members`
                                : "View details"}
                            </span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                              strokeWidth={1.6}
                            />
                          </div>
                        </Link>
                      </EditorialCard>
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

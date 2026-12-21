"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ArcadeShell } from "@/components/engineering/arcade-shell";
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
  const reduce = useReducedMotion();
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
    <ArcadeShell>
      {/* Header Band */}
      <section className="max-w-[1436px] mx-auto px-4 sm:px-7 lg:px-[46px] pt-16 sm:pt-24 pb-10 sm:pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-[36px] sm:text-[48px] lg:text-[56px] font-normal tracking-[-0.03em] leading-[1.08] text-black">
              Academic departments
            </h1>
            <p className="text-base sm:text-lg text-[#717171] leading-relaxed">
              Overview, faculty, laboratories, syllabus, and course materials across all{" "}
              {DEPARTMENTS.length} departments on the Somanahalli campus.
            </p>
          </div>
          <span className="inline-flex items-center justify-center self-start sm:self-end h-11 px-5 rounded-[16px] bg-[#f4f4f4] text-black text-sm font-medium tabular-nums shrink-0">
            {DEPARTMENTS.length} departments
          </span>
        </div>
      </section>

      {/* Category Filter Pills & Cards */}
      <section className="max-w-[1436px] mx-auto px-4 sm:px-7 lg:px-[46px] pb-24 sm:pb-32 space-y-14">
        <div
          role="tablist"
          aria-label="Filter departments by category"
          className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                className={`relative h-10 px-4 rounded-[14px] text-sm font-medium whitespace-nowrap transition-colors shrink-0 ${
                  active
                    ? "bg-black text-white"
                    : "bg-[#f4f4f4] text-[#484848] hover:bg-[#e7e7e7] hover:text-black"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={reduce ? undefined : { opacity: 0, y: 10 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-16"
          >
            {grouped.map((group) => (
              <div key={group.category} className="space-y-6">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#f3f4f6] pb-4">
                  <h2 className="text-2xl sm:text-[32px] font-normal tracking-[-0.02em] text-black">
                    {group.category}
                  </h2>
                  <span className="text-sm text-[#717171] tabular-nums">
                    {group.items.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.items.map((dept) => (
                    <Link
                      key={dept.slug}
                      href={`/departments/${dept.slug}` as any}
                      className="group relative rounded-[24px] bg-[#fafafa] border border-black/[0.06] p-6 sm:p-8 flex flex-col justify-between gap-8 transition-[transform,background-color,border-color] duration-200 hover:bg-[#f4f4f4] hover:border-black/[0.1] active:scale-[0.99]"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="text-xl sm:text-[24px] font-normal tracking-[-0.015em] leading-[1.2] text-black">
                            {dept.name}
                          </h3>
                          <span className="h-9 w-9 rounded-[12px] bg-white border border-black/[0.06] grid place-items-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <ArrowUpRight className="h-4 w-4 text-black" strokeWidth={1.6} />
                          </span>
                        </div>
                        <p className="text-sm sm:text-[15px] text-[#717171] leading-relaxed line-clamp-2">
                          {dept.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        {dept.stats[0] && (
                          <span className="inline-flex items-center h-8 px-3 rounded-[10px] bg-white border border-black/[0.06] text-xs font-medium text-[#484848] tabular-nums">
                            {dept.stats[0].label === "Established"
                              ? `Est. ${dept.stats[0].value}`
                              : `${dept.stats[0].value} ${dept.stats[0].label}`}
                          </span>
                        )}
                        {dept.faculty.length > 0 && (
                          <span className="inline-flex items-center h-8 px-3 rounded-[10px] bg-white border border-black/[0.06] text-xs font-medium text-[#484848] tabular-nums">
                            {dept.faculty.length} faculty
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </section>
    </ArcadeShell>
  );
}

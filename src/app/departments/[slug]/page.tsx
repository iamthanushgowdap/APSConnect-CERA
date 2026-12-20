"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  FlaskConical,
  Handshake,
} from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { RevealBlock } from "@/components/engineering/eng-motion";
import { EditorialCard } from "@/components/engineering/editorial-card";
import { FacultyCard } from "@/components/engineering/faculty-card";
import { getDepartmentBySlug } from "@/data/aps-engineering";

function LinkLedger({
  title,
  links,
  icon: Icon,
}: {
  title: string;
  links: { label: string; href: string }[];
  icon: React.ElementType;
}) {
  return (
    <div className="space-y-3.5">
      <h3 className="text-sm font-mono text-[#6F6E6A] dark:text-[#A3A19B] flex items-center gap-2">
        <Icon className="h-4 w-4 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
        <span>{title}</span>
      </h3>
      <div className="border-t border-[#E6E3DD] dark:border-[#262522] divide-y divide-[#E6E3DD] dark:divide-[#262522]">
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 py-3.5 text-sm text-[#121212] dark:text-[#F5F3EE] hover:opacity-70 transition-opacity"
          >
            <span className="leading-snug">{link.label}</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#6F6E6A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

export default function DepartmentDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const dept = getDepartmentBySlug(slug);

  const sectionNav = useMemo(() => {
    if (!dept) return [];
    const items: { id: string; label: string }[] = [];
    if (dept.vision || (dept.mission && dept.mission.length > 0)) {
      items.push({ id: "vision", label: "Vision & Mission" });
    }
    if ((dept.peos && dept.peos.length > 0) || (dept.psos && dept.psos.length > 0)) {
      items.push({ id: "outcomes", label: "PEOs & PSOs" });
    }
    if (dept.faculty.length > 0) {
      items.push({ id: "faculty", label: "Faculty" });
    }
    if ((dept.laboratories && dept.laboratories.length > 0) || dept.facilitiesText) {
      items.push({ id: "labs", label: "Laboratories" });
    }
    if (
      (dept.schemeAndSyllabus && dept.schemeAndSyllabus.length > 0) ||
      (dept.courseMaterials && dept.courseMaterials.length > 0) ||
      (dept.questionPapers && dept.questionPapers.length > 0) ||
      (dept.mous && dept.mous.length > 0) ||
      (dept.activitiesLinks && dept.activitiesLinks.length > 0)
    ) {
      items.push({ id: "curriculum", label: "Curriculum & MOUs" });
    }
    if (
      (dept.researchText && dept.researchText.length > 0) ||
      (dept.researchLinks && dept.researchLinks.length > 0)
    ) {
      items.push({ id: "research", label: "Research" });
    }
    return items;
  }, [dept]);

  if (!dept) {
    return (
      <EngShell>
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#121212] dark:text-[#F5F3EE]">
            Department not found.
          </h1>
          <p className="text-sm sm:text-base text-[#6F6E6A] dark:text-[#A3A19B]">
            The requested department page does not exist.
          </p>
          <Link
            href="/departments"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Departments
          </Link>
        </section>
      </EngShell>
    );
  }

  return (
    <EngShell>
      {/* Editorial Header */}
      <section className="border-b border-[#E6E3DD] dark:border-[#242320] bg-white dark:bg-[#141413]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-sm text-[#6F6E6A] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            All departments
          </Link>

          <div className="space-y-4 max-w-4xl">
            <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B] uppercase tracking-[0.16em]">
              {dept.category}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.04em] leading-[1.03] text-[#121212] dark:text-[#F5F3EE]">
              {dept.name}
            </h1>
            {dept.description && (
              <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB] max-w-[68ch]">
                {dept.description}
              </p>
            )}
          </div>

          {dept.stats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-7 border-t border-[#ECE9E2] dark:border-[#262522] max-w-2xl">
              {dept.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display italic text-3xl sm:text-4xl text-[#121212] dark:text-[#F5F3EE] tabular-nums leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#6F6E6A] dark:text-[#A3A19B]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Mobile / Tablet Jump Strip */}
      {sectionNav.length > 1 && (
        <div className="lg:hidden sticky top-16 sm:top-[72px] z-40 border-b border-[#E6E3DD] dark:border-[#262522] bg-[#FBFAF7]/95 dark:bg-[#10100F]/95 backdrop-blur-sm">
          <div className="px-4 sm:px-6 py-2.5 flex items-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sectionNav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium text-[#5C5B57] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Split Layout: Sticky Left Index + Editorial Content Chapters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Desktop Chapter Sidebar */}
          {sectionNav.length > 1 && (
            <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 space-y-5">
              <p className="text-xs font-mono text-[#8B8A87]">On this page</p>
              <nav aria-label="Department sections" className="space-y-1 border-l border-[#E6E3DD] dark:border-[#262522]">
                {sectionNav.map((item, idx) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="flex items-center gap-2.5 pl-4 py-2 text-sm text-[#5C5B57] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE] transition-colors"
                  >
                    <span className="font-mono text-[10px] text-[#8B8A87]">
                      0{idx + 1}
                    </span>
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            </aside>
          )}

          {/* Content Chapters */}
          <div
            className={`${
              sectionNav.length > 1 ? "lg:col-span-9" : "lg:col-span-12"
            } space-y-16 sm:space-y-20`}
          >
            {/* Vision & Mission */}
            {(dept.vision || (dept.mission && dept.mission.length > 0)) && (
              <RevealBlock id="vision" className="scroll-mt-28 space-y-8">
                {dept.vision && (
                  <div className="space-y-3">
                    <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                      Vision
                    </h2>
                    <blockquote className="font-display italic text-xl sm:text-2xl leading-relaxed text-[#121212] dark:text-[#F5F3EE] border-l-2 border-[#141414] dark:border-[#F5F3EE] pl-6">
                      {dept.vision}
                    </blockquote>
                  </div>
                )}

                {dept.mission && dept.mission.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                      Mission
                    </h2>
                    <ul className="divide-y divide-[#ECE9E2] dark:divide-[#262522] border-y border-[#ECE9E2] dark:border-[#262522]">
                      {dept.mission.map((item, idx) => (
                        <li
                          key={idx}
                          className="py-4 flex items-start gap-4 text-sm sm:text-base leading-relaxed text-[#4A4945] dark:text-[#B5B2AB]"
                        >
                          <span className="font-display italic text-xl text-[#8B8A87] shrink-0 leading-none mt-0.5">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </RevealBlock>
            )}

            {/* PEOs & PSOs */}
            {((dept.peos && dept.peos.length > 0) || (dept.psos && dept.psos.length > 0)) && (
              <RevealBlock
                id="outcomes"
                className="scroll-mt-28 grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E6E3DD] dark:border-[#262522] pt-14"
              >
                {dept.peos && dept.peos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                      Program Educational Objectives
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB]">
                      {dept.peos.map((item, idx) => (
                        <li
                          key={idx}
                          className="p-4 rounded-[10px] border border-[#E6E3DD] dark:border-[#2A2926] bg-white dark:bg-[#161614]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {dept.psos && dept.psos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                      Program Specific Outcomes
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB]">
                      {dept.psos.map((item, idx) => (
                        <li
                          key={idx}
                          className="p-4 rounded-[10px] border border-[#E6E3DD] dark:border-[#2A2926] bg-white dark:bg-[#161614]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </RevealBlock>
            )}

            {/* Faculty */}
            {dept.faculty.length > 0 && (
              <RevealBlock
                id="faculty"
                className="scroll-mt-28 space-y-6 border-t border-[#E6E3DD] dark:border-[#262522] pt-14"
              >
                <div className="space-y-1.5">
                  <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                    Faculty
                  </h2>
                  {dept.facultyNote && (
                    <p className="text-sm text-[#6F6E6A] dark:text-[#A3A19B]">
                      {dept.facultyNote}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {dept.faculty.map((member) => (
                    <FacultyCard key={member.name} member={member} />
                  ))}
                </div>
              </RevealBlock>
            )}

            {/* Laboratories & Facilities */}
            {((dept.laboratories && dept.laboratories.length > 0) || dept.facilitiesText) && (
              <RevealBlock
                id="labs"
                className="scroll-mt-28 space-y-5 border-t border-[#E6E3DD] dark:border-[#262522] pt-14"
              >
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE] flex items-center gap-3">
                  <FlaskConical className="h-6 w-6" strokeWidth={1.5} />
                  <span>Laboratories &amp; Facilities</span>
                </h2>

                {dept.facilitiesText && (
                  <p className="text-sm sm:text-base leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB] max-w-[70ch]">
                    {dept.facilitiesText}
                  </p>
                )}

                {dept.laboratories && dept.laboratories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {dept.laboratories.map((lab, idx) => (
                      <EditorialCard key={lab} lift={-3} className="rounded-[12px]">
                        <div className="flex items-baseline gap-3.5 p-4 sm:p-5">
                          <span className="font-display italic text-xl text-[#8B8A87] shrink-0 transition-colors group-hover:text-[#121212] dark:group-hover:text-[#F5F3EE]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="text-sm font-medium text-[#121212] dark:text-[#F5F3EE]">
                            {lab}
                          </span>
                        </div>
                      </EditorialCard>
                    ))}
                  </div>
                )}
              </RevealBlock>
            )}

            {/* Curriculum, Materials & MOUs */}
            {sectionNav.some((s) => s.id === "curriculum") && (
              <RevealBlock
                id="curriculum"
                className="scroll-mt-28 space-y-10 border-t border-[#E6E3DD] dark:border-[#262522] pt-14"
              >
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                  Curriculum, Materials &amp; MOUs
                </h2>

                {dept.schemeAndSyllabus && dept.schemeAndSyllabus.length > 0 && (
                  <LinkLedger
                    title="Scheme & Syllabus"
                    links={dept.schemeAndSyllabus}
                    icon={FileText}
                  />
                )}
                {dept.courseMaterials && dept.courseMaterials.length > 0 && (
                  <LinkLedger
                    title="Course Materials"
                    links={dept.courseMaterials}
                    icon={FileText}
                  />
                )}
                {dept.questionPapers && dept.questionPapers.length > 0 && (
                  <LinkLedger
                    title="Previous Year Question Papers"
                    links={dept.questionPapers}
                    icon={FileText}
                  />
                )}
                {dept.mous && dept.mous.length > 0 && (
                  <LinkLedger
                    title="MOUs & Memberships"
                    links={dept.mous}
                    icon={Handshake}
                  />
                )}
                {dept.activitiesLinks && dept.activitiesLinks.length > 0 && (
                  <LinkLedger
                    title="Departmental Events & Activities"
                    links={dept.activitiesLinks}
                    icon={FileText}
                  />
                )}
              </RevealBlock>
            )}

            {/* Research, Projects & Grants */}
            {((dept.researchText && dept.researchText.length > 0) ||
              (dept.researchLinks && dept.researchLinks.length > 0)) && (
              <RevealBlock
                id="research"
                className="scroll-mt-28 space-y-6 border-t border-[#E6E3DD] dark:border-[#262522] pt-14"
              >
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                  Research, Projects &amp; Publications
                </h2>

                {dept.researchText && dept.researchText.length > 0 && (
                  <div className="space-y-3 max-w-[72ch]">
                    {dept.researchText.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {dept.researchLinks && dept.researchLinks.length > 0 && (
                  <LinkLedger
                    title="Publications & Documents"
                    links={dept.researchLinks}
                    icon={FileText}
                  />
                )}
              </RevealBlock>
            )}
          </div>
        </div>
      </div>
    </EngShell>
  );
}

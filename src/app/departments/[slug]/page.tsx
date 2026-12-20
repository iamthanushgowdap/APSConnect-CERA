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
      <h3 className="text-sm font-medium eng-ink-muted flex items-center gap-2">
        <Icon className="h-4 w-4 eng-ink" strokeWidth={1.5} />
        <span>{title}</span>
      </h3>
      <div className="border-t eng-rule divide-y eng-divide">
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 py-3.5 text-sm eng-ink hover:opacity-75 transition-opacity"
          >
            <span className="leading-snug">{link.label}</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 eng-ink-muted transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
      items.push({ id: "vision", label: "Vision and Mission" });
    }
    if ((dept.peos && dept.peos.length > 0) || (dept.psos && dept.psos.length > 0)) {
      items.push({ id: "outcomes", label: "PEOs and PSOs" });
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
      items.push({ id: "curriculum", label: "Curriculum and MOUs" });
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
          <h1 className="eng-display text-3xl sm:text-4xl font-medium eng-ink">
            Department not found
          </h1>
          <p className="text-sm sm:text-base eng-ink-muted">
            The requested department page does not exist.
          </p>
          <Link
            href="/departments"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-[8px] eng-btn-primary text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>Back to Departments</span>
          </Link>
        </section>
      </EngShell>
    );
  }

  return (
    <EngShell>
      <section className="border-b eng-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-sm eng-ink-muted hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>All departments</span>
          </Link>

          <div className="space-y-4 max-w-4xl">
            <h1 className="eng-display text-3xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.035em] leading-[1.04] eng-ink">
              {dept.name}
            </h1>
            {dept.description && (
              <p className="text-sm sm:text-base lg:text-lg leading-relaxed eng-ink-secondary max-w-[68ch]">
                {dept.description}
              </p>
            )}
          </div>

          {dept.stats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-7 border-t eng-rule max-w-2xl">
              {dept.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="eng-display text-3xl sm:text-4xl eng-ink tabular-nums leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm eng-ink-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {sectionNav.length > 1 && (
        <div className="lg:hidden sticky top-16 sm:top-[72px] z-40 border-b eng-surface backdrop-blur-sm">
          <div className="px-4 sm:px-6 py-2.5 flex items-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sectionNav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium eng-ink-muted hover:opacity-100 whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {sectionNav.length > 1 && (
            <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 space-y-5">
              <p className="text-xs font-medium eng-ink-muted">On this page</p>
              <nav aria-label="Department sections" className="space-y-1 border-l eng-rule">
                {sectionNav.map((item, idx) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="flex items-center gap-2.5 pl-4 py-2 text-sm eng-ink-muted hover:opacity-100 transition-opacity"
                  >
                    <span className="text-xs eng-ink-subtle tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            </aside>
          )}

          <div
            className={`${
              sectionNav.length > 1 ? "lg:col-span-9" : "lg:col-span-12"
            } space-y-16 sm:space-y-20`}
          >
            {(dept.vision || (dept.mission && dept.mission.length > 0)) && (
              <RevealBlock id="vision" className="scroll-mt-28 space-y-8">
                {dept.vision && (
                  <div className="space-y-3">
                    <h2 className="eng-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] eng-ink">
                      Vision
                    </h2>
                    <blockquote className="eng-display text-xl sm:text-2xl leading-relaxed eng-ink border-l-2 eng-rule-strong pl-6">
                      {dept.vision}
                    </blockquote>
                  </div>
                )}

                {dept.mission && dept.mission.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="eng-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] eng-ink">
                      Mission
                    </h2>
                    <ul className="divide-y eng-divide border-y eng-rule">
                      {dept.mission.map((item, idx) => (
                        <li
                          key={idx}
                          className="py-4 flex items-start gap-4 text-sm sm:text-base leading-relaxed eng-ink-secondary"
                        >
                          <span className="eng-display text-xl eng-ink-subtle shrink-0 leading-none mt-0.5 tabular-nums">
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

            {((dept.peos && dept.peos.length > 0) || (dept.psos && dept.psos.length > 0)) && (
              <RevealBlock
                id="outcomes"
                className="scroll-mt-28 grid grid-cols-1 md:grid-cols-2 gap-8 border-t eng-rule pt-14"
              >
                {dept.peos && dept.peos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="eng-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] eng-ink">
                      Program Educational Objectives
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed eng-ink-secondary">
                      {dept.peos.map((item, idx) => (
                        <li key={idx} className="p-4 rounded-[10px] eng-card">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {dept.psos && dept.psos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="eng-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] eng-ink">
                      Program Specific Outcomes
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed eng-ink-secondary">
                      {dept.psos.map((item, idx) => (
                        <li key={idx} className="p-4 rounded-[10px] eng-card">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </RevealBlock>
            )}

            {dept.faculty.length > 0 && (
              <RevealBlock
                id="faculty"
                className="scroll-mt-28 space-y-6 border-t eng-rule pt-14"
              >
                <div className="space-y-1.5">
                  <h2 className="eng-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] eng-ink">
                    Faculty
                  </h2>
                  {dept.facultyNote && (
                    <p className="text-sm eng-ink-muted">{dept.facultyNote}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {dept.faculty.map((member) => (
                    <FacultyCard key={member.name} member={member} />
                  ))}
                </div>
              </RevealBlock>
            )}

            {((dept.laboratories && dept.laboratories.length > 0) || dept.facilitiesText) && (
              <RevealBlock
                id="labs"
                className="scroll-mt-28 space-y-5 border-t eng-rule pt-14"
              >
                <h2 className="eng-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] eng-ink flex items-center gap-3">
                  <FlaskConical className="h-6 w-6" strokeWidth={1.5} />
                  <span>Laboratories and Facilities</span>
                </h2>

                {dept.facilitiesText && (
                  <p className="text-sm sm:text-base leading-relaxed eng-ink-secondary max-w-[70ch]">
                    {dept.facilitiesText}
                  </p>
                )}

                {dept.laboratories && dept.laboratories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {dept.laboratories.map((lab, idx) => (
                      <EditorialCard key={lab} lift={-3} className="rounded-[12px]">
                        <div className="flex items-baseline gap-3.5 p-4 sm:p-5">
                          <span className="eng-display text-xl eng-ink-subtle shrink-0 tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="text-sm font-medium eng-ink">
                            {lab}
                          </span>
                        </div>
                      </EditorialCard>
                    ))}
                  </div>
                )}
              </RevealBlock>
            )}

            {sectionNav.some((s) => s.id === "curriculum") && (
              <RevealBlock
                id="curriculum"
                className="scroll-mt-28 space-y-10 border-t eng-rule pt-14"
              >
                <h2 className="eng-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] eng-ink">
                  Curriculum, Materials and MOUs
                </h2>

                {dept.schemeAndSyllabus && dept.schemeAndSyllabus.length > 0 && (
                  <LinkLedger
                    title="Scheme and Syllabus"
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
                    title="MOUs and Memberships"
                    links={dept.mous}
                    icon={Handshake}
                  />
                )}
                {dept.activitiesLinks && dept.activitiesLinks.length > 0 && (
                  <LinkLedger
                    title="Departmental Events and Activities"
                    links={dept.activitiesLinks}
                    icon={FileText}
                  />
                )}
              </RevealBlock>
            )}

            {((dept.researchText && dept.researchText.length > 0) ||
              (dept.researchLinks && dept.researchLinks.length > 0)) && (
              <RevealBlock
                id="research"
                className="scroll-mt-28 space-y-6 border-t eng-rule pt-14"
              >
                <h2 className="eng-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] eng-ink">
                  Research, Projects and Publications
                </h2>

                {dept.researchText && dept.researchText.length > 0 && (
                  <div className="space-y-3 max-w-[72ch]">
                    {dept.researchText.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed eng-ink-secondary"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {dept.researchLinks && dept.researchLinks.length > 0 && (
                  <LinkLedger
                    title="Publications and Documents"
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

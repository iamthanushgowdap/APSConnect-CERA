"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, FileText, FlaskConical, Handshake } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { RevealBlock } from "@/components/engineering/eng-motion";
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
    <div className="space-y-3">
      <h3 className="text-sm font-semibold eng-ink flex items-center gap-2">
        <Icon className="h-4 w-4 eng-ink" strokeWidth={1.6} />
        <span>{title}</span>
      </h3>
      <div className="border-t eng-rule divide-y eng-divide">
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-4 py-3.5 text-sm eng-ink-2 eng-link"
          >
            <span className="leading-snug">{link.label}</span>
            <span className="text-xs font-medium eng-muted shrink-0">Open</span>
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
          <h1 className="eng-display text-3xl sm:text-4xl font-bold eng-ink">
            Department not found
          </h1>
          <p className="text-sm sm:text-base eng-muted">
            The requested department page does not exist.
          </p>
          <Link href="/departments" className="eng-btn-primary text-sm">
            Back to departments
          </Link>
        </section>
      </EngShell>
    );
  }

  return (
    <EngShell>
      {/* Flat Ultramarine Department Header */}
      <section className="eng-field">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 pb-14 sm:pb-18 space-y-8">
          <Link
            href="/departments"
            className="inline-flex items-center gap-2 text-sm eng-field-muted hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            <span>All departments</span>
          </Link>

          <div className="space-y-4 max-w-4xl">
            <h1 className="eng-display text-3xl sm:text-5xl lg:text-[4rem] font-bold tracking-[-0.04em] leading-[1.0]">
              {dept.name}
            </h1>
            {dept.description && (
              <p className="text-base sm:text-lg leading-relaxed eng-field-muted max-w-[66ch]">
                {dept.description}
              </p>
            )}
          </div>

          {dept.stats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 pt-6 border-t border-white/25 max-w-2xl">
              {dept.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="eng-display text-3xl sm:text-4xl font-bold tabular-nums leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm eng-field-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {sectionNav.length > 1 && (
        <div className="lg:hidden sticky top-16 sm:top-[72px] z-40 eng-paper border-b eng-rule">
          <div className="px-4 sm:px-6 py-3 flex items-center gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sectionNav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium eng-muted whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {sectionNav.length > 1 && (
            <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 space-y-4">
              <p className="text-xs font-semibold eng-ink">On this page</p>
              <nav aria-label="Department sections" className="space-y-1">
                {sectionNav.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block py-1.5 text-sm eng-muted eng-link"
                  >
                    {item.label}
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
              <RevealBlock id="vision" className="scroll-mt-28 space-y-10">
                {dept.vision && (
                  <div className="space-y-3">
                    <h2 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink">
                      Vision
                    </h2>
                    <p className="eng-display text-xl sm:text-2xl leading-snug eng-ink max-w-[44ch]">
                      {dept.vision}
                    </p>
                  </div>
                )}

                {dept.mission && dept.mission.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink">
                      Mission
                    </h2>
                    <ul className="divide-y eng-divide border-t eng-rule">
                      {dept.mission.map((item, idx) => (
                        <li
                          key={idx}
                          className="py-4 text-sm sm:text-base leading-relaxed eng-ink-2"
                        >
                          {item}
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
                className="scroll-mt-28 grid grid-cols-1 md:grid-cols-2 gap-10"
              >
                {dept.peos && dept.peos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="eng-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] eng-ink">
                      Program Educational Objectives
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed eng-ink-2">
                      {dept.peos.map((item, idx) => (
                        <li key={idx} className="p-5 eng-paper-2">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {dept.psos && dept.psos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="eng-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] eng-ink">
                      Program Specific Outcomes
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed eng-ink-2">
                      {dept.psos.map((item, idx) => (
                        <li key={idx} className="p-5 eng-paper-2">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </RevealBlock>
            )}

            {dept.faculty.length > 0 && (
              <RevealBlock id="faculty" className="scroll-mt-28 space-y-6">
                <div className="space-y-1.5">
                  <h2 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink">
                    Faculty
                  </h2>
                  {dept.facultyNote && (
                    <p className="text-sm eng-muted">{dept.facultyNote}</p>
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
              <RevealBlock id="labs" className="scroll-mt-28 space-y-5">
                <h2 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink flex items-center gap-3">
                  <FlaskConical className="h-6 w-6" strokeWidth={1.6} />
                  <span>Laboratories and Facilities</span>
                </h2>

                {dept.facilitiesText && (
                  <p className="text-sm sm:text-base leading-relaxed eng-ink-2 max-w-[70ch]">
                    {dept.facilitiesText}
                  </p>
                )}

                {dept.laboratories && dept.laboratories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {dept.laboratories.map((lab) => (
                      <div key={lab} className="p-4 sm:p-5 eng-paper-2 text-sm font-medium eng-ink">
                        {lab}
                      </div>
                    ))}
                  </div>
                )}
              </RevealBlock>
            )}

            {sectionNav.some((s) => s.id === "curriculum") && (
              <RevealBlock id="curriculum" className="scroll-mt-28 space-y-10">
                <h2 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink">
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
              <RevealBlock id="research" className="scroll-mt-28 space-y-6">
                <h2 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink">
                  Research, Projects and Publications
                </h2>

                {dept.researchText && dept.researchText.length > 0 && (
                  <div className="space-y-3 max-w-[72ch]">
                    {dept.researchText.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed eng-ink-2"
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

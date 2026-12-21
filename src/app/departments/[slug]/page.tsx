"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText, FlaskConical, Handshake } from "lucide-react";
import { ArcadeShell } from "@/components/engineering/arcade-shell";
import { getDepartmentBySlug, type EngFacultyMember } from "@/data/aps-engineering";

function getInitials(name: string): string {
  const cleaned = name.replace(/\b(Dr|Prof|Mr|Mrs|Ms)\.?/gi, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ArcadeFacultyCard({ member }: { member: EngFacultyMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(member.photoUrl) && !imgFailed;

  return (
    <article className="group flex flex-col rounded-[20px] bg-[#fafafa] border border-black/[0.06] overflow-hidden transition-[background-color,border-color] duration-200 hover:bg-[#f4f4f4] hover:border-black/[0.1]">
      <div className="aspect-[4/5] w-full bg-[#f0f0f0] overflow-hidden flex items-center justify-center">
        {showImage ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <span className="text-3xl font-medium text-[#717171]">
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-[15px] sm:text-base font-medium tracking-[-0.015em] text-black leading-snug">
            {member.name}
          </h3>
          {member.designation && (
            <p className="mt-1 text-xs text-[#717171] leading-snug">
              {member.designation}
            </p>
          )}
        </div>

        {member.profileUrl && (
          <a
            href={member.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-black hover:opacity-65 transition-opacity self-start pt-2 border-t border-black/[0.06] w-full"
          >
            <span>Profile PDF</span>
            <ArrowUpRight className="h-3.5 w-3.5 ml-auto text-[#717171]" strokeWidth={1.6} />
          </a>
        )}
      </div>
    </article>
  );
}

function LinkGrid({
  title,
  links,
  icon: Icon,
}: {
  title: string;
  links: { label: string; href: string }[];
  icon: React.ElementType;
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-medium text-black flex items-center gap-2">
        <Icon className="h-4 w-4 text-[#484848]" strokeWidth={1.6} />
        <span>{title}</span>
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-[18px] bg-[#fafafa] border border-black/[0.06] p-4 sm:p-5 flex items-start justify-between gap-3 transition-[background-color,border-color] duration-150 hover:bg-[#f4f4f4] hover:border-black/[0.1]"
          >
            <span className="text-sm font-medium text-black leading-snug">
              {link.label}
            </span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 mt-0.5 text-[#717171] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.6}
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
      <ArcadeShell>
        <section className="max-w-xl mx-auto px-4 sm:px-6 py-28 text-center space-y-5">
          <h1 className="text-3xl sm:text-4xl font-normal tracking-[-0.03em] text-black">
            Department not found
          </h1>
          <p className="text-sm sm:text-base text-[#717171]">
            The requested department page does not exist.
          </p>
          <Link
            href="/departments"
            className="inline-flex items-center justify-center h-11 px-6 rounded-[16px] bg-black text-white text-sm font-medium hover:opacity-80 transition-opacity"
          >
            Back to departments
          </Link>
        </section>
      </ArcadeShell>
    );
  }

  return (
    <ArcadeShell>
      {/* Header Band */}
      <section className="max-w-[1436px] mx-auto px-4 sm:px-7 lg:px-[46px] pt-10 sm:pt-16 pb-12 sm:pb-16 space-y-8 border-b border-[#f3f4f6]">
        <Link
          href="/departments"
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[12px] bg-[#f4f4f4] text-sm font-medium text-[#484848] hover:bg-[#e7e7e7] hover:text-black transition-colors"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>All departments</span>
        </Link>

        <div className="space-y-4 max-w-4xl">
          <h1 className="text-[34px] sm:text-[48px] lg:text-[56px] font-normal tracking-[-0.03em] leading-[1.06] text-black">
            {dept.name}
          </h1>
          {dept.description && (
            <p className="text-base sm:text-lg leading-relaxed text-[#717171] max-w-[68ch]">
              {dept.description}
            </p>
          )}
        </div>

        {dept.stats.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl">
            {dept.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[20px] bg-[#fafafa] border border-black/[0.06] p-5"
              >
                <p className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-black tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-[#717171]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mobile Jump Bar */}
      {sectionNav.length > 1 && (
        <div className="lg:hidden sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#f3f4f6]">
          <div className="px-4 sm:px-7 py-3 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sectionNav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex items-center h-8 px-3 rounded-[10px] bg-[#f4f4f4] text-xs font-medium text-[#484848] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-[1436px] mx-auto px-4 sm:px-7 lg:px-[46px] py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {sectionNav.length > 1 && (
            <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-10 space-y-2">
              <p className="text-xs font-medium text-[#717171] px-3 pb-1">
                On this page
              </p>
              <nav aria-label="Department sections" className="space-y-1">
                {sectionNav.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block px-3 py-2 rounded-[12px] text-sm text-[#484848] hover:bg-[#f4f4f4] hover:text-black transition-colors"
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
              <section id="vision" className="scroll-mt-20 space-y-8">
                {dept.vision && (
                  <div className="rounded-[24px] bg-[#fafafa] border border-black/[0.06] p-6 sm:p-10 space-y-3">
                    <h2 className="text-2xl sm:text-[28px] font-normal tracking-[-0.02em] text-black">
                      Vision
                    </h2>
                    <p className="text-lg sm:text-xl leading-relaxed text-[#484848] max-w-[58ch]">
                      {dept.vision}
                    </p>
                  </div>
                )}

                {dept.mission && dept.mission.length > 0 && (
                  <div className="space-y-5">
                    <h2 className="text-2xl sm:text-[28px] font-normal tracking-[-0.02em] text-black">
                      Mission
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {dept.mission.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-[20px] bg-[#fafafa] border border-black/[0.06] p-5 sm:p-6 text-sm sm:text-[15px] leading-relaxed text-[#484848] space-y-2"
                        >
                          <span className="inline-flex h-6 px-2 items-center rounded-[8px] bg-white border border-black/[0.06] text-xs font-medium text-black tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <p>{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {((dept.peos && dept.peos.length > 0) || (dept.psos && dept.psos.length > 0)) && (
              <section id="outcomes" className="scroll-mt-20 grid grid-cols-1 md:grid-cols-2 gap-6">
                {dept.peos && dept.peos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-2xl sm:text-[28px] font-normal tracking-[-0.02em] text-black">
                      Program Educational Objectives
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed text-[#484848]">
                      {dept.peos.map((item, idx) => (
                        <li
                          key={idx}
                          className="rounded-[18px] bg-[#fafafa] border border-black/[0.06] p-5"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {dept.psos && dept.psos.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-2xl sm:text-[28px] font-normal tracking-[-0.02em] text-black">
                      Program Specific Outcomes
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed text-[#484848]">
                      {dept.psos.map((item, idx) => (
                        <li
                          key={idx}
                          className="rounded-[18px] bg-[#fafafa] border border-black/[0.06] p-5"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {dept.faculty.length > 0 && (
              <section id="faculty" className="scroll-mt-20 space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-[32px] font-normal tracking-[-0.02em] text-black">
                    Faculty
                  </h2>
                  {dept.facultyNote && (
                    <p className="text-sm text-[#717171]">{dept.facultyNote}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  {dept.faculty.map((member) => (
                    <ArcadeFacultyCard key={member.name} member={member} />
                  ))}
                </div>
              </section>
            )}

            {((dept.laboratories && dept.laboratories.length > 0) || dept.facilitiesText) && (
              <section id="labs" className="scroll-mt-20 space-y-5">
                <h2 className="text-2xl sm:text-[32px] font-normal tracking-[-0.02em] text-black flex items-center gap-3">
                  <FlaskConical className="h-6 w-6 text-black" strokeWidth={1.6} />
                  <span>Laboratories &amp; Facilities</span>
                </h2>

                {dept.facilitiesText && (
                  <p className="text-sm sm:text-base leading-relaxed text-[#717171] max-w-[70ch]">
                    {dept.facilitiesText}
                  </p>
                )}

                {dept.laboratories && dept.laboratories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {dept.laboratories.map((lab) => (
                      <div
                        key={lab}
                        className="rounded-[18px] bg-[#fafafa] border border-black/[0.06] p-4 sm:p-5 text-sm font-medium text-black"
                      >
                        {lab}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {sectionNav.some((s) => s.id === "curriculum") && (
              <section id="curriculum" className="scroll-mt-20 space-y-10">
                <h2 className="text-2xl sm:text-[32px] font-normal tracking-[-0.02em] text-black">
                  Curriculum, Materials &amp; MOUs
                </h2>

                {dept.schemeAndSyllabus && dept.schemeAndSyllabus.length > 0 && (
                  <LinkGrid
                    title="Scheme & Syllabus"
                    links={dept.schemeAndSyllabus}
                    icon={FileText}
                  />
                )}
                {dept.courseMaterials && dept.courseMaterials.length > 0 && (
                  <LinkGrid
                    title="Course Materials"
                    links={dept.courseMaterials}
                    icon={FileText}
                  />
                )}
                {dept.questionPapers && dept.questionPapers.length > 0 && (
                  <LinkGrid
                    title="Previous Year Question Papers"
                    links={dept.questionPapers}
                    icon={FileText}
                  />
                )}
                {dept.mous && dept.mous.length > 0 && (
                  <LinkGrid
                    title="MOUs & Memberships"
                    links={dept.mous}
                    icon={Handshake}
                  />
                )}
                {dept.activitiesLinks && dept.activitiesLinks.length > 0 && (
                  <LinkGrid
                    title="Departmental Events & Activities"
                    links={dept.activitiesLinks}
                    icon={FileText}
                  />
                )}
              </section>
            )}

            {((dept.researchText && dept.researchText.length > 0) ||
              (dept.researchLinks && dept.researchLinks.length > 0)) && (
              <section id="research" className="scroll-mt-20 space-y-6">
                <h2 className="text-2xl sm:text-[32px] font-normal tracking-[-0.02em] text-black">
                  Research, Projects &amp; Publications
                </h2>

                {dept.researchText && dept.researchText.length > 0 && (
                  <div className="space-y-3 max-w-[72ch]">
                    {dept.researchText.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed text-[#484848]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {dept.researchLinks && dept.researchLinks.length > 0 && (
                  <LinkGrid
                    title="Publications & Documents"
                    links={dept.researchLinks}
                    icon={FileText}
                  />
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </ArcadeShell>
  );
}

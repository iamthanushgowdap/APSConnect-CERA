"use client";

import React from "react";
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
import { FacultyCard } from "@/components/engineering/faculty-card";
import { getDepartmentBySlug } from "@/data/aps-engineering";

function LinkListBlock({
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
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
        <Icon className="h-4 w-4 text-[#1E3A5F] dark:text-[#60A5FA]" strokeWidth={1.5} />
        {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] text-sm text-slate-800 dark:text-slate-200 hover:border-[#1E3A5F] dark:hover:border-[#60A5FA] transition-colors"
          >
            <span className="leading-snug">{link.label}</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#1E3A5F] dark:text-[#60A5FA]"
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

  if (!dept) {
    return (
      <EngShell>
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Department not found
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            The requested department page does not exist.
          </p>
          <Link
            href="/departments"
            className="inline-flex items-center justify-center h-10 px-5 rounded-[4px] bg-[#1E3A5F] dark:bg-[#60A5FA] text-white dark:text-[#0B1016] text-sm font-medium"
          >
            <ArrowLeft className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Back to Departments
          </Link>
        </section>
      </EngShell>
    );
  }

  const hasDocuments = Boolean(
    (dept.schemeAndSyllabus && dept.schemeAndSyllabus.length > 0) ||
      (dept.courseMaterials && dept.courseMaterials.length > 0) ||
      (dept.questionPapers && dept.questionPapers.length > 0) ||
      (dept.mous && dept.mous.length > 0) ||
      (dept.activitiesLinks && dept.activitiesLinks.length > 0)
  );

  return (
    <EngShell>
      {/* Header & Stats */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            All departments
          </Link>

          <div className="space-y-4 max-w-4xl">
            <p className="text-xs font-mono text-[#1E3A5F] dark:text-[#60A5FA] uppercase tracking-[0.14em]">
              {dept.category}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              {dept.name}
            </h1>
            {dept.description && (
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-[70ch]">
                {dept.description}
              </p>
            )}
          </div>

          {dept.stats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800 max-w-2xl">
              {dept.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* Vision & Mission */}
        {(dept.vision || (dept.mission && dept.mission.length > 0)) && (
          <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {dept.vision && (
              <div className="lg:col-span-5 space-y-3">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Vision
                </h2>
                <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300 border-l-2 border-[#1E3A5F] dark:border-[#60A5FA] pl-5">
                  {dept.vision}
                </p>
              </div>
            )}
            {dept.mission && dept.mission.length > 0 && (
              <div className={`${dept.vision ? "lg:col-span-7" : "lg:col-span-12"} space-y-3`}>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Mission
                </h2>
                <ul className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {dept.mission.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3"
                    >
                      <span className="font-mono text-xs text-[#1E3A5F] dark:text-[#60A5FA] mt-1 shrink-0">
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
          <RevealBlock className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-slate-200 dark:border-slate-800 pt-14">
            {dept.peos && dept.peos.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Program Educational Objectives
                </h2>
                <ul className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {dept.peos.map((item, idx) => (
                    <li key={idx} className="p-4 rounded-[6px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {dept.psos && dept.psos.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Program Specific Outcomes
                </h2>
                <ul className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {dept.psos.map((item, idx) => (
                    <li key={idx} className="p-4 rounded-[6px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820]">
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
          <RevealBlock className="space-y-6 border-t border-slate-200 dark:border-slate-800 pt-14">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Faculty
              </h2>
              {dept.facultyNote && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dept.facultyNote}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
              {dept.faculty.map((member) => (
                <FacultyCard key={member.name} member={member} />
              ))}
            </div>
          </RevealBlock>
        )}

        {/* Laboratories & Facilities */}
        {((dept.laboratories && dept.laboratories.length > 0) || dept.facilitiesText) && (
          <RevealBlock className="space-y-5 border-t border-slate-200 dark:border-slate-800 pt-14">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
              <FlaskConical
                className="h-6 w-6 text-[#1E3A5F] dark:text-[#60A5FA]"
                strokeWidth={1.5}
              />
              Laboratories &amp; Facilities
            </h2>

            {dept.facilitiesText && (
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-[75ch]">
                {dept.facilitiesText}
              </p>
            )}

            {dept.laboratories && dept.laboratories.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {dept.laboratories.map((lab) => (
                  <div
                    key={lab}
                    className="p-4 rounded-[6px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    {lab}
                  </div>
                ))}
              </div>
            )}
          </RevealBlock>
        )}

        {/* Scheme, Syllabus, Materials, Question Papers, MOUs */}
        {hasDocuments && (
          <RevealBlock className="space-y-10 border-t border-slate-200 dark:border-slate-800 pt-14">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Curriculum, Materials &amp; MOUs
            </h2>

            {dept.schemeAndSyllabus && dept.schemeAndSyllabus.length > 0 && (
              <LinkListBlock
                title="Scheme & Syllabus"
                links={dept.schemeAndSyllabus}
                icon={FileText}
              />
            )}

            {dept.courseMaterials && dept.courseMaterials.length > 0 && (
              <LinkListBlock
                title="Course Materials"
                links={dept.courseMaterials}
                icon={FileText}
              />
            )}

            {dept.questionPapers && dept.questionPapers.length > 0 && (
              <LinkListBlock
                title="Previous Year Question Papers"
                links={dept.questionPapers}
                icon={FileText}
              />
            )}

            {dept.mous && dept.mous.length > 0 && (
              <LinkListBlock
                title="MOUs & Memberships"
                links={dept.mous}
                icon={Handshake}
              />
            )}

            {dept.activitiesLinks && dept.activitiesLinks.length > 0 && (
              <LinkListBlock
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
          <RevealBlock className="space-y-6 border-t border-slate-200 dark:border-slate-800 pt-14">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Research, Projects &amp; Publications
            </h2>

            {dept.researchText && dept.researchText.length > 0 && (
              <div className="space-y-3 max-w-[75ch]">
                {dept.researchText.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {dept.researchLinks && dept.researchLinks.length > 0 && (
              <LinkListBlock
                title="Publications & Documents"
                links={dept.researchLinks}
                icon={FileText}
              />
            )}
          </RevealBlock>
        )}
      </div>
    </EngShell>
  );
}

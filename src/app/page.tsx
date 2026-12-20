"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mail, MapPin, Phone } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { OrbitEngineeringHero } from "@/components/engineering/orbit-eng-hero";
import {
  OutcomesInkChapter,
  RevealBlock,
  ScrollParallax,
  ScrollScaleFrame,
} from "@/components/engineering/eng-motion";
import { TiltedGridHero } from "@/components/engineering/tilted-grid-gallery";
import {
  AT_A_GLANCE,
  CAMPUS_GALLERY,
  DEPARTMENTS,
  HOME_PROGRAMMES,
  NAAC_DATA,
  SITE_INFO,
  WHY_APS,
} from "@/data/aps-engineering";

const DEPT_TABS = [
  "Undergraduate Engineering",
  "Postgraduate",
  "Sciences & Humanities",
  "Centres",
] as const;

const PROGRAMME_IMAGES: Record<string, { src: string; alt: string }> = {
  "/departments/cse": {
    src: "https://apset.co.in/assets/eng/cse-lab-2.jpg",
    alt: "Computer Science and Engineering lab session",
  },
  "/departments/aiml": {
    src: "https://apset.co.in/assets/eng/lab-cloud.jpg",
    alt: "Cloud and AI/ML computing session",
  },
  "/departments/cyber": {
    src: "https://apset.co.in/assets/eng/lab-programming.jpg",
    alt: "Cyber Security programming lab",
  },
  "/departments/ise": {
    src: "https://apset.co.in/assets/eng/lab-computer.jpg",
    alt: "Information Science computer laboratory",
  },
  "/departments/ece": {
    src: "https://apset.co.in/assets/eng/classroom.jpg",
    alt: "Electronics and Communication classroom lecture",
  },
};

// Real verified milestones from eng.apset.co.in
const TIMELINE_MILESTONES = [
  {
    year: "1935",
    heading: "Acharya Patashala founded",
    detail:
      "Prof. N. Ananthachar opened a school in Bengaluru with three students, beginning the trust that anchors APS College of Engineering.",
    href: SITE_INFO.founderUrl,
    action: "The founder's story",
    external: true,
  },
  {
    year: "1997",
    heading: "APS College of Engineering opens",
    detail:
      "Established under Visvesvaraya Technological University with core programmes including Computer Science and Electronics and Communication.",
    href: "/departments/cse",
    action: "View CSE department",
    external: false,
  },
  {
    year: "2000",
    heading: "Information Science launched",
    detail:
      "The Department of Information Science and Engineering started with an intake of 60 students, affiliated to VTU.",
    href: "/departments/ise",
    action: "View ISE department",
    external: false,
  },
  {
    year: "2010",
    heading: "Mechanical Engineering begins",
    detail:
      "Started with an intake of 60 and expanded with a VTU-recognized Research Center.",
    href: "/departments/mech",
    action: "View Mechanical department",
    external: false,
  },
  {
    year: "2012",
    heading: "Civil Engineering established",
    detail:
      "Started with an intake of 60 and a VTU-recognized Research Center on the Somanahalli campus.",
    href: "/departments/civil",
    action: "View Civil department",
    external: false,
  },
  {
    year: "2027",
    heading: "NAAC Cycle 1 validity",
    detail:
      "First-cycle NAAC accreditation (Grade B, CGPA 2.42) remains valid through April 2027.",
    href: "/naac",
    action: "Open NAAC records",
    external: false,
  },
];

export default function EngineeringHomePage() {
  const reduce = useReducedMotion();
  const [activeProgIdx, setActiveProgIdx] = useState(0);
  const [activeDeptTab, setActiveDeptTab] =
    useState<(typeof DEPT_TABS)[number]>("Undergraduate Engineering");
  const [activeYearIdx, setActiveYearIdx] = useState(1);

  const filteredDepts = useMemo(
    () => DEPARTMENTS.filter((d) => d.category === activeDeptTab),
    [activeDeptTab]
  );

  const activeProg = HOME_PROGRAMMES[activeProgIdx] ?? HOME_PROGRAMMES[0];
  const activeMedia =
    PROGRAMME_IMAGES[activeProg.href] ?? PROGRAMME_IMAGES["/departments/cse"];
  const activeMilestone = TIMELINE_MILESTONES[activeYearIdx] ?? TIMELINE_MILESTONES[1];

  return (
    <EngShell>
      {/* 1. Split Swiss Poster Hero with white emblem + rotating 3D department orbit */}
      <OrbitEngineeringHero />

      {/* 2. Asymmetric Fact Statement (Grid: space + scale, zero strokes) */}
      <section aria-label="At a glance" className="eng-paper">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <RevealBlock className="lg:col-span-6">
            <p className="eng-display text-2xl sm:text-3xl lg:text-[2.15rem] font-normal leading-[1.22] tracking-[-0.025em] eng-ink max-w-[30ch]">
              Part of Acharya Patashala, educating Bengaluru since 1935 on the Anantha Gnana Gangothri campus.
            </p>
          </RevealBlock>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {AT_A_GLANCE.map((stat, idx) => (
              <RevealBlock key={stat.label} delay={idx * 0.04}>
                <p className="eng-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] eng-ink tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs sm:text-sm eng-muted">{stat.label}</p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Branch Specimen (Grid index: giant display names, chosen turns Swiss red) */}
      <section id="programmes" className="eng-paper-2">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24 lg:py-28 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <RevealBlock className="space-y-3">
              <h2 className="eng-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.035em] leading-[1.0] eng-ink">
                Five B.E. branches
              </h2>
              <p className="text-base eng-ink-2 max-w-[48ch]">
                Select a branch to inspect its focus and jump straight to its faculty, laboratories, and syllabus.
              </p>
            </RevealBlock>

            <Link href="/departments" className="eng-btn-secondary text-sm self-start lg:self-auto whitespace-nowrap">
              View all 11 departments
            </Link>
          </div>

          {/* Specimen button strip: giant ragged row, active branch turns Swiss red */}
          <div
            role="tablist"
            aria-label="Undergraduate engineering branches"
            className="flex flex-wrap items-baseline gap-x-6 sm:gap-x-10 gap-y-2"
          >
            {HOME_PROGRAMMES.map((prog, idx) => {
              const active = idx === activeProgIdx;
              return (
                <button
                  key={prog.href}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveProgIdx(idx)}
                  className={`eng-display text-[clamp(2rem,5vw,4.25rem)] font-bold tracking-[-0.04em] leading-[0.98] transition-colors ${
                    active ? "eng-mark-text" : "eng-ink opacity-35 hover:opacity-80"
                  }`}
                >
                  {prog.tag}
                </button>
              );
            })}
          </div>

          {/* Live Specimen Output: Square campus photo left + details right */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProg.href}
              initial={reduce ? undefined : { opacity: 0, y: 12 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4"
            >
              <div className="lg:col-span-6 overflow-hidden eng-paper-3 aspect-[16/10]">
                <img
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 space-y-6">
                <h3 className="eng-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] eng-ink leading-[1.05]">
                  {activeProg.name}
                </h3>
                <p className="text-base sm:text-lg leading-relaxed eng-ink-2 max-w-[46ch]">
                  {activeProg.description}
                </p>
                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <Link href={activeProg.href as any} className="eng-btn-primary text-sm">
                    Open {activeProg.tag} department
                  </Link>
                  <Link href="/departments" className="eng-btn-secondary text-sm">
                    Compare all 11
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 4. Swiss Red Interactive Heritage Timeline (inspired directly by Grid poster red band) */}
      <section id="heritage" className="eng-mark-field">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24 lg:py-28 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-5 space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMilestone.year}
                  initial={reduce ? undefined : { opacity: 0, y: 10 }}
                  animate={reduce ? undefined : { opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  <h2 className="eng-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.035em] leading-[1.04]">
                    {activeMilestone.heading}
                  </h2>
                  <p className="text-base leading-relaxed eng-mark-muted max-w-[42ch]">
                    {activeMilestone.detail}
                  </p>
                  <div className="pt-2">
                    {activeMilestone.external ? (
                      <a
                        href={activeMilestone.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="eng-btn-primary text-sm"
                      >
                        {activeMilestone.action}
                      </a>
                    ) : (
                      <Link href={activeMilestone.href as any} className="eng-btn-primary text-sm">
                        {activeMilestone.action}
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-7 lg:text-right">
              <AnimatePresence mode="wait">
                <motion.p
                  key={activeMilestone.year}
                  initial={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                  animate={reduce ? undefined : { opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="eng-display font-bold leading-[0.88] tracking-[-0.05em] tabular-nums text-[clamp(4.5rem,14vw,11.5rem)]"
                >
                  {activeMilestone.year}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* Interactive Timeline Selector */}
          <div className="pt-6 border-t border-white/35">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
              {TIMELINE_MILESTONES.map((item, idx) => {
                const active = idx === activeYearIdx;
                return (
                  <button
                    key={item.year}
                    type="button"
                    onClick={() => setActiveYearIdx(idx)}
                    aria-pressed={active}
                    className={`text-left pt-3 border-t-2 transition-colors tabular-nums ${
                      active
                        ? "border-current font-bold"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <span className="eng-display text-lg sm:text-xl">{item.year}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Open Single-Column Directory Index (All 11 departments) */}
      <section className="eng-paper">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24 lg:py-28 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="eng-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] eng-ink">
                All 11 departments
              </h2>
              <p className="mt-2 text-base eng-muted">Browse by academic group.</p>
            </div>

            <div
              role="tablist"
              aria-label="Filter departments"
              className="flex items-center gap-6 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {DEPT_TABS.map((tab) => {
                const active = activeDeptTab === tab;
                const shortLabel =
                  tab === "Undergraduate Engineering"
                    ? "Undergraduate"
                    : tab === "Sciences & Humanities"
                      ? "Sciences"
                      : tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveDeptTab(tab)}
                    className={`relative pb-2 text-sm sm:text-[15px] font-medium whitespace-nowrap transition-colors ${
                      active ? "eng-mark-text" : "eng-muted hover:opacity-100"
                    }`}
                  >
                    {shortLabel}
                    {active && (
                      <motion.span
                        layoutId="home-dept-underline"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        className="absolute left-0 right-0 bottom-0 h-[2px] eng-underline-active"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeDeptTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="border-t eng-rule divide-y eng-divide"
            >
              {filteredDepts.map((dept) => (
                <Link
                  key={dept.slug}
                  href={`/departments/${dept.slug}` as any}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-8 py-5 sm:py-6 transition-colors hover:opacity-75"
                >
                  <h3 className="eng-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold tracking-[-0.025em] eng-ink leading-snug">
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
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 6. Outcomes Band (flat paper-2, zero strokes) */}
      <section id="why">
        <OutcomesInkChapter items={WHY_APS} />
      </section>

      {/* 7. Curved 3D Campus Gallery */}
      <section id="gallery" className="eng-paper py-16 sm:py-20 lg:py-24">
        <ScrollScaleFrame>
          <TiltedGridHero
            images={CAMPUS_GALLERY.map((photo) => ({
              src: photo.src,
              alt: photo.alt,
            }))}
            speed={4}
            tileHeight={36}
            aspectRatio={16 / 10}
            gap={6}
            axis={57}
            curve={78}
            fade={11}
            className="h-[440px] sm:h-[520px] lg:h-[580px] w-full"
          >
            <div className="relative z-10 flex h-full flex-col items-center justify-between py-6 sm:py-8 text-center px-4">
              <h2 className="eng-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.035em] leading-[1.0] eng-ink">
                Inside the campus
              </h2>
              <p className="max-w-xl text-sm eng-muted">
                Classrooms, computing laboratories, cloud sessions, and faculty at the Somanahalli campus.
              </p>
            </div>
          </TiltedGridHero>
        </ScrollScaleFrame>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs eng-muted">
            {CAMPUS_GALLERY.map((photo) => (
              <span key={photo.src} className="whitespace-nowrap">
                {photo.caption}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Flat Ultramarine NAAC Accreditation Field */}
      <section className="eng-field">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <ScrollParallax distance={16} className="lg:col-span-5 space-y-5">
            <h2 className="eng-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.0]">
              NAAC accreditation
            </h2>
            <p className="text-base eng-field-muted leading-relaxed max-w-[44ch]">
              {NAAC_DATA.intro}
            </p>
            <div className="pt-2">
              <Link href="/naac" className="eng-btn-primary text-sm">
                View NAAC and IQAC documents
              </Link>
            </div>
          </ScrollParallax>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {NAAC_DATA.stats.map((stat) => (
              <div key={stat.label}>
                <p className="eng-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.04em] tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm eng-field-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Campus Visit & Map */}
      <section id="contact" className="eng-paper py-20 sm:py-24 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <RevealBlock className="lg:col-span-5 space-y-7">
            <div className="space-y-3">
              <h2 className="eng-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.02] eng-ink">
                Visit the campus
              </h2>
              <p className="text-base eng-muted">
                Reach the admissions office or find directions to Somanahalli.
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-base eng-ink-2">
              <p className="flex items-start gap-3 leading-relaxed">
                <MapPin className="h-5 w-5 shrink-0 mt-1 eng-ink" strokeWidth={1.6} />
                <span>{SITE_INFO.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 eng-ink" strokeWidth={1.6} />
                <a href={SITE_INFO.phoneHref} className="eng-link eng-ink">
                  {SITE_INFO.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 eng-ink" strokeWidth={1.6} />
                <a href={SITE_INFO.emailHref} className="eng-link eng-ink break-all">
                  {SITE_INFO.email}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <a href={SITE_INFO.emailHref} className="eng-btn-primary text-sm">
                Email us
              </a>
              <a
                href={SITE_INFO.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="eng-btn-secondary text-sm"
              >
                Get directions
              </a>
            </div>
          </RevealBlock>

          <ScrollScaleFrame className="lg:col-span-7">
            <div className="aspect-[16/10] w-full overflow-hidden eng-paper-2">
              <iframe
                title="APS College of Engineering Campus Map"
                src={SITE_INFO.mapEmbedUrl}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
          </ScrollScaleFrame>
        </div>
      </section>
    </EngShell>
  );
}

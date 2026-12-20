"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { OrbitEngineeringHero } from "@/components/engineering/orbit-eng-hero";
import {
  OutcomesInkChapter,
  RevealBlock,
  ScrollDrawRule,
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

const PROGRAMME_IMAGES: Record<string, { src: string; alt: string; meta: string }> = {
  "/departments/cse": {
    src: "https://apset.co.in/assets/eng/cse-lab-2.jpg",
    alt: "Computer Science & Engineering lab session",
    meta: "Intake 120 · Computing labs",
  },
  "/departments/aiml": {
    src: "https://apset.co.in/assets/eng/lab-cloud.jpg",
    alt: "Cloud and AI/ML computing session",
    meta: "AI & ML · Intelligent systems",
  },
  "/departments/cyber": {
    src: "https://apset.co.in/assets/eng/lab-programming.jpg",
    alt: "Cyber Security programming lab",
    meta: "Security · Cryptography",
  },
  "/departments/ise": {
    src: "https://apset.co.in/assets/eng/lab-computer.jpg",
    alt: "Information Science computer laboratory",
    meta: "Software · Data systems",
  },
  "/departments/ece": {
    src: "https://apset.co.in/assets/eng/classroom.jpg",
    alt: "Electronics & Communication classroom lecture",
    meta: "Running since 1997",
  },
};

export default function EngineeringHomePage() {
  const reduce = useReducedMotion();
  const [activeDeptTab, setActiveDeptTab] =
    useState<(typeof DEPT_TABS)[number]>("Undergraduate Engineering");

  const filteredDepts = useMemo(
    () => DEPARTMENTS.filter((d) => d.category === activeDeptTab),
    [activeDeptTab]
  );

  return (
    <EngShell>
      {/* 1. Responsive 3D Orbit Editorial Hero */}
      <OrbitEngineeringHero />

      {/* 2. Editorial Facts Strip (exact AT_A_GLANCE metrics) */}
      <section
        aria-label="At a glance"
        className="border-b border-[#E6E3DD] dark:border-[#242320] bg-white dark:bg-[#141413]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {AT_A_GLANCE.map((stat, idx) => (
              <RevealBlock
                key={stat.label}
                delay={idx * 0.05}
                className={`py-7 sm:py-9 border-[#E6E3DD] dark:border-[#242320] ${
                  idx % 2 === 1 ? "border-l pl-5 sm:pl-7" : "pr-5 sm:pr-7"
                } ${idx >= 2 ? "border-t lg:border-t-0" : ""} ${
                  idx > 0 ? "lg:border-l lg:pl-8" : "lg:pl-0"
                } ${idx < 3 ? "lg:pr-8" : "lg:pr-0"}`}
              >
                <p className="font-display italic text-3xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE] tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-[#6F6E6A] dark:text-[#A3A19B]">
                  {stat.label}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Preserved Style: Asymmetric 5-Cell Bento for Five B.E. branches */}
      <section
        id="programmes"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-28 space-y-10 sm:space-y-12"
      >
        <RevealBlock className="space-y-3 max-w-2xl">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.04em] leading-[1.0] text-[#121212] dark:text-[#F5F3EE]">
            Five B.E. <em className="italic font-normal">branches.</em>
          </h2>
          <p className="text-base text-[#5C5B57] dark:text-[#B5B2AB] leading-relaxed">
            Explore undergraduate engineering programmes on the Somanahalli campus, affiliated to Visvesvaraya Technological University.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {HOME_PROGRAMMES.map((prog, idx) => {
            const media = PROGRAMME_IMAGES[prog.href];
            const isLead = idx === 0;

            return (
              <RevealBlock
                key={prog.href}
                delay={idx * 0.05}
                className={isLead ? "md:col-span-2 lg:col-span-2 lg:row-span-2" : ""}
              >
                <Link
                  href={prog.href as any}
                  className="group h-full flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#FFFFFF] dark:bg-[#171716] border-[#E4E0D8] dark:border-[#2A2926] hover:border-[#CBC6BC] dark:hover:border-[#3D3B36] shadow-[0_1px_2px_rgba(20,25,40,0.05),0_4px_12px_rgba(20,25,40,0.04)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_2px_6px_rgba(20,25,40,0.06),0_14px_32px_rgba(20,25,40,0.08)] active:translate-y-0 active:scale-[0.99]"
                >
                  {media && (
                    <div
                      className={`w-full overflow-hidden bg-[#EFECE6] dark:bg-[#1E1E1B] border-b border-[#E4E0D8] dark:border-[#2A2926] ${
                        isLead ? "aspect-[16/10]" : "aspect-[16/9]"
                      }`}
                    >
                      <img
                        src={media.src}
                        alt={media.alt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}

                  <div
                    className={`p-6 flex-1 flex flex-col justify-between gap-5 ${
                      isLead ? "sm:p-7 lg:p-8" : ""
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-medium px-2.5 py-1 rounded-lg bg-[#F4F2ED] dark:bg-[#22211E] text-[#121212] dark:text-[#F5F3EE] border border-[#E4E0D8] dark:border-[#32302B]">
                          {prog.tag}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[#6F6E6A] dark:text-[#A3A19B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          strokeWidth={1.75}
                        />
                      </div>

                      <h3
                        className={`font-display font-medium tracking-[-0.025em] leading-snug text-[#121212] dark:text-[#F5F3EE] ${
                          isLead ? "text-2xl sm:text-3xl" : "text-xl"
                        }`}
                      >
                        {prog.name}
                      </h3>

                      <p
                        className={`text-sm leading-relaxed text-[#5C5B57] dark:text-[#B5B2AB] ${
                          isLead ? "sm:text-base max-w-[46ch]" : ""
                        }`}
                      >
                        {prog.description}
                      </p>
                    </div>

                    <span className="text-sm font-medium text-[#121212] dark:text-[#F5F3EE] group-hover:underline underline-offset-4">
                      View department
                    </span>
                  </div>
                </Link>
              </RevealBlock>
            );
          })}
        </div>
      </section>

      {/* 4. Ruled Editorial Index for All 11 Departments (Clean Hairlines, Zero Box Clutter) */}
      <section className="border-t border-[#E6E3DD] dark:border-[#242320] bg-[#F4F2ED]/65 dark:bg-[#131312] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Directory index
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.035em] text-[#121212] dark:text-[#F5F3EE]">
                All <em className="italic font-normal">11 departments.</em>
              </h2>
            </div>

            {/* Animated Underline Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter departments"
              className="flex items-center gap-5 overflow-x-auto pb-1 border-b border-[#DEDAD2] dark:border-[#2A2926] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                    className={`relative pb-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "text-[#121212] dark:text-[#F5F3EE]"
                        : "text-[#6F6E6A] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE]"
                    }`}
                  >
                    {shortLabel}
                    {active && (
                      <motion.span
                        layoutId="home-dept-underline"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#141414] dark:bg-[#F5F3EE]"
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-[#141414]/15 dark:border-white/15 divide-y divide-[#E4E0D8] dark:divide-[#262522]"
            >
              {filteredDepts.map((dept, idx) => (
                <motion.div
                  key={dept.slug}
                  initial={reduce ? undefined : { opacity: 0, y: 14 }}
                  whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.045, 0.28),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={`/departments/${dept.slug}` as any}
                    className="group flex items-center justify-between gap-4 sm:gap-8 py-5 sm:py-6 px-2 -mx-2 rounded-[10px] transition-colors duration-200 hover:bg-white/80 dark:hover:bg-white/[0.04] active:bg-white dark:active:bg-white/[0.06]"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-7 min-w-0">
                      <span className="font-display italic text-lg sm:text-2xl text-[#B5B2A8] dark:text-[#4D4B45] leading-none shrink-0 tabular-nums transition-colors duration-200 group-hover:text-[#121212] dark:group-hover:text-[#F5F3EE]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <h3 className="font-display text-xl sm:text-2xl lg:text-[1.7rem] font-medium tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE] leading-snug truncate sm:whitespace-normal">
                          {dept.name}
                        </h3>
                        <p className="sm:hidden mt-1 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B] tabular-nums">
                          {dept.stats[0]
                            ? dept.stats[0].label === "Established"
                              ? `Est. ${dept.stats[0].value}`
                              : `${dept.stats[0].value} ${dept.stats[0].label}`
                            : dept.shortName}
                          {dept.faculty.length > 0 ? ` · ${dept.faculty.length} faculty` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 lg:gap-10 shrink-0">
                      <span className="hidden sm:inline-block text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B] tabular-nums">
                        {dept.stats[0]
                          ? dept.stats[0].label === "Established"
                            ? `Est. ${dept.stats[0].value}`
                            : `${dept.stats[0].value} ${dept.stats[0].label}`
                          : dept.shortName}
                      </span>

                      {dept.faculty.length > 0 && (
                        <span className="hidden md:inline-block w-24 text-right text-xs font-mono text-[#8B8A87] tabular-nums">
                          {dept.faculty.length} faculty
                        </span>
                      )}

                      <ArrowUpRight
                        className="h-5 w-5 text-[#6F6E6A] dark:text-[#A3A19B] transition-all duration-200 group-hover:text-[#121212] dark:group-hover:text-[#F5F3EE] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.5}
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 5. High-Contrast Ink Chapter: Built for Outcomes + NAAC Snapshot */}
      <section id="why">
        <OutcomesInkChapter items={WHY_APS} naacStats={NAAC_DATA.stats} />
      </section>

      {/* 6. Preserved Style: Curved 3D Campus Gallery */}
      <section
        id="gallery"
        className="bg-[#FBFAF7] dark:bg-[#10100F] border-b border-[#E6E3DD] dark:border-[#242320] py-20 sm:py-24"
      >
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
            className="h-[440px] sm:h-[520px] lg:h-[560px] w-full"
          >
            <div className="relative z-10 flex h-full flex-col items-center justify-start pt-6 sm:pt-8 text-center px-4">
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] leading-[1.0] text-[#121212] dark:text-[#F5F3EE]">
                Inside the <em className="italic font-normal">campus.</em>
              </h2>
            </div>
          </TiltedGridHero>
        </ScrollScaleFrame>
      </section>

      {/* 7. Founder Heritage Editorial Spread (Open Hairline Magazine Layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <ScrollDrawRule />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start py-12 sm:py-16">
          <ScrollParallax distance={22} className="lg:col-span-3 flex flex-row lg:flex-col items-center lg:items-start gap-5">
            <img
              src={SITE_INFO.logoUrl}
              alt="APS College of Engineering logo"
              className="h-16 w-auto sm:h-20 object-contain brightness-0 dark:brightness-0 dark:invert"
            />
            <div>
              <p className="font-display italic text-3xl text-[#121212] dark:text-[#F5F3EE] leading-none">
                Since 1935
              </p>
              <p className="mt-1.5 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Acharya Patashala
              </p>
            </div>
          </ScrollParallax>

          <RevealBlock className="lg:col-span-9 space-y-6 lg:border-l lg:border-[#E4E0D8] lg:dark:border-[#262522] lg:pl-12">
            <blockquote className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] leading-[1.26] tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE]">
              {SITE_INFO.heritageText}
            </blockquote>
            <a
              href={SITE_INFO.founderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#121212] dark:text-[#F5F3EE] underline underline-offset-4 decoration-[#121212]/30 dark:decoration-white/30 hover:decoration-current transition"
            >
              The founder&apos;s story
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
            </a>
          </RevealBlock>
        </div>
        <ScrollDrawRule />
      </section>

      {/* 8. Campus Visit & Map */}
      <section
        id="contact"
        className="border-t border-[#E6E3DD] dark:border-[#242320] bg-white dark:bg-[#141413] py-20 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <RevealBlock className="lg:col-span-5 space-y-7">
              <div className="space-y-3">
                <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                  Visit the campus
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.04em] leading-[1.03] text-[#121212] dark:text-[#F5F3EE]">
                  Join APS College <em className="italic font-normal">of Engineering.</em>
                </h2>
              </div>

              <div className="divide-y divide-[#ECE9E2] dark:divide-[#262522] border-y border-[#ECE9E2] dark:border-[#262522] text-sm sm:text-[15px]">
                <div className="py-4 flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 mt-1 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
                  <p className="leading-relaxed text-[#4A4945] dark:text-[#B5B2AB]">
                    {SITE_INFO.address}
                  </p>
                </div>
                <div className="py-4 flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
                  <a href={SITE_INFO.phoneHref} className="text-[#121212] dark:text-[#F5F3EE] hover:underline">
                    {SITE_INFO.phone}
                  </a>
                </div>
                <div className="py-4 flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
                  <a href={SITE_INFO.emailHref} className="text-[#121212] dark:text-[#F5F3EE] hover:underline break-all">
                    {SITE_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={SITE_INFO.emailHref}
                  className="inline-flex items-center justify-center h-11 px-6 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] text-sm font-medium whitespace-nowrap hover:opacity-90 active:scale-[0.98] transition"
                >
                  Email us
                </a>
                <a
                  href={SITE_INFO.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-11 px-6 rounded-[8px] border border-[#D8D4CC] dark:border-[#32312D] bg-[#FBFAF7] dark:bg-[#1A1917] text-[#121212] dark:text-[#F5F3EE] text-sm font-medium whitespace-nowrap hover:bg-[#F1EFEA] dark:hover:bg-[#242320] active:scale-[0.98] transition"
                >
                  Get directions
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </a>
              </div>
            </RevealBlock>

            <ScrollScaleFrame className="lg:col-span-7">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[#E6E3DD] dark:border-[#2A2926] bg-[#EFECE6] dark:bg-[#1E1E1B]">
                <iframe
                  title="APS College of Engineering Campus Map"
                  src={SITE_INFO.mapEmbedUrl}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{ backgroundColor: "#EFECE6" }}
                  className="h-full w-full border-0"
                />
              </div>
            </ScrollScaleFrame>
          </div>
        </div>
      </section>
    </EngShell>
  );
}

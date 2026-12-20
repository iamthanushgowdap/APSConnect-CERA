"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import { OrbitEngineeringHero } from "@/components/engineering/orbit-eng-hero";
import {
  OutcomesInkChapter,
  RevealBlock,
} from "@/components/engineering/eng-motion";
import { EditorialCard } from "@/components/engineering/editorial-card";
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

export default function EngineeringHomePage() {
  const [activeDeptTab, setActiveDeptTab] =
    useState<(typeof DEPT_TABS)[number]>("Undergraduate Engineering");

  const filteredDepts = useMemo(
    () => DEPARTMENTS.filter((d) => d.category === activeDeptTab),
    [activeDeptTab]
  );

  const featuredProg = HOME_PROGRAMMES[0];
  const secondaryProgs = HOME_PROGRAMMES.slice(1);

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

      {/* 3. Asymmetric Magazine Bento Showcase for 5 B.E. Programmes */}
      <section
        id="programmes"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E6E3DD] dark:border-[#262522]">
          <RevealBlock className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
              <span className="h-[1px] w-7 bg-[#141414] dark:bg-[#F5F3EE]" />
              <span>Undergraduate Engineering</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] leading-[1.02] text-[#121212] dark:text-[#F5F3EE]">
              Five branches. <em className="italic font-normal">One campus.</em>
            </h2>
          </RevealBlock>

          <RevealBlock delay={0.08}>
            <Link
              href="/departments"
              className="inline-flex items-center gap-2 h-10 px-5 rounded-[8px] border border-[#D8D4CC] dark:border-[#2E2D29] bg-white dark:bg-[#171614] text-sm font-medium text-[#121212] dark:text-[#F5F3EE] hover:border-[#141414] dark:hover:border-[#F5F3EE] transition-colors whitespace-nowrap"
            >
              View all 11 departments
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </RevealBlock>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Featured CSE Card spanning 7 cols */}
          <RevealBlock className="lg:col-span-7">
            <EditorialCard className="h-full" lift={-6}>
              <Link
                href={featuredProg.href as any}
                className="h-full flex flex-col justify-between"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#ECE9E2] dark:bg-[#22211E]">
                  <img
                    src="https://apset.co.in/assets/eng/cse-lab-2.jpg"
                    alt="Computer Science & Engineering lab session"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-[#141413]/15 group-hover:bg-[#141413]/5 transition-colors duration-500" />
                  <span className="absolute left-4 top-4 font-mono text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-[#FBFAF7]/95 text-[#121212] border border-[#E6E3DD] backdrop-blur-sm">
                    01 · {featuredProg.tag}
                  </span>
                  <span className="absolute right-4 bottom-4 font-mono text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-[#141413]/85 text-[#FBFAF7] backdrop-blur-sm">
                    Intake 120
                  </span>
                </div>

                <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="space-y-2.5 max-w-md">
                    <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE] leading-tight">
                      {featuredProg.name}
                    </h3>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#6F6E6A] dark:text-[#A3A19B]">
                      {featuredProg.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 h-9 px-4 rounded-[8px] border border-[#E4E0D8] dark:border-[#2C2B27] bg-[#FBFAF7] dark:bg-[#22211E] text-xs sm:text-sm font-medium text-[#121212] dark:text-[#F5F3EE] whitespace-nowrap shrink-0 transition-colors group-hover:bg-[#141414] group-hover:text-[#FBFAF7] dark:group-hover:bg-[#F5F3EE] dark:group-hover:text-[#121212]">
                    Explore
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={1.7}
                    />
                  </span>
                </div>
              </Link>
            </EditorialCard>
          </RevealBlock>

          {/* 4 Remaining B.E. Branches in balanced 2x2 Bento stack spanning 5 cols */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
            {secondaryProgs.map((prog, idx) => (
              <RevealBlock key={prog.href} delay={(idx + 1) * 0.05} className="h-full">
                <EditorialCard className="h-full" lift={-5}>
                  <Link
                    href={prog.href as any}
                    className="h-full flex flex-col justify-between p-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-[5px] bg-[#F4F2ED] dark:bg-[#242320] text-[#121212] dark:text-[#F5F3EE] border border-[#E6E3DD] dark:border-[#32312D] transition-colors group-hover:bg-[#141414] group-hover:text-[#FBFAF7] dark:group-hover:bg-[#F5F3EE] dark:group-hover:text-[#121212]">
                          {prog.tag}
                        </span>
                        <span className="font-display italic text-2xl text-[#C5C2BA] dark:text-[#45433D] leading-none transition-colors duration-300 group-hover:text-[#121212] dark:group-hover:text-[#F5F3EE]">
                          0{idx + 2}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-medium tracking-[-0.025em] leading-snug text-[#121212] dark:text-[#F5F3EE]">
                        {prog.name}
                      </h3>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[#6F6E6A] dark:text-[#A3A19B]">
                        {prog.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#F0EDE7] dark:border-[#242320] flex items-center justify-between text-xs font-medium text-[#121212] dark:text-[#F5F3EE]">
                      <span>View branch</span>
                      <span className="h-6 w-6 rounded-[6px] border border-[#E4E0D8] dark:border-[#302E2A] grid place-items-center transition-colors group-hover:bg-[#141414] group-hover:text-[#FBFAF7] dark:group-hover:bg-[#F5F3EE] dark:group-hover:text-[#121212]">
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          strokeWidth={1.6}
                        />
                      </span>
                    </div>
                  </Link>
                </EditorialCard>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive All-11-Departments Explorer Strip */}
      <section className="border-t border-[#E6E3DD] dark:border-[#242320] bg-[#F4F2ED]/60 dark:bg-[#131312] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Directory index
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#121212] dark:text-[#F5F3EE]">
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
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {filteredDepts.map((dept) => (
                <EditorialCard key={dept.slug} lift={-4}>
                  <Link
                    href={`/departments/${dept.slug}` as any}
                    className="h-full flex flex-col justify-between p-5 sm:p-6"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                        <span className="px-2 py-0.5 rounded-[5px] bg-[#F4F2ED] dark:bg-[#242320] border border-[#E6E3DD] dark:border-[#32312D] text-[#121212] dark:text-[#F5F3EE] transition-colors group-hover:bg-[#141414] group-hover:text-[#FBFAF7] dark:group-hover:bg-[#F5F3EE] dark:group-hover:text-[#121212]">
                          {dept.shortName}
                        </span>
                        {dept.stats[0] && (
                          <span className="tabular-nums">
                            {dept.stats[0].label === "Established"
                              ? `Est. ${dept.stats[0].value}`
                              : `${dept.stats[0].value} ${dept.stats[0].label}`}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[#121212] dark:text-[#F5F3EE] leading-snug">
                        {dept.name}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#6F6E6A] dark:text-[#A3A19B] line-clamp-2">
                        {dept.summary}
                      </p>
                    </div>

                    <span className="mt-5 pt-3 border-t border-[#F0EDE7] dark:border-[#242320] flex items-center justify-between text-xs font-medium text-[#121212] dark:text-[#F5F3EE]">
                      <span>Open department</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        strokeWidth={1.6}
                      />
                    </span>
                  </Link>
                </EditorialCard>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 5. High-Contrast Ink Chapter: Built for Outcomes + NAAC Snapshot */}
      <section id="why">
        <OutcomesInkChapter items={WHY_APS} naacStats={NAAC_DATA.stats} />
      </section>

      {/* 6. Curved 3D Campus Gallery */}
      <section
        id="gallery"
        className="bg-[#FBFAF7] dark:bg-[#10100F] border-b border-[#E6E3DD] dark:border-[#242320] py-16 sm:py-20 lg:py-24"
      >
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
            <div className="space-y-2.5 max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                <span className="h-[1px] w-6 bg-[#141414] dark:bg-[#F5F3EE]" />
                <span>Anantha Gnana Gangothri</span>
                <span className="h-[1px] w-6 bg-[#141414] dark:bg-[#F5F3EE]" />
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] leading-[1.0] text-[#121212] dark:text-[#F5F3EE]">
                Inside the <em className="italic font-normal">campus.</em>
              </h2>
            </div>

            <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-[#6F6E6A] dark:text-[#A3A19B]">
              Classrooms, computing laboratories, cloud sessions, and faculty at the Somanahalli campus along Kanakapura Main Road.
            </p>
          </div>
        </TiltedGridHero>

        {/* Exact Gallery Captions Index */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11.5px] font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
            {CAMPUS_GALLERY.map((photo, idx) => (
              <span key={photo.src} className="whitespace-nowrap">
                {String(idx + 1).padStart(2, "0")} · {photo.caption}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Founder Heritage Editorial Spread */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border border-[#E4E0D8] dark:border-[#2B2926] rounded-[18px] bg-white dark:bg-[#171614] shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_24px_50px_-30px_rgba(20,18,15,0.2)] dark:shadow-[0_24px_50px_-28px_rgba(0,0,0,0.65)] p-7 sm:p-12 lg:p-14">
          <div className="lg:col-span-3 flex flex-col items-start gap-4">
            <img
              src={SITE_INFO.logoUrl}
              alt="APS College of Engineering logo"
              className="h-20 w-auto sm:h-24 object-contain brightness-0 dark:brightness-0 dark:invert"
            />
            <div>
              <p className="font-display italic text-3xl text-[#121212] dark:text-[#F5F3EE] leading-none">
                Since 1935
              </p>
              <p className="mt-1.5 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Acharya Patashala
              </p>
            </div>
          </div>

          <div className="lg:col-span-9 space-y-6 lg:border-l lg:border-[#E6E3DD] lg:dark:border-[#2A2926] lg:pl-12">
            <blockquote className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] leading-[1.28] tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE]">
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
          </div>
        </RevealBlock>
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

            <RevealBlock delay={0.1} className="lg:col-span-7">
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
            </RevealBlock>
          </div>
        </div>
      </section>
    </EngShell>
  );
}

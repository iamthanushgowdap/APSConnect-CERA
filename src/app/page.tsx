"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { EngShell } from "@/components/engineering/eng-shell";
import {
  CampusGalleryStrip,
  HeroParallaxFrame,
  RevealBlock,
} from "@/components/engineering/eng-motion";
import {
  AT_A_GLANCE,
  CAMPUS_GALLERY,
  HOME_PROGRAMMES,
  SITE_INFO,
  WHY_APS,
} from "@/data/aps-engineering";

export default function EngineeringHomePage() {
  return (
    <EngShell>
      {/* Hero: Asymmetric split, fits comfortably above the fold */}
      <section
        id="top"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <RevealBlock y={14}>
              <p className="text-xs font-mono text-[#1E3A5F] dark:text-[#60A5FA] uppercase tracking-[0.16em]">
                {SITE_INFO.heroEyebrow}
              </p>
            </RevealBlock>

            <RevealBlock delay={0.05} y={18}>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.08] text-slate-900 dark:text-slate-100">
                {SITE_INFO.heroTitle}
              </h1>
            </RevealBlock>

            <RevealBlock delay={0.1} y={16}>
              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-[56ch]">
                {SITE_INFO.heroSubtext}
              </p>
            </RevealBlock>

            <RevealBlock delay={0.15} y={12}>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href="#programmes"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-[4px] bg-[#1E3A5F] dark:bg-[#60A5FA] text-white dark:text-[#0B1016] text-sm font-medium whitespace-nowrap hover:opacity-90 active:scale-[0.98] transition"
                >
                  Explore programmes
                  <ArrowRight className="ml-2 h-4 w-4" strokeWidth={1.5} />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-[4px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-900 dark:text-slate-100 text-sm font-medium whitespace-nowrap hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition"
                >
                  Admission enquiry
                </a>
              </div>
            </RevealBlock>
          </div>

          <div className="lg:col-span-6">
            <RevealBlock delay={0.12} y={24}>
              <HeroParallaxFrame
                src={SITE_INFO.heroImage.src}
                alt={SITE_INFO.heroImage.alt}
              />
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* At a glance: 4-cell ruled institutional strip */}
      <section
        aria-label="At a glance"
        className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {AT_A_GLANCE.map((stat, idx) => (
              <RevealBlock
                key={stat.label}
                delay={idx * 0.05}
                className={`py-8 sm:py-10 border-slate-200 dark:border-slate-800 ${
                  idx % 2 === 1 ? "border-l pl-5 sm:pl-6" : "pr-5 sm:pr-6"
                } ${idx >= 2 ? "border-t lg:border-t-0" : ""} ${
                  idx > 0 ? "lg:border-l lg:pl-8" : "lg:pl-0"
                } ${idx < 3 ? "lg:pr-8" : "lg:pr-0"}`}
              >
                <p className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {stat.label}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Undergraduate engineering programmes: clean editorial ledger */}
      <section
        id="programmes"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-28"
      >
        <RevealBlock className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Undergraduate engineering programmes
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Five B.E. branches offered on the Anantha Gnana Gangothri campus under Visvesvaraya Technological University.
          </p>
        </RevealBlock>

        <div className="mt-12 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {HOME_PROGRAMMES.map((prog, idx) => (
            <RevealBlock key={prog.href} delay={idx * 0.04}>
              <Link
                href={prog.href as any}
                className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 py-7 sm:py-8 items-start md:items-center transition-colors hover:bg-white dark:hover:bg-[#111820] -mx-3 px-3 sm:-mx-4 sm:px-4 rounded-[4px]"
              >
                <div className="md:col-span-2">
                  <span className="inline-block font-mono text-xs font-medium px-2.5 py-1 rounded-[4px] border border-slate-300 dark:border-slate-700 text-[#1E3A5F] dark:text-[#60A5FA] bg-white dark:bg-[#0B1016]">
                    {prog.tag}
                  </span>
                </div>
                <div className="md:col-span-4">
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A5F] dark:group-hover:text-[#60A5FA] transition-colors">
                    {prog.name}
                  </h3>
                </div>
                <div className="md:col-span-5">
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {prog.description}
                  </p>
                </div>
                <div className="md:col-span-1 flex md:justify-end">
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A5F] dark:text-[#60A5FA] whitespace-nowrap">
                    Visit
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </span>
                </div>
              </Link>
            </RevealBlock>
          ))}
        </div>

        <RevealBlock className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
          <Link
            href="/departments"
            className="inline-flex items-center justify-center h-10 px-5 rounded-[4px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-sm font-medium text-slate-900 dark:text-slate-100 hover:border-[#1E3A5F] dark:hover:border-[#60A5FA] transition-colors whitespace-nowrap"
          >
            View all 11 departments
            <ArrowRight className="ml-2 h-4 w-4" strokeWidth={1.5} />
          </Link>
          <Link
            href="/naac"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A5F] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
          >
            NAAC &amp; IQAC accreditation records
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </RevealBlock>
      </section>

      {/* Why APS: 2x2 architectural layout */}
      <section
        id="why"
        className="border-t border-slate-200 dark:border-slate-800 bg-[#F1F3F5] dark:bg-[#0D131B] py-20 sm:py-24 lg:py-28"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Built for outcomes
            </h2>
          </RevealBlock>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-[6px] overflow-hidden">
            {WHY_APS.map((item, idx) => (
              <RevealBlock
                key={item.title}
                delay={idx * 0.05}
                className="bg-white dark:bg-[#111820] p-7 sm:p-10"
              >
                <p className="text-xs font-mono text-slate-400 dark:text-slate-500">
                  {String(idx + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-[44ch]">
                  {item.description}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Gallery: GSAP ScrollTrigger horizontal pan on desktop, grid on mobile/tablet */}
      <section id="gallery">
        <CampusGalleryStrip photos={CAMPUS_GALLERY} />
      </section>

      {/* Founder & Heritage Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <RevealBlock className="border border-slate-200 dark:border-slate-800 rounded-[6px] bg-white dark:bg-[#111820] p-6 sm:p-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
          <img
            src={SITE_INFO.logoUrl}
            alt="APS crest"
            className="h-16 w-16 sm:h-20 sm:w-20 rounded-[6px] object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div className="space-y-3 flex-1">
            <p className="text-base sm:text-lg leading-relaxed text-slate-800 dark:text-slate-200 max-w-[68ch]">
              {SITE_INFO.heritageText}
            </p>
            <a
              href={SITE_INFO.founderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A5F] dark:text-[#60A5FA] hover:underline"
            >
              The founder&apos;s story
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        </RevealBlock>
      </section>

      {/* Contact & Campus Map */}
      <section
        id="contact"
        className="border-t border-slate-200 dark:border-slate-800 bg-[#F1F3F5] dark:bg-[#0D131B] py-20 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <RevealBlock className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Join APS College of Engineering
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="h-5 w-5 shrink-0 mt-0.5 text-[#1E3A5F] dark:text-[#60A5FA]"
                    strokeWidth={1.5}
                  />
                  <p className="leading-relaxed">{SITE_INFO.address}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone
                    className="h-5 w-5 shrink-0 text-[#1E3A5F] dark:text-[#60A5FA]"
                    strokeWidth={1.5}
                  />
                  <a href={SITE_INFO.phoneHref} className="hover:underline">
                    {SITE_INFO.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail
                    className="h-5 w-5 shrink-0 text-[#1E3A5F] dark:text-[#60A5FA]"
                    strokeWidth={1.5}
                  />
                  <a
                    href={SITE_INFO.emailHref}
                    className="hover:underline break-all"
                  >
                    {SITE_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={SITE_INFO.emailHref}
                  className="inline-flex items-center justify-center h-11 px-6 rounded-[4px] bg-[#1E3A5F] dark:bg-[#60A5FA] text-white dark:text-[#0B1016] text-sm font-medium whitespace-nowrap hover:opacity-90 active:scale-[0.98] transition"
                >
                  Email us
                </a>
                <a
                  href={SITE_INFO.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-[4px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-900 dark:text-slate-100 text-sm font-medium whitespace-nowrap hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition"
                >
                  Get directions
                  <ArrowUpRight className="ml-2 h-4 w-4" strokeWidth={1.5} />
                </a>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-7">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[6px] border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
                <iframe
                  title="APS College of Engineering Campus Map"
                  src={SITE_INFO.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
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

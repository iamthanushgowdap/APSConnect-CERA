"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * Crisp 2px reading progress rule pinned to the top viewport edge.
 * Transform-only (scaleX) via Motion useScroll + useSpring.
 */
export function ScrollProgressRule() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[80] h-[2px] origin-left bg-[#141414] dark:bg-[#F5F3EE] pointer-events-none"
    />
  );
}

function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/**
 * Scroll-linked vertical parallax wrapper for focal media, emblems, or editorial blocks.
 * Runs purely on GPU transform via Motion useScroll + useTransform (works smoothly on mobile, tablet, and desktop).
 */
function ScrollParallaxInner({
  children,
  className = "",
  distance = 28,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollParallax({
  children,
  className = "",
  distance = 28,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}) {
  const hydrated = useHydrated();
  const reduce = useReducedMotion();

  if (!hydrated || reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <ScrollParallaxInner className={className} distance={distance}>
      {children}
    </ScrollParallaxInner>
  );
}

/**
 * Scroll-linked scale & lift entrance for full-bleed showcase bands (e.g., 3D Campus Gallery, Map).
 * Feels tactile on mobile, tablet, and desktop without hiding content.
 */
function ScrollScaleFrameInner({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.65, 0.92, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ scale, opacity }} className="will-change-transform origin-center">
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollScaleFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const hydrated = useHydrated();
  const reduce = useReducedMotion();

  if (!hydrated || reduce) {
    return <div className={className}>{children}</div>;
  }

  return <ScrollScaleFrameInner className={className}>{children}</ScrollScaleFrameInner>;
}

/**
 * Scroll-linked horizontal hairline rule that draws left-to-right as the user scrolls past.
 */
function ScrollDrawRuleInner({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "end 65%"],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  return (
    <div ref={ref} className={`w-full overflow-hidden ${className}`}>
      <motion.div
        style={{ scaleX }}
        className="h-[1px] w-full origin-left bg-[#141414]/25 dark:bg-white/25 will-change-transform"
      />
    </div>
  );
}

export function ScrollDrawRule({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const reduce = useReducedMotion();

  if (!hydrated || reduce) {
    return (
      <div className={`w-full overflow-hidden ${className}`}>
        <div className="h-[1px] w-full bg-[#141414]/20 dark:bg-white/20" />
      </div>
    );
  }

  return <ScrollDrawRuleInner className={className} />;
}

/**
 * Editorial reveal block with subtle lift and fade.
 * Honors prefers-reduced-motion automatically and never stays hidden after scrolling into view.
 */
export function RevealBlock({
  children,
  delay = 0,
  className = "",
  y = 18,
  id,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  id?: string;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

/**
 * Split-screen sticky editorial gallery showcase.
 * Desktop: sticky left Newsreader heading + live counter synchronized to vertical parallax photos on the right.
 * Tablet / Mobile: crisp horizontal snap-scrolling filmstrip with caption cards.
 */
export function StickyGalleryShowcase({ photos }: { photos: GalleryPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const els = itemRefs.current.filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-gallery-idx"));
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [photos.length]);

  const currentPhoto = photos[activeIndex] ?? photos[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Editorial Left Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <div className="flex items-center gap-3 text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
            <span className="h-[1px] w-7 bg-[#141414] dark:bg-[#F5F3EE]" />
            <span>Anantha Gnana Gangothri</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] leading-[1.02] text-[#121212] dark:text-[#F5F3EE]">
            Inside the <em className="italic font-normal">campus.</em>
          </h2>

          <p className="text-sm sm:text-base leading-relaxed text-[#6F6E6A] dark:text-[#A3A19B] max-w-[44ch]">
            Classrooms, computing laboratories, cloud sessions, and faculty on the Somanahalli campus along Kanakapura Main Road.
          </p>

          {/* Desktop Live Counter */}
          <div className="hidden lg:flex items-end justify-between border-t border-[#E6E3DD] dark:border-[#2A2926] pt-5 max-w-sm">
            <div>
              <p className="text-[11px] font-mono text-[#8B8A87] uppercase tracking-[0.14em]">
                Currently viewing
              </p>
              <p className="mt-1 text-base font-medium text-[#121212] dark:text-[#F5F3EE]">
                {currentPhoto?.caption}
              </p>
            </div>
            <p className="font-display italic text-3xl text-[#121212] dark:text-[#F5F3EE] tabular-nums leading-none">
              {String(activeIndex + 1).padStart(2, "0")}
              <span className="not-italic font-mono text-xs text-[#8B8A87] ml-1.5">
                / {String(photos.length).padStart(2, "0")}
              </span>
            </p>
          </div>

          {/* Desktop jump index */}
          <div className="hidden lg:flex flex-wrap gap-2 pt-1 max-w-sm">
            {photos.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  itemRefs.current[idx]?.scrollIntoView({
                    behavior: reduce ? "auto" : "smooth",
                    block: "center",
                  });
                }}
                className={`h-8 px-2.5 rounded-[6px] border text-[11px] font-mono transition-colors ${
                  activeIndex === idx
                    ? "border-[#141414] bg-[#141414] text-[#FBFAF7] dark:border-[#F5F3EE] dark:bg-[#F5F3EE] dark:text-[#121212]"
                    : "border-[#E6E3DD] dark:border-[#2A2926] text-[#6F6E6A] dark:text-[#A3A19B] hover:border-[#141414]/40 dark:hover:border-[#F5F3EE]/40"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Vertical Staggered Photo Feed */}
        <div className="hidden lg:flex lg:col-span-7 flex-col gap-10">
          {photos.map((photo, idx) => (
            <ParallaxGalleryCard
              key={photo.src}
              photo={photo}
              idx={idx}
              setRef={(el) => {
                itemRefs.current[idx] = el;
              }}
            />
          ))}
        </div>

        {/* Mobile / Tablet Snap-Scroll Filmstrip */}
        <div className="lg:hidden -mx-4 px-4 sm:-mx-6 sm:px-6 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex gap-4 w-max">
            {photos.map((photo, idx) => (
              <figure
                key={photo.src}
                className="w-[82vw] max-w-[420px] shrink-0 snap-center"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-[#E6E3DD] dark:border-[#2A2926] bg-[#EFECE6] dark:bg-[#191917]">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-[#121212] dark:text-[#F5F3EE]">
                    {photo.caption}
                  </span>
                  <span className="font-mono text-[11px] text-[#8B8A87] shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}/{String(photos.length).padStart(2, "0")}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ParallaxGalleryCard({
  photo,
  idx,
  setRef,
}: {
  photo: GalleryPhoto;
  idx: number;
  setRef: (el: HTMLElement | null) => void;
}) {
  const localRef = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: localRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <motion.figure
      ref={(el) => {
        localRef.current = el;
        setRef(el);
      }}
      data-gallery-idx={idx}
      initial={reduce ? undefined : { opacity: 0.9, y: 20 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={idx % 2 === 1 ? "ml-10" : "mr-6"}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[#E6E3DD] dark:border-[#2A2926] bg-[#EFECE6] dark:bg-[#191917]">
        {reduce ? (
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <motion.img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            style={{ y, scale: 1.09 }}
            className="h-full w-full object-cover will-change-transform"
          />
        )}
      </div>
      <figcaption className="mt-3 flex items-center justify-between text-xs sm:text-sm text-[#6F6E6A] dark:text-[#A3A19B]">
        <span className="font-medium text-[#121212] dark:text-[#F5F3EE]">
          {photo.caption}
        </span>
        <span className="font-mono text-[11px] tabular-nums">
          Plate {String(idx + 1).padStart(2, "0")}
        </span>
      </figcaption>
    </motion.figure>
  );
}

/**
 * Full-bleed high-contrast editorial ink chapter for "Built for outcomes" + NAAC summary.
 */
export function OutcomesInkChapter({
  items,
  naacStats,
}: {
  items: { title: string; description: string }[];
  naacStats: { value: string; label: string }[];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });
  const driftX = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);

  return (
    <div
      ref={wrapRef}
      className="relative overflow-hidden bg-[#141413] dark:bg-[#171614] text-[#F5F3EE] border-y border-[#2A2926]"
    >
      {/* Subtle oversized background serif numeral drift */}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{ x: driftX }}
          className="pointer-events-none select-none absolute -top-12 right-0 font-display italic text-[14rem] sm:text-[20rem] lg:text-[26rem] leading-none text-white/[0.025] whitespace-nowrap"
        >
          1997
        </motion.div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3 text-xs font-mono text-[#A3A19B]">
              <span className="h-[1px] w-7 bg-[#F5F3EE]/50" />
              <span>Why APS</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.04em] leading-[1.02]">
              Built for <em className="italic font-normal">outcomes.</em>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <Link
              href="/naac"
              className="inline-flex items-center gap-2 h-10 px-5 rounded-[8px] border border-white/20 bg-white/5 text-sm font-medium text-[#F5F3EE] hover:bg-white/10 transition-colors"
            >
              View NAAC &amp; IQAC records
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* 4 Editorial Outcome Chapters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/15">
          {items.map((item, idx) => (
            <RevealBlock
              key={item.title}
              delay={idx * 0.06}
              className={`group relative py-8 sm:py-10 border-b border-white/15 lg:border-b-0 transition-colors duration-300 hover:bg-white/[0.035] ${
                idx % 2 === 1 ? "sm:pl-8 sm:border-l" : "sm:pr-8"
              } ${
                idx > 0 ? "lg:border-l lg:pl-8" : "lg:pl-0"
              } ${idx < 3 ? "lg:pr-8" : "lg:pr-0"}`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#F5F3EE] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />
              <span className="font-display italic text-4xl sm:text-5xl text-white/35 leading-none block transition-all duration-300 group-hover:text-white/90 group-hover:translate-x-1">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-lg font-medium tracking-[-0.015em] text-[#F5F3EE]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8A59E] transition-colors group-hover:text-[#D1CEC6]">
                {item.description}
              </p>
            </RevealBlock>
          ))}
        </div>

        {/* Real NAAC Snapshot Ribbon */}
        <div className="rounded-[12px] border border-white/15 bg-white/[0.03] px-6 py-7 sm:px-8 sm:py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-1 max-w-md">
              <p className="text-xs font-mono text-[#A8A59E]">
                Accreditation record
              </p>
              <p className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#F5F3EE]">
                NAAC Accredited, <em className="italic font-normal">1st Cycle.</em>
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10">
              {naacStats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display italic text-3xl sm:text-4xl text-[#F5F3EE] tabular-nums leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-[#A8A59E]">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

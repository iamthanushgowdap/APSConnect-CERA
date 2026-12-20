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

function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/**
 * Crisp 2px reading progress rule pinned to the top viewport edge.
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
      className="fixed top-0 left-0 right-0 z-[80] h-[2px] origin-left eng-underline-bar pointer-events-none motion-reduce:hidden"
    />
  );
}

/**
 * Scroll-linked vertical parallax wrapper for focal media, emblems, or editorial blocks.
 * Defers target-bound useScroll until hydration completes so SSR never throws.
 */
function ScrollParallaxInner({
  children,
  className = "",
  distance = 24,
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
  distance = 24,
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
 * Scroll-linked scale entrance for full-bleed showcase bands.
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
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.72, 0.94, 1]);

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
    offset: ["start 92%", "end 65%"],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  return (
    <div ref={ref} className={`w-full overflow-hidden ${className}`}>
      <motion.div
        style={{ scaleX }}
        className="h-px w-full origin-left eng-underline-bar opacity-25 will-change-transform"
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
        <div className="h-px w-full eng-underline-bar opacity-20" />
      </div>
    );
  }

  return <ScrollDrawRuleInner className={className} />;
}

/**
 * Editorial reveal block with subtle lift and fade.
 * Always visible by default when reduced motion is preferred.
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
      initial={{ opacity: 0.92, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Full-bleed high-contrast editorial ink chapter for "Built for outcomes" and NAAC summary.
 */
function OutcomesWatermark() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const driftX = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);

  return (
    <div ref={ref} className="pointer-events-none select-none absolute -top-12 right-0">
      <motion.div
        aria-hidden="true"
        style={{ x: driftX }}
        className="eng-display text-[14rem] sm:text-[20rem] lg:text-[26rem] leading-none opacity-[0.03] whitespace-nowrap"
      >
        1997
      </motion.div>
    </div>
  );
}

export function OutcomesInkChapter({
  items,
  naacStats,
}: {
  items: { title: string; description: string }[];
  naacStats: { value: string; label: string }[];
}) {
  const hydrated = useHydrated();
  const reduce = useReducedMotion();

  return (
    <div className="relative overflow-hidden eng-band border-y">
      {hydrated && !reduce && <OutcomesWatermark />}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-28 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="eng-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.035em] leading-[1.04]">
              Built for outcomes
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <Link
              href="/naac"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-[8px] border border-current/20 eng-band-surface text-sm font-medium transition-opacity hover:opacity-80"
            >
              <span>View NAAC and IQAC records</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* Four Outcome Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/15">
          {items.map((item, idx) => (
            <RevealBlock
              key={item.title}
              delay={idx * 0.05}
              className={`group relative py-8 sm:py-10 border-b border-white/15 lg:border-b-0 transition-colors duration-300 hover:bg-white/[0.04] ${
                idx % 2 === 1 ? "sm:pl-8 sm:border-l" : "sm:pr-8"
              } ${idx > 0 ? "lg:border-l lg:pl-8" : "lg:pl-0"} ${
                idx < 3 ? "lg:pr-8" : "lg:pr-0"
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-current transition-transform duration-500 motion-reduce:transition-none group-hover:scale-x-100"
              />
              <span className="eng-display text-4xl sm:text-5xl opacity-35 leading-none block transition-opacity duration-300 group-hover:opacity-90 tabular-nums">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-lg font-medium tracking-[-0.015em]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed eng-band-muted">
                {item.description}
              </p>
            </RevealBlock>
          ))}
        </div>

        {/* NAAC Snapshot Band */}
        <div className="rounded-[12px] border border-white/15 eng-band-surface px-6 py-7 sm:px-8 sm:py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-1.5 max-w-md">
              <p className="text-xs eng-band-muted">Accreditation record</p>
              <p className="eng-display text-2xl sm:text-3xl font-medium tracking-[-0.03em]">
                NAAC Accredited, First Cycle
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10">
              {naacStats.map((stat) => (
                <div key={stat.label}>
                  <p className="eng-display text-3xl sm:text-4xl tabular-nums leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs eng-band-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

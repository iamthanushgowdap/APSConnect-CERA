"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
 * 2px Swiss red reading progress rule pinned to the top viewport edge.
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
      className="fixed top-0 left-0 right-0 z-[80] h-[2px] origin-left eng-progress pointer-events-none motion-reduce:hidden"
    />
  );
}

/**
 * Scroll-linked scale settle wrapper, deferred until hydration completes.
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
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.76, 0.95, 1]);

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
 * Scroll-linked vertical parallax wrapper, deferred until hydration completes.
 */
function ScrollParallaxInner({
  children,
  className = "",
  distance = 22,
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
  distance = 22,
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
 * Quiet vertical reveal block for sections. Always visible under reduced motion.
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
        duration: 0.5,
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
 * Grid-style asymmetric outcomes chapter on --eng-paper-2 (no borders, no card boxes).
 */
export function OutcomesInkChapter({
  items,
}: {
  items: { title: string; description: string }[];
  naacStats?: { value: string; label: string }[];
}) {
  return (
    <div className="eng-paper-2">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24 lg:py-28 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h2 className="eng-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.035em] leading-[1.0] eng-ink">
              Built for outcomes
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base eng-ink-2 max-w-[44ch]">
              Recognised academic programmes grounded in practical laboratory training and a Bengaluru trust educating since 1935.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {items.map((item, idx) => (
            <RevealBlock key={item.title} delay={idx * 0.05} className="space-y-3">
              <h3 className="eng-display text-xl sm:text-2xl font-bold tracking-[-0.025em] eng-ink leading-snug">
                {item.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed eng-ink-2">
                {item.description}
              </p>
            </RevealBlock>
          ))}
        </div>
      </div>
    </div>
  );
}

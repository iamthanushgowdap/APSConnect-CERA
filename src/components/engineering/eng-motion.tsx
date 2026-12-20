"use client";

import React, { useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Crisp 2px reading progress indicator pinned below the top viewport edge.
 * Transform-only (scaleX) via Motion useScroll + useSpring.
 */
export function ScrollProgressRule() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left bg-[#1E3A5F] dark:bg-[#60A5FA] pointer-events-none"
    />
  );
}

/**
 * Quiet editorial scroll-reveal block.
 * Honors prefers-reduced-motion automatically.
 */
export function RevealBlock({
  children,
  delay = 0,
  className = "",
  y = 20,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle scroll-linked parallax frame for the hero classroom photograph.
 * Attached to a non-sticky wrapper ref for smooth compositor-only motion.
 */
export function HeroParallaxFrame({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.08]);

  return (
    <figure ref={containerRef} className="w-full">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
        {reduce ? (
          <img
            src={src}
            alt={alt}
            loading="eager"
            className="h-full w-full object-cover"
          />
        ) : (
          <motion.img
            src={src}
            alt={alt}
            loading="eager"
            style={{ y: imageY, scale: imageScale }}
            className="h-full w-full object-cover will-change-transform"
          />
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

/**
 * GSAP ScrollTrigger horizontal gallery track on laptop/desktop (>= 1024px).
 * Gracefully degrades to a responsive grid/snap strip on mobile, tablet,
 * and whenever prefers-reduced-motion is active.
 */
export function CampusGalleryStrip({ photos }: { photos: GalleryPhoto[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !wrapRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(min-width: 1024px)", () => {
        const track = trackRef.current;
        const wrap = wrapRef.current;
        if (!track || !wrap) return;

        const getDistance = () =>
          Math.max(0, track.scrollWidth - wrap.clientWidth + 48);

        if (getDistance() <= 0) return;

        gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top top",
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });
    }, wrapRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reduce, photos.length]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full overflow-hidden border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 lg:pt-24 pb-8">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Campus Gallery
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-[60ch]">
          Classrooms, computing laboratories, and faculty at the Somanahalli campus.
        </p>
      </div>

      {/* Desktop: GSAP-scrubbed horizontal strip. Mobile/Tablet: clean 1-2 col grid */}
      <div className="max-w-7xl lg:max-w-none mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 lg:pb-24">
        <div
          ref={trackRef}
          className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:flex lg:flex-nowrap lg:gap-6 lg:w-max lg:pr-12"
        >
          {photos.map((photo, idx) => (
            <figure
              key={`${photo.src}-${idx}`}
              className="group lg:w-[440px] xl:w-[500px] lg:shrink-0"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[6px] border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}

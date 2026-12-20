"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface EditorialCardProps {
  children: React.ReactNode;
  className?: string;
  spotlight?: boolean;
  lift?: number;
}

/**
 * Tactile, editorial monochrome card primitive with:
 * - Layered architectural elevation (subtle top edge highlight + soft drop shadow)
 * - Smooth Motion spring lift on hover
 * - Pointer-tracking monochrome sheen (zero purple gradients)
 * - Animated bottom hairline sweep on hover
 * Respects prefers-reduced-motion automatically.
 */
export function EditorialCard({
  children,
  className = "",
  spotlight = true,
  lift = -5,
}: EditorialCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!spotlight || reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleLeave = () => {
    if (pos.active) setPos((p) => ({ ...p, active: false }));
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: lift }}
      whileTap={reduce ? undefined : { scale: 0.992 }}
      transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.8 }}
      className={`group relative overflow-hidden rounded-[14px] border border-[#E4E0D8] dark:border-[#2B2926] bg-white dark:bg-[#171614] shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_1px_2px_rgba(0,0,0,0.04),0_14px_30px_-20px_rgba(20,18,15,0.18)] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_18px_36px_-22px_rgba(0,0,0,0.65)] transition-colors duration-300 hover:border-[#141414]/40 dark:hover:border-[#F5F3EE]/35 ${className}`}
    >
      {/* Pointer-tracking monochrome sheen */}
      {spotlight && !reduce && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, rgba(20,20,20,0.055), transparent 62%)`,
          }}
        />
      )}
      {spotlight && !reduce && (
        <div
          aria-hidden="true"
          className="pointer-events-none hidden dark:block absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, rgba(245,243,238,0.07), transparent 62%)`,
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10 h-full">{children}</div>

      {/* Animated bottom hairline sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#141414] dark:bg-[#F5F3EE] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
    </motion.div>
  );
}

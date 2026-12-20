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
 * Tactile monochrome card primitive backed by Hallmark CSS tokens.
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
      className={`group relative overflow-hidden rounded-[14px] eng-card transition-colors duration-300 ${className}`}
    >
      {spotlight && !reduce && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, color-mix(in srgb, var(--eng-ink) 6%, transparent), transparent 62%)`,
          }}
        />
      )}

      <div className="relative z-10 h-full">{children}</div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 eng-underline-bar transition-transform duration-500 motion-reduce:transition-none group-hover:scale-x-100"
      />
    </motion.div>
  );
}

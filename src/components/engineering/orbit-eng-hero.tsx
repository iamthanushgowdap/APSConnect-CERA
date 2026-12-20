"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { CAMPUS_GALLERY, SITE_INFO } from "@/data/aps-engineering";

type OrbitPanel =
  | {
      kind: "card";
      phi: number;
      arc: number;
      y: number;
      h: number;
      code: string;
      title: string;
      sub: string;
      bgImage?: string;
    }
  | {
      kind: "tile";
      phi: number;
      arc: number;
      y: number;
      h: number;
      image: string;
      label: string;
    }
  | {
      kind: "glass";
      phi: number;
      arc: number;
      y: number;
      h: number;
    };

// Exact APS College of Engineering departments & campus photo panels orbiting the central frame
const ORBIT_PANELS: OrbitPanel[] = [
  {
    kind: "card",
    phi: -18,
    arc: 33,
    y: -36,
    h: 84,
    code: "CS",
    title: "CSE",
    sub: "Intake of 120.",
    bgImage: "https://apset.co.in/assets/eng/lab-cloud.jpg",
  },
  {
    kind: "card",
    phi: -4,
    arc: 29,
    y: 92,
    h: 74,
    code: "AI",
    title: "AI/ML",
    sub: "Intelligent systems.",
  },
  {
    kind: "card",
    phi: 44,
    arc: 35,
    y: 36,
    h: 76,
    code: "CY",
    title: "Cyber",
    sub: "Security & crypto.",
  },
  {
    kind: "tile",
    phi: -48,
    arc: 28,
    y: 78,
    h: 88,
    image: "https://apset.co.in/assets/eng/cse-lab-2.jpg",
    label: "Hands-on lab session",
  },
  {
    kind: "tile",
    phi: 74,
    arc: 28,
    y: -48,
    h: 82,
    image: "https://apset.co.in/assets/eng/lab-programming.jpg",
    label: "Programming lab",
  },
  {
    kind: "card",
    phi: -102,
    arc: 27,
    y: -28,
    h: 86,
    code: "IS",
    title: "ISE",
    sub: "Software & data.",
  },
  {
    kind: "card",
    phi: 112,
    arc: 29,
    y: 72,
    h: 78,
    code: "EC",
    title: "ECE",
    sub: "Since 1997.",
  },
  {
    kind: "tile",
    phi: -136,
    arc: 24,
    y: 72,
    h: 76,
    image: "https://apset.co.in/assets/eng/lab-computer.jpg",
    label: "Computer laboratory",
  },
  {
    kind: "card",
    phi: 152,
    arc: 25,
    y: -34,
    h: 82,
    code: "PG",
    title: "MBA",
    sub: "Management.",
  },
  {
    kind: "card",
    phi: -168,
    arc: 24,
    y: -22,
    h: 80,
    code: "CA",
    title: "MCA",
    sub: "Applications.",
  },
  {
    kind: "tile",
    phi: 178,
    arc: 24,
    y: 76,
    h: 78,
    image: "https://apset.co.in/assets/eng/faculty.jpg",
    label: "Faculty",
  },
  {
    kind: "glass",
    phi: -76,
    arc: 16,
    y: -60,
    h: 64,
  },
  {
    kind: "glass",
    phi: 132,
    arc: 15,
    y: 120,
    h: 58,
  },
];

// Real verified faculty photos from eng.apset.co.in (excluding broken krishanmurthy.jpg)
const FACULTY_AVATARS = [
  "https://docs.apset.co.in/eng/departments/cse/staff_photos/Shivamurthaiah.jpg",
  "https://docs.apset.co.in/eng/departments/cse/staff_photos/chaitraKR.jpg",
  "https://docs.apset.co.in/eng/departments/cse/staff_photos/sahana1.jpg",
  "https://docs.apset.co.in/eng/departments/cse/staff_photos/Vaibhavasindu.jpg",
  "https://docs.apset.co.in/eng/departments/cse/staff_photos/VenugopalD.jpg",
];

const CAMPUS_STACK = [
  "https://apset.co.in/assets/eng/cse-lab-2.jpg",
  "https://apset.co.in/assets/eng/lab-cloud.jpg",
  "https://apset.co.in/assets/eng/lab-programming.jpg",
];

const HERO_CSS = `
.oeh-scene {
  perspective: 1900px;
  perspective-origin: 50% 56%;
}
.oeh-world {
  transform-style: preserve-3d;
}
.oeh-orb {
  transform-style: preserve-3d;
  transform: rotateX(13.5deg) rotateZ(-2.2deg);
}
.oeh-spin,
.oeh-pnl {
  transform-style: preserve-3d;
}
.oeh-ring-path {
  position: absolute;
  border-radius: 9999px;
  box-shadow: inset 0 0 0 1px rgba(20, 20, 20, 0.14);
  clip-path: inset(0 0 46% 0);
  pointer-events: none;
}
.dark .oeh-ring-path {
  box-shadow: inset 0 0 0 1px rgba(245, 243, 238, 0.14);
}
.oeh-st {
  position: absolute;
  overflow: hidden;
  transition: opacity 0.4s ease;
  backface-visibility: visible;
}
.oeh-pn {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 12px;
  overflow: hidden;
}
.oeh-pn.glass {
  background: #f8f7f3;
  box-shadow: inset 0 0 0 1px rgba(20, 20, 20, 0.1), inset 0 -10px 20px rgba(0, 0, 0, 0.03);
}
.dark .oeh-pn.glass {
  background: #1d1c19;
  box-shadow: inset 0 0 0 1px rgba(245, 243, 238, 0.14);
}
.oeh-pn.tile {
  background-color: #dcd9d1;
  background-size: cover;
  background-position: center;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.65);
}
.oeh-pn .ct {
  position: absolute;
  inset: 0;
  transition: opacity 0.35s ease;
}
.oeh-bk .oeh-pn .ct {
  opacity: 0;
}
.oeh-bk .oeh-pn,
.oeh-bk .oeh-pn.tile {
  background: rgba(235, 233, 228, 0.72) !important;
  box-shadow: none;
}
.dark .oeh-bk .oeh-pn,
.dark .oeh-bk .oeh-pn.tile {
  background: rgba(34, 33, 30, 0.68) !important;
}
.oeh-pn .oeh-badge-sq {
  position: absolute;
  left: 16px;
  top: 50%;
  width: 28px;
  height: 28px;
  margin-top: -14px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: #141414;
  color: #fbfaf7;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.dark .oeh-pn .oeh-badge-sq {
  background: #f5f3ee;
  color: #121212;
}
.oeh-pn b {
  position: absolute;
  left: 54px;
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -0.025em;
  color: #141414;
  line-height: 20px;
  white-space: nowrap;
}
.dark .oeh-pn b {
  color: #f5f3ee;
}
.oeh-pn small {
  position: absolute;
  left: 54px;
  font-size: 10.5px;
  color: #6f6e6a;
  white-space: nowrap;
}
.dark .oeh-pn small {
  color: #a3a19b;
}

@keyframes oeh-spin {
  to { transform: rotate(360deg); }
}
@keyframes oeh-twinkle {
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(0.82) rotate(45deg); }
}
@keyframes oeh-eq {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.42); }
}
@keyframes oeh-floatA {
  0%, 100% { transform: translateY(0px) rotate(-5deg); }
  50% { transform: translateY(-9px) rotate(-3.8deg); }
}
@keyframes oeh-floatB {
  0%, 100% { transform: translateY(0px) rotate(6deg); }
  50% { transform: translateY(-8px) rotate(4.6deg); }
}
@keyframes oeh-pulse {
  0% { stroke-dashoffset: 32; opacity: 0; }
  10% { opacity: 1; }
  60% { opacity: 1; }
  75%, 100% { stroke-dashoffset: -360; opacity: 0; }
}
@keyframes oeh-rise {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}

.oeh-rise-1 { animation: oeh-rise 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.05s both; }
.oeh-rise-2 { animation: oeh-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both; }
.oeh-rise-3 { animation: oeh-rise 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.28s both; }
.oeh-rise-4 { animation: oeh-rise 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.38s both; }

.oeh-stamp-ring { animation: oeh-spin 24s linear infinite; }
.oeh-star-twinkle { animation: oeh-twinkle 4.5s ease-in-out infinite; }
.oeh-eq b { animation: oeh-eq 1.25s ease-in-out infinite; }
.oeh-eq b:nth-child(1) { height: 5px; animation-delay: -0.2s; }
.oeh-eq b:nth-child(2) { height: 11px; animation-delay: -0.5s; }
.oeh-eq b:nth-child(3) { height: 16px; animation-delay: -0.1s; }
.oeh-eq b:nth-child(4) { height: 10px; animation-delay: -0.65s; }
.oeh-eq b:nth-child(5) { height: 5px; animation-delay: -0.35s; }
.oeh-float-left { animation: oeh-floatA 6.2s ease-in-out infinite; }
.oeh-float-right { animation: oeh-floatB 6.8s ease-in-out 0.6s infinite; }
.oeh-pulse-line {
  stroke-dasharray: 28 600;
  animation: oeh-pulse 5.4s cubic-bezier(0.45, 0, 0.3, 1) 0.8s infinite both;
}
.oeh-pulse-line.r {
  animation-delay: 2.4s;
}

@media (prefers-reduced-motion: reduce) {
  .oeh-stamp-ring,
  .oeh-star-twinkle,
  .oeh-eq b,
  .oeh-float-left,
  .oeh-float-right,
  .oeh-pulse-line,
  .oeh-rise-1,
  .oeh-rise-2,
  .oeh-rise-3,
  .oeh-rise-4 {
    animation: none !important;
  }
}
`;

function escapeAttr(val: string): string {
  return val.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildPanelInner(p: OrbitPanel, W: string, H: number): string {
  if (p.kind === "card") {
    const bg = p.bgImage
      ? `background-image:linear-gradient(90deg,rgba(251,250,247,0.95) 40%,rgba(251,250,247,0.55)),url(${escapeAttr(p.bgImage)});background-size:cover;background-position:center;`
      : "";
    return `<div class="oeh-pn glass" style="width:${W}px;height:${H}px;${bg}"><div class="ct"><span class="oeh-badge-sq">${escapeAttr(p.code)}</span><b style="top:${H / 2 - 20}px">${escapeAttr(p.title)}</b><small style="top:${H / 2 + 4}px">${escapeAttr(p.sub)}</small></div></div>`;
  }
  if (p.kind === "tile") {
    return `<div class="oeh-pn tile" role="img" aria-label="${escapeAttr(p.label)}" style="width:${W}px;height:${H}px;background-image:url(${escapeAttr(p.image)});"></div>`;
  }
  return `<div class="oeh-pn glass" style="width:${W}px;height:${H}px"></div>`;
}

export function OrbitEngineeringHero({ ringSeconds = 48 }: { ringSeconds?: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [radius, setRadius] = useState(325);
  const [hovered, setHovered] = useState(false);
  const hoverRef = useRef(false);
  hoverRef.current = hovered;

  // Responsive radius for laptop vs tablet (mobile uses dedicated crisp scroll strip)
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w >= 1120) setRadius(285);
      else if (w >= 860) setRadius(245);
      else setRadius(205);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build 3D curved cylinder panels around the focal classroom image
  useEffect(() => {
    const spin = spinRef.current;
    const parent = spin?.parentNode as HTMLElement | null;
    if (!spin || !parent) return;

    const R = radius;
    const MAXSTEP = 4.2;
    const SPEED = 360 / ringSeconds;
    const scaleY = R < 250 ? 0.78 : 1;

    spin.innerHTML = "";
    parent.querySelector(".oeh-ring-path")?.remove();

    const path = document.createElement("div");
    path.className = "oeh-ring-path";
    path.style.cssText = `width:${2 * (R + 4)}px;height:${2 * (R + 4)}px;left:${-(R + 4)}px;top:${-(R + 4)}px;transform:translateY(${-44 * scaleY}px) rotateX(90deg)`;
    parent.insertBefore(path, spin);

    const panels = ORBIT_PANELS.map((p) => {
      const H = Math.round(p.h * scaleY);
      const y = Math.round(p.y * scaleY);
      const n = Math.ceil(p.arc / MAXSTEP);
      const d = p.arc / n;
      const rad = Math.PI / 180;
      const W = R * p.arc * rad;
      const slice = W / n;
      const chord = 2 * R * Math.sin((d * rad) / 2) + 1.8;
      const el = document.createElement("div");
      el.className = "oeh-pnl";
      let html = "";
      for (let i = 0; i < n; i++) {
        const a = p.phi - p.arc / 2 + d * (i + 0.5);
        html += `<div class="oeh-st" style="width:${chord.toFixed(2)}px;height:${H}px;left:${(-chord / 2).toFixed(2)}px;top:${y - H / 2}px;transform:rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)"><div style="position:absolute;top:0;left:${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px">${buildPanelInner(p, W.toFixed(1), H)}</div></div>`;
      }
      el.innerHTML = html;
      spin.appendChild(el);
      return { el, phi: p.phi, back: null as boolean | null };
    });

    const place = (a: number) => {
      spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      for (const p of panels) {
        const isBack = Math.cos(((p.phi + a) * Math.PI) / 180) < 0.04;
        if (isBack !== p.back) {
          p.back = isBack;
          p.el.classList.toggle("oeh-bk", isBack);
        }
      }
    };

    place(10);
    if (reduce) return () => path.remove();

    let raf = 0;
    let angle = 10;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!hoverRef.current && !document.hidden) {
        angle = (angle + dt * SPEED) % 360;
        place(angle);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      path.remove();
    };
  }, [radius, ringSeconds, reduce]);

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-[#FBFAF7] dark:bg-[#10100F] border-b border-[#E8E5DF] dark:border-[#242320]"
    >
      <style>{HERO_CSS}</style>

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-9 lg:pt-10 pb-10 sm:pb-12 lg:pb-10">
        {/* Rotating Circular Accreditation Stamp (Top Right on Tablet/Desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute right-6 lg:right-12 top-6 lg:top-10 w-[84px] h-[84px] lg:w-[92px] lg:h-[92px] pointer-events-none select-none"
        >
          <svg className="oeh-stamp-ring w-full h-full" viewBox="0 0 96 96">
            <defs>
              <path
                id="oeh-stamp-circ"
                d="M48 48m-37 0a37 37 0 1 1 74 0a37 37 0 1 1 -74 0"
              />
            </defs>
            <text
              className="fill-[#232321] dark:fill-[#E5E3DD]"
              style={{ fontSize: "8.2px", fontWeight: 600, letterSpacing: "0.19em" }}
            >
              <textPath href="#oeh-stamp-circ" startOffset="0" textLength="226">
                VTU · AICTE · NAAC · EST. 1997 ·
              </textPath>
            </text>
          </svg>
          <svg
            className="oeh-star-twinkle absolute left-1/2 top-1/2 -ml-[13px] -mt-[13px] w-[26px] h-[26px]"
            viewBox="-15 -15 30 30"
          >
            <path
              d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z"
              className="fill-[#141414] dark:fill-[#F5F3EE]"
            />
          </svg>
        </div>

        {/* Center Editorial Headline & CTAs */}
        <div className="relative z-20 max-w-4xl mx-auto text-center">
          <p className="oeh-rise-1 inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B] uppercase tracking-[0.18em]">
            {SITE_INFO.heroEyebrow}
          </p>

          <h1 className="oeh-rise-2 mt-2.5 sm:mt-3 font-display text-[#121212] dark:text-[#F5F3EE] tracking-[-0.045em] leading-[0.94]">
            <span className="block font-medium text-[clamp(2.35rem,5.6vw,4.75rem)]">
              Engineering for
            </span>
            <em className="block italic font-normal text-[clamp(2.25rem,5.4vw,4.55rem)] mt-0.5">
              the next generation.
            </em>
          </h1>

          <p className="oeh-rise-3 mt-3 sm:mt-3.5 mx-auto max-w-[54ch] text-sm sm:text-[15px] leading-relaxed text-[#6F6E6A] dark:text-[#A3A19B]">
            B.E. programmes across five branches on the Anantha Gnana Gangothri campus: Computer Science, AI/ML, Cyber Security, Information Science and Electronics &amp; Communication.
          </p>

          <div className="oeh-rise-4 mt-4 sm:mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a
              href="#programmes"
              className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] text-sm sm:text-[15px] font-medium tracking-[-0.015em] shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] hover:opacity-90 active:scale-[0.98] transition group"
            >
              <span>Explore programmes</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[8px] bg-[#FDFCFA] dark:bg-[#181816] border border-[#E6E3DD] dark:border-[#2C2B27] text-[#121212] dark:text-[#F5F3EE] text-sm sm:text-[15px] font-medium tracking-[-0.015em] shadow-[0_6px_18px_-12px_rgba(0,0,0,0.16)] hover:bg-white dark:hover:bg-[#22211E] active:scale-[0.98] transition"
            >
              <span className="h-5 w-5 rounded-[5px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] grid place-items-center">
                <Compass className="h-3 w-3" strokeWidth={2} />
              </span>
              <span>Admission enquiry</span>
            </a>
          </div>
        </div>

        {/* Desktop & Tablet: 3D Curved Glass Orbit Stage with Flanking Floating Cards & Pulse Connectors */}
        <div
          ref={stageRef}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="relative mt-2 sm:mt-4 lg:mt-0 hidden sm:flex items-center justify-center h-[300px] md:h-[330px] lg:h-[345px] w-full"
        >
          {/* Animated SVG Pulse Connectors (Desktop lg+) */}
          <svg
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none overflow-visible"
            viewBox="0 0 1360 470"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              className="stroke-[#CFCDC8] dark:stroke-[#383631]"
              fill="none"
              strokeWidth="1.1"
              d="M210 150 C 210 240, 270 280, 410 290"
            />
            <path
              className="stroke-[#CFCDC8] dark:stroke-[#383631]"
              fill="none"
              strokeWidth="1.1"
              d="M1150 220 C 1150 290, 1080 325, 950 330"
            />
            <path
              className="oeh-pulse-line stroke-[#5C5B57] dark:stroke-[#E5E3DD]"
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              d="M210 150 C 210 240, 270 280, 410 290"
            />
            <path
              className="oeh-pulse-line r stroke-[#5C5B57] dark:stroke-[#E5E3DD]"
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              d="M1150 220 C 1150 290, 1080 325, 950 330"
            />
          </svg>

          {/* Left Floating Tilted Card (Desktop lg+) */}
          <Link
            href="/#programmes"
            className="oeh-float-left hidden lg:flex flex-col justify-between absolute left-4 xl:left-10 top-2 z-20 w-[200px] h-[184px] p-5 rounded-[18px] bg-[#FDFDFC] dark:bg-[#191917] border border-[#E6E3DD] dark:border-[#2C2B27] shadow-[0_22px_40px_-22px_rgba(30,25,20,0.28)] hover:border-[#141414]/35 dark:hover:border-[#F5F3EE]/35 transition-colors"
          >
            <span className="oeh-eq w-9 h-9 rounded-[8px] bg-[#F1EFEA] dark:bg-[#262522] flex items-center justify-center gap-[2.5px]">
              <b className="w-[2px] rounded-sm bg-[#141414] dark:bg-[#F5F3EE]" />
              <b className="w-[2px] rounded-sm bg-[#141414] dark:bg-[#F5F3EE]" />
              <b className="w-[2px] rounded-sm bg-[#141414] dark:bg-[#F5F3EE]" />
              <b className="w-[2px] rounded-sm bg-[#141414] dark:bg-[#F5F3EE]" />
              <b className="w-[2px] rounded-sm bg-[#141414] dark:bg-[#F5F3EE]" />
            </span>
            <div className="space-y-1.5">
              <p className="font-display text-[22px] leading-[1.08] font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                5 B.E. <em className="italic font-normal">branches.</em>
              </p>
              <p className="text-[12.5px] leading-snug text-[#6F6E6A] dark:text-[#A3A19B]">
                CSE, AI/ML, Cyber, ISE &amp; ECE under VTU.
              </p>
            </div>
          </Link>

          {/* Right Floating Tilted Card (Desktop lg+) */}
          <Link
            href="/departments"
            className="oeh-float-right hidden lg:flex flex-col justify-between absolute right-4 xl:right-10 top-8 z-20 w-[200px] h-[184px] p-5 rounded-[18px] bg-[#FDFDFC] dark:bg-[#191917] border border-[#E6E3DD] dark:border-[#2C2B27] shadow-[0_22px_40px_-22px_rgba(30,25,20,0.28)] hover:border-[#141414]/35 dark:hover:border-[#F5F3EE]/35 transition-colors"
          >
            <div className="flex items-center">
              {CAMPUS_STACK.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className={`w-8 h-8 rounded-[8px] object-cover border-2 border-[#FDFDFC] dark:border-[#191917] ${
                    i > 0 ? "-ml-2" : ""
                  }`}
                />
              ))}
              <span className="-ml-2 w-8 h-8 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] border-2 border-[#FDFDFC] dark:border-[#191917] grid place-items-center text-xs font-medium">
                +
              </span>
            </div>
            <div className="space-y-1.5">
              <p className="font-display text-[22px] leading-[1.08] font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE]">
                11 <em className="italic font-normal">departments.</em>
              </p>
              <p className="text-[12.5px] leading-snug text-[#6F6E6A] dark:text-[#A3A19B]">
                UG, PG, Sciences &amp; Centres of Excellence.
              </p>
            </div>
          </Link>

          {/* 3D Orbit Scene: Central real campus frame + rotating curved cylinder panels */}
          <div className="oeh-scene relative w-full h-full flex items-center justify-center pointer-events-none">
            <div className="oeh-world relative w-full h-full flex items-center justify-center">
              {/* Central Real Campus Photograph */}
              <div className="relative z-10 w-[230px] md:w-[280px] lg:w-[325px] aspect-[4/3] rounded-[16px] overflow-hidden border border-[#DFDCD5] dark:border-[#32312D] shadow-[0_28px_56px_-26px_rgba(0,0,0,0.42)] bg-[#E8E5DF] dark:bg-[#191917]">
                <img
                  src={SITE_INFO.heroImage.src}
                  alt={SITE_INFO.heroImage.alt}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-[#141414]/65 backdrop-blur-[2px] flex items-end justify-between px-4 py-3 text-[#FBFAF7]">
                  <div>
                    <p className="text-[11px] font-mono text-[#D6D3CB]">
                      Somanahalli Campus
                    </p>
                    <p className="text-xs sm:text-sm font-medium">
                      Classroom lecture, APSCE
                    </p>
                  </div>
                  <span className="font-display italic text-lg leading-none">
                    1997
                  </span>
                </div>
              </div>

              {/* Rotating 3D Cylinder Ring */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 z-20"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="oeh-orb relative left-0 top-0">
                  <div className="oeh-spin relative left-0 top-0" ref={spinRef} />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-Left Editorial Anchor (Desktop lg+) */}
          <div className="hidden lg:flex flex-col gap-3 absolute left-4 xl:left-10 bottom-2 z-20">
            <span className="h-[2px] w-7 bg-[#D4D1C9] dark:bg-[#3A3832]" />
            <p className="text-[13.5px] leading-snug text-[#6F6E6A] dark:text-[#A3A19B]">
              Established 1997.
              <br />
              Anantha Gnana Gangothri.
            </p>
            <Link
              href="/departments/cse"
              className="inline-flex items-center group"
              aria-label="View CSE faculty"
            >
              {FACULTY_AVATARS.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className={`w-8 h-8 rounded-[8px] object-cover object-top border-2 border-[#FBFAF7] dark:border-[#10100F] bg-[#E5E3DD] grayscale-[25%] group-hover:grayscale-0 transition ${
                    i > 0 ? "-ml-2" : ""
                  }`}
                />
              ))}
              <span className="-ml-2 w-8 h-8 rounded-[8px] bg-white dark:bg-[#1E1E1B] border border-[#E6E3DD] dark:border-[#2C2B27] grid place-items-center text-xs font-medium text-[#121212] dark:text-[#F5F3EE]">
                +
              </span>
            </Link>
          </div>

          {/* Bottom-Right Editorial Anchor (Desktop lg+) */}
          <Link
            href="/naac"
            className="hidden lg:flex flex-col items-end text-right gap-2.5 absolute right-4 xl:right-10 bottom-2 z-20 group"
          >
            <svg className="oeh-star-twinkle w-5 h-5" viewBox="-11 -12 22 24">
              <path
                d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z"
                className="fill-[#141414] dark:fill-[#F5F3EE]"
              />
            </svg>
            <span className="h-[2px] w-7 bg-[#D4D1C9] dark:bg-[#3A3832]" />
            <p className="text-[13.5px] leading-snug text-[#6F6E6A] dark:text-[#A3A19B] group-hover:text-[#121212] dark:group-hover:text-[#F5F3EE] transition-colors">
              NAAC Grade B.
              <br />
              CGPA 2.42, Cycle 1.
            </p>
          </Link>
        </div>

        {/* Mobile Hero Showcase (< sm): clean focal campus card + snap orbit preview strip */}
        <div className="sm:hidden mt-8 space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] border border-[#E6E3DD] dark:border-[#2C2B27] bg-[#E8E5DF] dark:bg-[#191917]">
            <img
              src={SITE_INFO.heroImage.src}
              alt={SITE_INFO.heroImage.alt}
              loading="eager"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-[#141414]/70 px-4 py-2.5 text-[#FBFAF7] flex items-center justify-between">
              <span className="text-xs font-medium">Somanahalli Campus</span>
              <span className="font-display italic text-base">Est. 1997</span>
            </div>
          </div>

          <div className="-mx-4 px-4 overflow-x-auto flex gap-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CAMPUS_GALLERY.slice(1, 5).map((photo) => (
              <figure
                key={photo.src}
                className="w-[62vw] shrink-0 snap-center rounded-[10px] overflow-hidden border border-[#E6E3DD] dark:border-[#2C2B27] bg-white dark:bg-[#181816]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full aspect-[16/10] object-cover"
                />
                <figcaption className="px-3 py-2 text-[11.5px] font-medium text-[#121212] dark:text-[#F5F3EE] truncate">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Mobile & Tablet Reflowed Info Cards (matches Desktop Floating Cards) */}
        <div className="lg:hidden mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Link
            href="/#programmes"
            className="flex items-center justify-between gap-4 p-4 sm:p-5 rounded-[12px] bg-[#FDFDFC] dark:bg-[#181816] border border-[#E6E3DD] dark:border-[#2A2926]"
          >
            <div className="space-y-1">
              <p className="font-display text-xl font-medium tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE]">
                5 B.E. <em className="italic font-normal">branches.</em>
              </p>
              <p className="text-xs text-[#6F6E6A] dark:text-[#A3A19B]">
                CSE, AI/ML, Cyber, ISE &amp; ECE under VTU.
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6F6E6A]" strokeWidth={1.5} />
          </Link>

          <Link
            href="/departments"
            className="flex items-center justify-between gap-4 p-4 sm:p-5 rounded-[12px] bg-[#FDFDFC] dark:bg-[#181816] border border-[#E6E3DD] dark:border-[#2A2926]"
          >
            <div className="space-y-1">
              <p className="font-display text-xl font-medium tracking-[-0.025em] text-[#121212] dark:text-[#F5F3EE]">
                11 <em className="italic font-normal">departments.</em>
              </p>
              <p className="text-xs text-[#6F6E6A] dark:text-[#A3A19B]">
                UG, PG, Sciences &amp; NAAC Grade B (2.42).
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6F6E6A]" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CAMPUS_GALLERY, SITE_INFO } from "@/data/aps-engineering";
import collegeLogo from "./college_logo.png";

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
    }
  | {
      kind: "tile";
      phi: number;
      arc: number;
      y: number;
      h: number;
      image: string;
      label: string;
    };

// Evenly spaced 360-degree department & campus photo panels orbiting the emblem.
const ORBIT_PANELS: OrbitPanel[] = [
  { kind: "card", phi: 0, arc: 36, y: -42, h: 78, code: "CS", title: "CSE", sub: "Intake 120" },
  { kind: "tile", phi: 34, arc: 24, y: 74, h: 76, image: "https://apset.co.in/assets/eng/cse-lab-2.jpg", label: "Hands-on lab session" },
  { kind: "card", phi: 64, arc: 35, y: -32, h: 76, code: "AI", title: "AI/ML", sub: "AI and ML" },
  { kind: "tile", phi: 96, arc: 24, y: 72, h: 74, image: "https://apset.co.in/assets/eng/lab-programming.jpg", label: "Programming lab" },
  { kind: "card", phi: 126, arc: 36, y: -38, h: 76, code: "CY", title: "Cyber", sub: "Security" },
  { kind: "card", phi: 162, arc: 38, y: 66, h: 78, code: "IS", title: "ISE", sub: "Info Science" },
  { kind: "tile", phi: 196, arc: 24, y: -38, h: 76, image: "https://apset.co.in/assets/eng/faculty.jpg", label: "Faculty" },
  { kind: "card", phi: 226, arc: 36, y: 66, h: 76, code: "EC", title: "ECE", sub: "Since 1997" },
  { kind: "tile", phi: 258, arc: 24, y: -34, h: 74, image: "https://apset.co.in/assets/eng/lab-computer.jpg", label: "Computer laboratory" },
  { kind: "card", phi: 290, arc: 35, y: 68, h: 76, code: "PG", title: "MBA", sub: "Postgrad" },
  { kind: "card", phi: 325, arc: 36, y: -34, h: 76, code: "CA", title: "MCA", sub: "Applications" },
];

const HERO_CSS = `
.goeh-scene {
  perspective: 1700px;
  perspective-origin: 50% 54%;
}
.goeh-world {
  transform-style: preserve-3d;
}
.goeh-orb {
  transform-style: preserve-3d;
  transform: rotateX(13deg) rotateZ(-2deg);
}
.goeh-spin,
.goeh-pnl {
  transform-style: preserve-3d;
}
.goeh-ring-path {
  position: absolute;
  border-radius: 9999px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
  clip-path: inset(0 0 46% 0);
  pointer-events: none;
}
.goeh-st {
  position: absolute;
  overflow: hidden;
  transition: opacity 0.35s ease;
  backface-visibility: visible;
}
.goeh-pn {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 0;
  overflow: hidden;
}
.goeh-pn.card {
  background: var(--eng-paper);
  color: var(--eng-ink);
}
.goeh-pn.tile {
  background-color: var(--eng-ink);
  background-size: cover;
  background-position: center;
}
.goeh-pn .ct {
  position: absolute;
  inset: 0;
  transition: opacity 0.3s ease;
}
.goeh-bk .goeh-pn .ct {
  opacity: 0;
}
.goeh-bk .goeh-pn,
.goeh-bk .goeh-pn.tile {
  background: rgba(255, 255, 255, 0.16) !important;
}
.goeh-badge {
  position: absolute;
  left: 12px;
  top: 50%;
  width: 26px;
  height: 26px;
  margin-top: -13px;
  display: grid;
  place-items: center;
  background: var(--eng-ink);
  color: var(--eng-paper);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.goeh-pn b {
  position: absolute;
  left: 46px;
  right: 10px;
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--eng-ink);
  line-height: 19px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.goeh-pn small {
  position: absolute;
  left: 46px;
  right: 10px;
  font-size: 10px;
  color: var(--eng-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;

function escapeAttr(val: string): string {
  return val.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildPanelInner(p: OrbitPanel, W: string, H: number): string {
  if (p.kind === "card") {
    return `<div class="goeh-pn card" style="width:${W}px;height:${H}px;"><div class="ct"><span class="goeh-badge">${escapeAttr(p.code)}</span><b style="top:${H / 2 - 19}px">${escapeAttr(p.title)}</b><small style="top:${H / 2 + 4}px">${escapeAttr(p.sub)}</small></div></div>`;
  }
  return `<div class="goeh-pn tile" role="img" aria-label="${escapeAttr(p.label)}" style="width:${W}px;height:${H}px;background-image:url(${escapeAttr(p.image)});"></div>`;
}

export function OrbitEngineeringHero({ ringSeconds = 46 }: { ringSeconds?: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [radius, setRadius] = useState(255);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w >= 640) setRadius(260);
      else if (w >= 460) setRadius(215);
      else setRadius(175);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const spin = spinRef.current;
    const parent = spin?.parentNode as HTMLElement | null;
    if (!spin || !parent) return;

    const R = radius;
    const MAXSTEP = 4.2;
    const SPEED = 360 / ringSeconds;
    const scaleY = R < 220 ? 0.78 : 1;

    spin.innerHTML = "";
    parent.querySelector(".goeh-ring-path")?.remove();

    const path = document.createElement("div");
    path.className = "goeh-ring-path";
    path.style.cssText = `width:${2 * (R + 4)}px;height:${2 * (R + 4)}px;left:${-(R + 4)}px;top:${-(R + 4)}px;transform:translateY(${-42 * scaleY}px) rotateX(90deg)`;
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
      el.className = "goeh-pnl";
      let html = "";
      for (let i = 0; i < n; i++) {
        const a = p.phi - p.arc / 2 + d * (i + 0.5);
        html += `<div class="goeh-st" style="width:${chord.toFixed(2)}px;height:${H}px;left:${(-chord / 2).toFixed(2)}px;top:${y - H / 2}px;transform:rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)"><div style="position:absolute;top:0;left:${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px">${buildPanelInner(p, W.toFixed(1), H)}</div></div>`;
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
          p.el.classList.toggle("goeh-bk", isBack);
        }
      }
    };

    place(8);
    if (reduce) return () => path.remove();

    let raf = 0;
    let angle = 8;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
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
    <section id="top" className="w-full eng-paper">
      <style>{HERO_CSS}</style>

      {/* Split Swiss Grid Poster Hero: white paper left (7 cols) + flat ultramarine field right (5 cols) */}
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-72px)] lg:min-h-[680px]">
        {/* Left: Flush-left poster display head, one crisp sentence, primary & secondary actions */}
        <div className="lg:col-span-6 xl:col-span-6 px-4 sm:px-6 lg:px-10 xl:px-14 py-12 sm:py-16 lg:py-20 flex flex-col justify-between gap-10">
          <div className="space-y-6">
            <h1 className="eng-display font-bold tracking-[-0.045em] leading-[0.93] eng-ink text-[clamp(2.85rem,6.2vw,5.4rem)]">
              APS College of Engineering
            </h1>

            <p className="text-base sm:text-lg leading-relaxed eng-ink-2 max-w-[44ch]">
              Five B.E. branches under VTU on the Somanahalli campus, Bengaluru.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <a href="#programmes" className="eng-btn-primary text-[15px]">
                Explore programmes
              </a>
              <a href="#contact" className="eng-btn-secondary text-[15px]">
                Admission enquiry
              </a>
            </div>
          </div>

          {/* Grounded bottom fact line (flush-left, zero boxes) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t eng-rule max-w-lg">
            <div>
              <p className="eng-display text-3xl sm:text-4xl font-bold tabular-nums leading-none eng-ink">
                1997
              </p>
              <p className="mt-1.5 text-xs eng-muted">Established</p>
            </div>
            <div>
              <p className="eng-display text-3xl sm:text-4xl font-bold tabular-nums leading-none eng-ink">
                5
              </p>
              <p className="mt-1.5 text-xs eng-muted">B.E. branches</p>
            </div>
            <div>
              <p className="eng-display text-3xl sm:text-4xl font-bold tabular-nums leading-none eng-ink">
                2.42
              </p>
              <p className="mt-1.5 text-xs eng-muted">NAAC CGPA, Grade B</p>
            </div>
          </div>
        </div>

        {/* Right: Flat Ultramarine Field housing the white college emblem + continuous 3D orbit */}
        <div
          ref={stageRef}
          className="lg:col-span-6 xl:col-span-6 eng-field relative overflow-hidden flex flex-col justify-between min-h-[380px] sm:min-h-[460px] lg:min-h-full p-6 sm:p-8 lg:p-10"
        >
          <div className="relative z-20 flex items-center justify-between text-xs eng-field-muted">
            <span>Anantha Gnana Gangothri</span>
            <span>Bengaluru 560082</span>
          </div>

          {/* Desktop & Tablet: 3D curved department panels orbiting the white emblem */}
          <div className="goeh-scene relative flex-1 hidden sm:flex items-center justify-center pointer-events-none my-4">
            <div className="goeh-world relative w-full h-[300px] lg:h-[360px] flex items-center justify-center">
              <div className="relative z-10 flex items-center justify-center">
                <img
                  src={collegeLogo.src}
                  alt="APS College of Engineering emblem"
                  loading="eager"
                  fetchPriority="high"
                  draggable={false}
                  className="h-[220px] md:h-[260px] lg:h-[295px] w-auto object-contain select-none eng-logo-white"
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 z-20"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="goeh-orb relative left-0 top-0">
                  <div className="goeh-spin relative left-0 top-0" ref={spinRef} />
                </div>
              </div>
            </div>
          </div>

          {/* Mobile: Crisp emblem + horizontal campus peek strip */}
          <div className="sm:hidden flex flex-col items-center gap-6 my-6">
            <img
              src={collegeLogo.src}
              alt="APS College of Engineering emblem"
              loading="eager"
              fetchPriority="high"
              draggable={false}
              className="h-[190px] w-auto object-contain select-none eng-logo-white"
            />
            <div className="-mx-6 px-6 w-[calc(100%+3rem)] overflow-x-auto flex gap-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {CAMPUS_GALLERY.slice(0, 4).map((photo) => (
                <figure key={photo.src} className="w-[58vw] shrink-0 snap-center overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full aspect-[16/10] object-cover"
                  />
                </figure>
              ))}
            </div>
          </div>

          <div className="relative z-20 flex items-end justify-between gap-4">
            <p className="text-xs sm:text-sm eng-field-muted max-w-[34ch]">
              {SITE_INFO.announcement}
            </p>
            <span className="eng-display text-3xl sm:text-4xl font-bold leading-none tabular-nums shrink-0">
              11
              <span className="block text-[11px] font-normal eng-field-muted mt-1">
                departments
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

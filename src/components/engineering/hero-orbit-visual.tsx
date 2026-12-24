"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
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

const ORBIT_PANELS: OrbitPanel[] = [
  { kind: "card", phi: 0, arc: 28, y: -26, h: 76, code: "CS", title: "CSE", sub: "Intake 120" },
  { kind: "tile", phi: 33, arc: 22, y: 66, h: 74, image: "https://apset.co.in/assets/eng/cse-lab-2.jpg", label: "Hands-on lab session" },
  { kind: "card", phi: 67, arc: 28, y: -26, h: 76, code: "AI", title: "AI/ML", sub: "AI & ML" },
  { kind: "tile", phi: 100, arc: 22, y: 66, h: 74, image: "https://apset.co.in/assets/eng/lab-programming.jpg", label: "Programming lab" },
  { kind: "card", phi: 134, arc: 28, y: -26, h: 76, code: "CY", title: "Cyber", sub: "Security" },
  { kind: "card", phi: 168, arc: 28, y: 66, h: 76, code: "IS", title: "ISE", sub: "Info Science" },
  { kind: "tile", phi: 201, arc: 22, y: -26, h: 74, image: "https://apset.co.in/assets/eng/faculty.jpg", label: "Faculty" },
  { kind: "card", phi: 234, arc: 28, y: 66, h: 76, code: "EC", title: "ECE", sub: "Since 1997" },
  { kind: "tile", phi: 266, arc: 22, y: -26, h: 74, image: "https://apset.co.in/assets/eng/lab-computer.jpg", label: "Computer laboratory" },
  { kind: "card", phi: 296, arc: 26, y: 66, h: 76, code: "PG", title: "MBA", sub: "Postgrad" },
  { kind: "card", phi: 327, arc: 26, y: -26, h: 76, code: "CA", title: "MCA", sub: "Applications" },
];

const ORBIT_CSS = `
.hov-scene {
  perspective: 1600px;
  perspective-origin: 50% 54%;
}
.hov-world {
  transform-style: preserve-3d;
}
.hov-orb {
  transform-style: preserve-3d;
  transform: rotateX(13deg) rotateZ(-2deg);
}
.hov-spin,
.hov-pnl {
  transform-style: preserve-3d;
  will-change: transform;
}
.hov-ring-path {
  position: absolute;
  border-radius: 9999px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
  clip-path: inset(0 0 46% 0);
  pointer-events: none;
}
.hov-st {
  position: absolute;
  overflow: hidden;
  transition: opacity 0.35s ease;
  backface-visibility: visible;
}
.hov-pn {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 12px;
  overflow: hidden;
}
.hov-pn.card {
  background: #fafafa;
  color: #000;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}
.hov-pn.tile {
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  border: 1px solid rgba(0, 0, 0, 0.08);
}
.hov-pn .ct {
  position: absolute;
  inset: 0;
  transition: opacity 0.32s ease;
}
.hov-bk .hov-pn .ct {
  opacity: 0;
}
.hov-bk .hov-pn,
.hov-bk .hov-pn.tile {
  background: #f0f0f0 !important;
  opacity: 0.32;
}
.hov-badge {
  position: absolute;
  left: 10px;
  top: 50%;
  width: 24px;
  height: 24px;
  margin-top: -12px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: #000;
  color: #fff;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.hov-pn b {
  position: absolute;
  left: 40px;
  right: 8px;
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #000;
  line-height: 17px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hov-pn small {
  position: absolute;
  left: 40px;
  right: 8px;
  font-size: 9.5px;
  color: #717171;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (min-width: 640px) {
  .hov-badge {
    left: 12px;
    width: 28px;
    height: 28px;
    margin-top: -14px;
    border-radius: 8px;
    font-size: 9.5px;
  }
  .hov-pn b {
    left: 48px;
    right: 10px;
    font-size: 15px;
    line-height: 19px;
  }
  .hov-pn small {
    left: 48px;
    right: 10px;
    font-size: 10.5px;
  }
}
`;

function buildPanelInner(p: OrbitPanel, W: string, H: number): HTMLElement {
  const pn = document.createElement("div");
  pn.style.width = `${W}px`;
  pn.style.height = `${H}px`;

  if (p.kind === "card") {
    pn.className = "hov-pn card";
    const ct = document.createElement("div");
    ct.className = "ct";

    const badge = document.createElement("span");
    badge.className = "hov-badge";
    badge.textContent = p.code;

    const titleOffset = H < 62 ? 15 : 19;
    const subOffset = H < 62 ? 3 : 4;

    const title = document.createElement("b");
    title.style.top = `${H / 2 - titleOffset}px`;
    title.textContent = p.title;

    const sub = document.createElement("small");
    sub.style.top = `${H / 2 + subOffset}px`;
    sub.textContent = p.sub;

    ct.append(badge, title, sub);
    pn.appendChild(ct);
    return pn;
  }

  pn.className = "hov-pn tile";
  pn.setAttribute("role", "img");
  pn.setAttribute("aria-label", p.label);
  pn.style.backgroundImage = `url("${p.image.replace(/"/g, '\\"')}")`;
  return pn;
}

export function HeroOrbitVisual({ ringSeconds = 48 }: { ringSeconds?: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [radius, setRadius] = useState(290);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w >= 900) setRadius(320);
      else if (w >= 640) setRadius(250);
      else if (w >= 420) setRadius(178);
      else setRadius(152);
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
    const isSmall = R < 200;
    const MAXSTEP = isSmall ? 5.2 : 4.2;
    const SPEED = 360 / ringSeconds;
    const scaleY = isSmall ? 0.68 : R < 260 ? 0.86 : 1;
    const arcBoost = isSmall ? 1.18 : 1;

    spin.replaceChildren();
    parent.querySelector(".hov-ring-path")?.remove();

    const path = document.createElement("div");
    path.className = "hov-ring-path";
    path.style.cssText = `width:${2 * (R + 4)}px;height:${2 * (R + 4)}px;left:${-(R + 4)}px;top:${-(R + 4)}px;transform:translateY(${-38 * scaleY}px) rotateX(90deg)`;
    parent.insertBefore(path, spin);

    const panels = ORBIT_PANELS.map((p) => {
      const effArc = p.arc * arcBoost;
      const H = Math.round(p.h * scaleY);
      const y = Math.round(p.y * scaleY);
      const n = Math.ceil(effArc / MAXSTEP);
      const d = effArc / n;
      const rad = Math.PI / 180;
      const W = R * effArc * rad;
      const slice = W / n;
      const chord = 2 * R * Math.sin((d * rad) / 2) + 1.8;
      const el = document.createElement("div");
      el.className = "hov-pnl";
      for (let i = 0; i < n; i++) {
        const a = p.phi - effArc / 2 + d * (i + 0.5);
        const st = document.createElement("div");
        st.className = "hov-st";
        st.style.width = `${chord.toFixed(2)}px`;
        st.style.height = `${H}px`;
        st.style.left = `${(-chord / 2).toFixed(2)}px`;
        st.style.top = `${y - H / 2}px`;
        st.style.transform = `rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)`;

        const offsetWrap = document.createElement("div");
        offsetWrap.style.position = "absolute";
        offsetWrap.style.top = "0";
        offsetWrap.style.left = `${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px`;
        offsetWrap.appendChild(buildPanelInner(p, W.toFixed(1), H));

        st.appendChild(offsetWrap);
        el.appendChild(st);
      }
      spin.appendChild(el);
      return { el, phi: p.phi, back: null as boolean | null };
    });

    const place = (a: number) => {
      spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      for (const p of panels) {
        const isBack = Math.cos(((p.phi + a) * Math.PI) / 180) < 0.04;
        if (isBack !== p.back) {
          p.back = isBack;
          p.el.classList.toggle("hov-bk", isBack);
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
    <div ref={wrapRef} className="w-full max-w-[1000px] mx-auto relative z-10 mt-6 sm:mt-8 overflow-visible">
      <style>{ORBIT_CSS}</style>

      {/* Live 3D curved department & campus photo orbit on MOBILE, TABLET, AND DESKTOP */}
      <div className="hov-scene relative flex items-center justify-center pointer-events-none">
        <div className="hov-world relative w-full h-[250px] sm:h-[320px] md:h-[360px] flex items-center justify-center">
          <div className="relative z-10 flex items-center justify-center">
            <img
              src={collegeLogo.src}
              alt="APS College of Engineering emblem"
              loading="eager"
              fetchPriority="high"
              draggable={false}
              className="h-[145px] sm:h-[205px] md:h-[250px] w-auto object-contain select-none brightness-0"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 z-20"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="hov-orb relative left-0 top-0">
              <div className="hov-spin relative left-0 top-0" ref={spinRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";

const media = [
  {
    name: "Classroom lecture",
    poster: "https://apset.co.in/assets/eng/classroom.jpg",
    href: "/departments",
  },
  {
    name: "Hands-on lab session",
    poster: "https://apset.co.in/assets/eng/cse-lab-2.jpg",
    href: "/departments/cse",
  },
  {
    name: "Cloud computing session",
    poster: "https://apset.co.in/assets/eng/lab-cloud.jpg",
    href: "/departments/aiml",
  },
  {
    name: "Programming lab",
    poster: "https://apset.co.in/assets/eng/lab-programming.jpg",
    href: "/departments/cyber",
  },
  {
    name: "Computer laboratory",
    poster: "https://apset.co.in/assets/eng/lab-computer.jpg",
    href: "/departments/ise",
  },
  {
    name: "Computer Science laboratory",
    poster: "https://apset.co.in/assets/eng/cse-lab-1.jpg",
    href: "/departments/ece",
  },
];

const angles = [-4, 3, -3, 4, 3, -4];
const reduced = () =>
  typeof window !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const springCurve = (bounce = 0.2) =>
  "linear(" +
  Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const v = 1 - Math.exp(-8 * t) * Math.cos((bounce ? 10 : 0) * t);
    return `${i === 60 ? 1 : v} ${t * 100}%`;
  }).join(",") +
  ")";

export default function App() {
  const section = useRef(null);
  const stage = useRef(null);
  const cursor = useRef(null);
  const dot = useRef(null);
  const target = useRef({ x: -200, y: -200 });
  const position = useRef({ x: -200, y: -200, vx: 0, vy: 0 });
  const shown = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const show = (on) => {
    shown.current = on;
    if (!dot.current) return;
    dot.current.style.opacity = on ? "1" : "0";
    dot.current.style.transform = on ? "scale(1)" : "scale(.6)";
  };

  const follow = (e) => {
    if (!shown.current)
      Object.assign(position.current, { x: e.clientX, y: e.clientY, vx: 0, vy: 0 });
    target.current = { x: e.clientX, y: e.clientY };
    show(true);
  };

  // Smooth desktop cursor follower
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let id;
    let last = performance.now();
    function step(now) {
      const dt = Math.min(0.025, (now - last) / 1000);
      last = now;
      const p = position.current;
      const t = target.current;
      p.vx += (900 * (t.x - p.x) - 60 * p.vx) * dt;
      p.vy += (900 * (t.y - p.y) - 60 * p.vy) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (cursor.current) {
        cursor.current.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
      }
      id = requestAnimationFrame(step);
    }
    id = requestAnimationFrame(step);
    const scroll = () => show(false);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  // Cross-browser smooth reveal animation on MOBILE, TABLET, AND DESKTOP
  useEffect(() => {
    if (reduced()) {
      setRevealed(true);
      return;
    }
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <main>
      <section
        className={`scatter-section ${revealed ? "is-revealed" : ""}`}
        ref={section}
        aria-label="Inside the campus"
      >
        <div className="scatter-stage" ref={stage}>
          <div className="scatter-copy">
            <h2>Inside the campus</h2>
            <p>
              Classrooms, computing labs, and cloud sessions
              <br />
              at Anantha Gnana Gangothri, Somanahalli.
            </p>
            <a className="btn" href="/departments">
              Explore departments
            </a>
          </div>
          <div className="scatter-cards">
            {media.map((m, i) => (
              <div
                className="scatter-card"
                key={m.name}
                style={{
                  "--angle": angles[i] + "deg",
                  "--stagger": `${i * 75}ms`,
                }}
              >
                <a
                  className="scatter-card-trigger"
                  aria-label={"View " + m.name}
                  href={m.href}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || reduced()) return;
                    const c = e.currentTarget.parentElement;
                    c.style.transition = `rotate 520ms ${springCurve(0.32)}, scale 520ms ${springCurve(0.32)}`;
                    c.style.rotate =
                      (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2.2) +
                      "deg";
                    c.style.scale = 1.04 + Math.random() * 0.025;
                    follow(e);
                  }}
                  onPointerMove={(e) => e.pointerType === "mouse" && follow(e)}
                  onPointerLeave={(e) => {
                    const c = e.currentTarget.parentElement;
                    c.style.transition = `rotate 400ms ${springCurve(0)}, scale 400ms ${springCurve(0)}`;
                    c.style.rotate = "0deg";
                    c.style.scale = 1;
                    show(false);
                  }}
                >
                  <img
                    className="scatter-card-image"
                    src={m.poster}
                    alt={m.name}
                    loading="lazy"
                  />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="am-play-cursor" ref={cursor}>
        <span ref={dot}>View</span>
      </div>
    </main>
  );
}

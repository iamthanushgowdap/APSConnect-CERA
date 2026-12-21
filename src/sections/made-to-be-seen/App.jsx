"use client";

import React, { useEffect, useRef } from "react";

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
const pile = [
  [-38, -28],
  [34, -34],
  [-46, 25],
  [42, 23],
  [-12, 6],
  [18, 10],
];
const turns = [-12, 8, -7, 13, 5, -10];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const springCurve = (bounce = 0.2) =>
  "linear(" +
  Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const v = 1 - Math.exp(-8 * t) * Math.cos((bounce ? 10 : 0) * t);
    return `${i === 60 ? 1 : v} ${t * 100}%`;
  }).join(",") +
  ")";

export default function App() {
  const section = useRef();
  const stage = useRef();
  const cursor = useRef();
  const dot = useRef();
  const target = useRef({ x: -200, y: -200 });
  const position = useRef({ x: -200, y: -200, vx: 0, vy: 0 });
  const shown = useRef(false);

  const show = (on) => {
    shown.current = on;
    if (!dot.current) return;
    dot.current.style.opacity = on ? 1 : 0;
    dot.current.style.transform = on ? "scale(1)" : "scale(.6)";
  };

  const follow = (e) => {
    if (!shown.current)
      Object.assign(position.current, { x: e.clientX, y: e.clientY, vx: 0, vy: 0 });
    target.current = { x: e.clientX, y: e.clientY };
    show(true);
  };

  useEffect(() => {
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

  useEffect(() => {
    let animations = [];
    const bind = () => {
      animations.forEach((a) => a.cancel());
      animations = [];
      if (window.innerWidth < 992 || reduced() || typeof ViewTimeline !== "function")
        return;
      const s = stage.current;
      if (!s) return;
      [...s.querySelectorAll(".scatter-card")].forEach((card, i) => {
        const dx = Math.round(
          s.clientWidth / 2 + pile[i][0] - card.offsetLeft - card.offsetWidth / 2
        );
        const dy = Math.round(
          s.clientHeight / 2 + pile[i][1] - card.offsetTop - card.offsetHeight / 2
        );
        const a = `translate(${dx}px,${dy}px) rotate(${turns[i]}deg) scale(.9)`;
        const b = `translate(0px,0px) rotate(${angles[i]}deg) scale(1)`;
        animations.push(
          card.animate(
            [
              { transform: a, offset: 0 },
              { transform: a, offset: i * 0.025, easing: "cubic-bezier(.37,0,.63,1)" },
              { transform: b, offset: 1 },
            ],
            {
              timeline: new ViewTimeline({ subject: section.current, axis: "block" }),
              rangeStart: "cover 45vh",
              rangeEnd: "cover 80vh",
              fill: "both",
            }
          )
        );
      });
      animations.push(
        s.querySelector(".scatter-copy").animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.2 },
            { opacity: 1, offset: 0.65 },
            { opacity: 1, offset: 1 },
          ],
          {
            timeline: new ViewTimeline({ subject: section.current, axis: "block" }),
            rangeStart: "cover 45vh",
            rangeEnd: "cover 80vh",
            fill: "both",
          }
        )
      );
    };
    const ro = new ResizeObserver(bind);
    ro.observe(stage.current);
    window.addEventListener("resize", bind);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", bind);
      animations.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <main>
      <section className="scatter-section" ref={section} aria-label="Inside the campus">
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
                style={{ "--angle": angles[i] + "deg" }}
              >
                <a
                  className="scatter-card-trigger"
                  aria-label={"View " + m.name}
                  href={m.href}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || reduced()) return;
                    const c = e.currentTarget.parentElement;
                    c.style.transition = `rotate 550ms ${springCurve(0.35)},scale 550ms ${springCurve(0.35)}`;
                    c.style.rotate =
                      (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2.5) +
                      "deg";
                    c.style.scale = 1.04 + Math.random() * 0.03;
                    follow(e);
                  }}
                  onPointerMove={(e) => e.pointerType === "mouse" && follow(e)}
                  onPointerLeave={(e) => {
                    const c = e.currentTarget.parentElement;
                    c.style.transition = `rotate 400ms ${springCurve(0)},scale 400ms ${springCurve(0)}`;
                    c.style.rotate = "0deg";
                    c.style.scale = 1;
                    show(false);
                  }}
                >
                  <img
                    className="scatter-card-image"
                    src={m.poster}
                    alt={m.name}
                    onLoad={() => window.dispatchEvent(new Event("resize"))}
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

"use client";

import { useEffect, useRef, useState } from "react";
import { MousePointer2 } from "lucide-react";

const highlights = [
  {
    label: "CSE",
    x: 27,
    y: 4,
    w: 17,
    quote:
      "Established in 1997 with an intake of 120 students, offering state-of-the-art laboratories and committed faculty.",
    name: "Computer Science & Engineering,",
    role: "Est. 1997 · Intake 120",
  },
  {
    label: "ISE",
    x: 49,
    y: 28,
    w: 17,
    quote:
      "Started in the year 2000 with an intake of 60 students, focusing on software, data and information systems.",
    name: "Information Science & Engineering,",
    role: "Est. 2000 · VTU Affiliated",
  },
  {
    label: "ECE",
    x: 21.5,
    y: 52,
    w: 17,
    quote:
      "Running since 1997 covering circuits, embedded systems, signal processing and communication.",
    name: "Electronics & Communication,",
    role: "Est. 1997 · Intake 60",
  },
  {
    label: "Civil",
    x: 61,
    y: 76,
    w: 17,
    quote:
      "Started in 2012 with an intake of 60 and a VTU-recognized Research Center on the Somanahalli campus.",
    name: "Civil Engineering,",
    role: "Est. 2012 · Research Center",
  },
  {
    label: "Mechanical",
    x: 30,
    y: 28,
    w: 17,
    quote:
      "Started in 2010 with an intake of 60 and expanded with a VTU-recognized Research Center.",
    name: "Mechanical Engineering,",
    role: "Est. 2010 · Research Center",
  },
  {
    label: "NAAC",
    x: 40,
    y: 52,
    w: 18,
    quote:
      "Accredited by NAAC in the 1st Cycle with Grade B and CGPA 2.42 / 4.0, valid through April 2027.",
    name: "NAAC & IQAC,",
    role: "1st Cycle · Grade B",
  },
];

const ghosts = [
  [0, 4, 9.5], [11, 4, 14.5], [45.5, 4, 11], [58, 4, 21], [80.5, 4, 11], [93, 4, 7],
  [0, 28, 12], [13.5, 28, 15], [67.5, 28, 15.5], [84.5, 28, 15.5],
  [0, 52, 6], [7.5, 52, 12.5], [59.5, 52, 10.5], [71.5, 52, 18.5], [91.5, 52, 8.5],
  [0, 76, 16], [17.5, 76, 13.5], [32.5, 76, 10.5], [44.5, 76, 15], [79.5, 76, 12.5], [93.5, 76, 6.5],
];

function Gradient({ active }) {
  return (
    <div
      aria-hidden="true"
      className="gradient-canvas"
      style={{
        opacity: active ? 1 : 0,
        background:
          "linear-gradient(120deg, #fcff5d 0%, #d0ff6c 34%, #9df89c 68%, #91e0fb 100%)",
      }}
    />
  );
}

function Arrow({ back }) {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
      <path
        d={
          back
            ? "M12.5 8h-9m0 0 4-4m-4 4 4 4"
            : "M3.5 8h9m0 0L8.5 4m4 4-4 4"
        }
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const [index, setIndex] = useState(0);
  const [generation, setGeneration] = useState(0);
  const [size, setSize] = useState({ w: 480, h: 400 });
  const [live, setLive] = useState(true);
  const [reduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const visual = useRef(null);
  const section = useRef(null);
  const bar = useRef(null);
  const paused = useRef(false);
  const focus = useRef(false);
  const onScreen = useRef(true);
  const state = useRef({ i: 0, elapsed: -1300, rounds: 0, auto: !reduced });
  const swipe = useRef(null);
  const initial = useRef(true);

  function choose(next) {
    const s = state.current;
    s.i = (next + 6) % 6;
    s.elapsed = -650;
    s.rounds = 0;
    initial.current = false;
    setIndex(s.i);
    setGeneration((g) => g + 1);
  }

  useEffect(() => {
    const vEl = visual.current;
    const sEl = section.current;
    if (!vEl || !sEl) return;
    const r = new ResizeObserver(() => {
      if (!visual.current) return;
      setSize({ w: visual.current.clientWidth, h: visual.current.clientHeight });
    });
    r.observe(vEl);
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen.current = e.isIntersecting;
        setLive(e.isIntersecting && !document.hidden);
      },
      { threshold: 0.4 }
    );
    io.observe(sEl);
    const vis = () => setLive(onScreen.current && !document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      r.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  useEffect(() => {
    let id;
    let last = 0;
    function tick(t) {
      const dt = last ? Math.min(50, t - last) : 0;
      last = t;
      const s = state.current;
      if (
        onScreen.current &&
        !document.hidden &&
        !paused.current &&
        !focus.current &&
        s.auto
      ) {
        s.elapsed += dt;
        if (s.elapsed >= 7000) {
          s.i = (s.i + 1) % 6;
          if (!s.i && ++s.rounds >= 2) s.auto = false;
          s.elapsed = -650;
          initial.current = false;
          setIndex(s.i);
          setGeneration((g) => g + 1);
        }
      }
      if (bar.current?.parentElement) {
        bar.current.style.transform = `translateX(${(Math.max(0, s.elapsed) / 7000) * (bar.current.parentElement.offsetWidth - 2)}px)`;
      }
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  const item = highlights[index];
  const fw = size.w * 2;
  const x = Math.round((fw * item.x) / 100);
  const w = Math.round((fw * item.w) / 100);
  const slide = Math.round(Math.min(0, Math.max(-size.w, size.w / 2 - x - w / 2)));
  const cx = Math.round(x + w * 0.8 - 14);
  const cy = Math.round((size.h * item.y) / 100 + size.h * 0.18 - 12.6);

  return (
    <main className="testimonial-app">
      <section
        className={"testimonial-section " + (reduced ? "reduced" : "")}
        ref={section}
        aria-label="College and department highlights"
      >
        <div className="spotlight-inner">
          <div className="spotlight-visual" ref={visual}>
            <div
              className="spotlight-field"
              style={{ transform: `translateX(${slide}px)` }}
            >
              {ghosts.map(([gx, gy, gw], i) => (
                <span
                  key={i}
                  className="spotlight-ghost"
                  style={{
                    left: gx + "%",
                    top: gy + "%",
                    width: gw + "%",
                    "--enter-delay":
                      (gy / 100) * 0.3 +
                      (Math.max(0, Math.min(size.w, (fw * gx) / 100 + slide)) /
                        size.w) *
                        0.25 +
                      "s",
                  }}
                />
              ))}
              {highlights.map((c, i) => (
                <div
                  key={i}
                  role="button"
                  aria-label={"View " + c.label + " highlight"}
                  aria-pressed={index === i}
                  onClick={() => {
                    if (i !== index) choose(i);
                  }}
                  className={"spotlight-clip " + (index === i ? "selected" : "")}
                  style={{ left: c.x + "%", top: c.y + "%", width: c.w + "%" }}
                >
                  <div className="spotlight-glow">
                    {index === i && <Gradient active />}
                  </div>
                  <span className="spotlight-label">{c.label}</span>
                  {index === i && (
                    <span
                      ref={bar}
                      key={generation}
                      className="spotlight-playhead"
                    />
                  )}
                </div>
              ))}
              <span
                className="spotlight-cursor"
                style={{ transform: `translateX(${cx}px)` }}
              >
                <span
                  className="cursor-rise"
                  style={{ transform: `translateY(${cy}px)` }}
                >
                  <span className={"cursor-idle " + (!live ? "paused" : "")}>
                    <MousePointer2
                      key={generation}
                      size={22}
                      strokeWidth={1.6}
                      style={{
                        fill: "#000",
                        color: "#fff",
                        transform: "rotate(-12deg)",
                        filter:
                          "drop-shadow(0 2px 2px rgba(17,24,39,0.12)) drop-shadow(0 6px 8px rgba(17,24,39,0.08))",
                      }}
                    />
                  </span>
                </span>
              </span>
            </div>
          </div>
          <div
            className="spotlight-copy"
            onFocus={(e) => {
              focus.current = e.target.matches(":focus-visible");
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                focus.current = false;
            }}
          >
            <div className="spotlight-mark">
              <svg viewBox="0 0 32 32" fill="none">
                <path
                  d="M8 5h8L9 29H1L8 5Zm15 0h8l-7 24h-8L23 5Z"
                  fill="#d4d4d4"
                />
              </svg>
            </div>
            <div
              className="spotlight-stage"
              aria-live={generation ? "polite" : "off"}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") paused.current = true;
              }}
              onPointerLeave={() => {
                paused.current = false;
              }}
              onPointerDown={(e) => {
                if (e.pointerType !== "mouse")
                  swipe.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerCancel={() => {
                swipe.current = null;
              }}
              onPointerUp={(e) => {
                if (!swipe.current) return;
                const dx = e.clientX - swipe.current.x;
                const dy = e.clientY - swipe.current.y;
                swipe.current = null;
                if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5)
                  choose(index + (dx < 0 ? 1 : -1));
              }}
            >
              {highlights.map((c, i) => (
                <div
                  className={"spotlight-quote " + (index === i ? "visible" : "")}
                  key={i === index ? i + "-" + generation : i}
                >
                  <blockquote>
                    {c.quote.split(" ").map((word, j) => (
                      <span
                        key={j}
                        style={{
                          "--delay":
                            0.1 +
                            j * Math.min(0.04, 0.5 / c.quote.split(" ").length) +
                            "s",
                        }}
                      >
                        {word}{" "}
                      </span>
                    ))}
                  </blockquote>
                  <div className="spotlight-by">
                    <span className="spotlight-name">{c.name}</span>{" "}
                    <span className="spotlight-role">{c.role}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="spotlight-controls">
              <button
                onClick={() => choose(index - 1)}
                aria-label="Previous highlight"
              >
                <Arrow back />
              </button>
              <button
                onClick={() => choose(index + 1)}
                aria-label="Next highlight"
              >
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

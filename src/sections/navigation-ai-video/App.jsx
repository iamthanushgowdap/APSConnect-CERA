"use client";

import React, { useState, useEffect } from "react";
import { GraduationCap } from "lucide-react";
import { HeroOrbitVisual } from "@/components/engineering/hero-orbit-visual";

const departments = [
  ["CSE", "Computer Science & Engineering · Intake 120", "/departments/cse"],
  ["AI & ML", "Artificial Intelligence & Machine Learning", "/departments/aiml"],
  ["Cyber Security", "Network security, cryptography & ethical hacking", "/departments/cyber"],
  ["ISE", "Information Science & Engineering · Since 2000", "/departments/ise"],
  ["ECE", "Electronics & Communication · Since 1997", "/departments/ece"],
];

const resources = [
  ["All Departments", "Browse all 11 academic departments", "/departments"],
  ["NAAC & IQAC", "Grade B · CGPA 2.42 · Valid to Apr 2027", "/naac"],
  ["APS Educational Trust", "Educating Bengaluru since 1935", "https://trust.apset.co.in"],
  ["Our Founder", "The story of Prof. N. Ananthachar", "https://apset.co.in/founder"],
];

function Words({ text, start = 0 }) {
  return (
    <span className="words">
      {text.split(" ").map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          {i > 0 ? " " : null}
          <span className="word" style={{ animationDelay: `${(start + i) * 0.035}s` }}>
            {word}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}

function Menu({ name, items, open, setOpen }) {
  return (
    <div
      className={"nav-shell " + (open === name ? "opened" : "")}
      onMouseEnter={() => setOpen(name)}
      onMouseLeave={() => setOpen("")}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen("");
      }}
    >
      <button
        aria-expanded={open === name}
        onClick={(e) => {
          if (e.detail === 0 || window.innerWidth < 992) setOpen(open === name ? "" : name);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen("");
            e.currentTarget.focus();
          }
        }}
      >
        {name}
      </button>
      <div
        className={"dropdown " + (name === "Departments" ? "product" : "resources")}
        inert={open !== name ? true : undefined}
      >
        {items.map(([title, desc, url]) => (
          <a
            key={title}
            href={url}
            {...(url.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            <span>{title}</span>
            <small>{desc}</small>
          </a>
        ))}
        {name === "Departments" && (
          <a className="feature" href="/departments">
            <img
              src="https://apset.co.in/assets/eng/cse-lab-2.jpg"
              alt="APS College of Engineering laboratory"
            />
            <span>All 11 Departments</span>
            <small>UG, PG, Basic Sciences and VTU Research Centers</small>
          </a>
        )}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState("");
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") {
        setOpen("");
        setMobile(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <>
      {mobile && (
        <div
          className="mobile-scrim"
          onClick={() => {
            setMobile(false);
            setOpen("");
          }}
        />
      )}
      <header className={mobile ? "mobile-expanded" : ""}>
        <a
          className="logo"
          href="/"
          aria-label="APS College of Engineering home"
          style={{ width: "auto", whiteSpace: "nowrap" }}
        >
          <span style={{ fontWeight: 600, fontSize: "15px", letterSpacing: "-0.02em" }}>
            APS College of Engineering
          </span>
        </a>
        <button className="mobile-toggle" onClick={() => setMobile(!mobile)}>
          {mobile ? "Close" : "Menu"}
        </button>
        <nav className={mobile ? "mobile-open" : ""}>
          <Menu name="Departments" items={departments} open={open} setOpen={setOpen} />
          <Menu name="Resources" items={resources} open={open} setOpen={setOpen} />
          <a href="/naac" style={{ width: "auto" }}>NAAC</a>
          <div className="mobile-actions">
            <a className="black" href="/apsconnect">Portal</a>
          </div>
        </nav>
        <div className="account">
          <a className="black" href="/apsconnect">Portal</a>
        </div>
      </header>
    </>
  );
}

export default function App() {
  return (
    <main className="reconstruction">
      <SiteHeader />
      <section className="hero">
        <h1>
          <span className="hero-line">
            <Words text="APS College" />
            <span className="hero-sub">
              <span className="uni-badge" aria-hidden="true">
                <GraduationCap size={26} strokeWidth={1.8} />
              </span>
              <Words text="of Engineering" start={3} />
            </span>
          </span>
          <span className="hero-line">
            <Words text="on the Somanahalli campus" start={5} />
          </span>
        </h1>
        <p className="subline">
          VTU affiliated. AICTE approved. NAAC accredited. Est. 1997.
        </p>

        {/* Restored 3D Department & Campus Orbit around college_logo.png */}
        <HeroOrbitVisual />
      </section>
    </main>
  );
}

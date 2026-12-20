"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import {
  FOOTER_INSTITUTIONS,
  HOME_PROGRAMMES,
  SITE_INFO,
} from "@/data/aps-engineering";
import { ScrollProgressRule } from "@/components/engineering/eng-motion";

const NAV_LINKS = [
  { label: "Programmes", href: "/#programmes", match: "hash-programmes" },
  { label: "Departments", href: "/departments", match: "/departments" },
  { label: "Campus", href: "/#gallery", match: "hash-gallery" },
  { label: "NAAC", href: "/naac", match: "/naac" },
];

export function EngShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    const sentinel = document.getElementById("eng-scroll-sentinel");
    if (!sentinel) return;
    const io = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
      localStorage.removeItem("color-theme");
    } catch {
      // Ignore storage errors
    }
  };

  const portalHref = user
    ? user.role === "admin"
      ? "/admin"
      : user.role === "faculty"
        ? "/faculty"
        : user.role === "alumni"
          ? "/alumni"
          : "/student"
    : "/login";

  const portalLabel = user ? "Dashboard" : "Portal Login";

  return (
    <div className="eng-scope min-h-[100dvh] flex flex-col antialiased">
      <ScrollProgressRule />

      {/* Top admissions notice */}
      <div className="eng-band border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
          <p className="eng-band-muted leading-snug">{SITE_INFO.announcement}</p>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1 underline underline-offset-4 decoration-white/40 hover:decoration-white whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Admission enquiry</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {/* Sentinel for scroll state */}
      <div id="eng-scroll-sentinel" className="h-px w-full pointer-events-none" />

      {/* Primary sticky navigation */}
      <header
        className={`sticky top-0 z-50 transition-colors duration-300 backdrop-blur-md eng-surface ${
          scrolled ? "border-b" : "border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Full institutional lockup */}
          <Link
            href="/"
            className="flex items-center gap-2.5 min-w-0 shrink-0"
            aria-label="APS College of Engineering Home"
          >
            <img
              src={SITE_INFO.logoUrl}
              alt="APS College of Engineering logo"
              className="h-8 w-auto sm:h-9 object-contain shrink-0 eng-logo-ink"
            />
            <span className="eng-display text-[15px] sm:text-lg lg:text-[20px] font-medium tracking-[-0.025em] eng-ink leading-none whitespace-nowrap">
              {SITE_INFO.collegeName}
            </span>
          </Link>

          {/* Center: Segmented nav tray (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 h-10 p-1 rounded-[10px] eng-surface-alt border"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                (item.match === "/departments" && pathname?.startsWith("/departments")) ||
                (item.match === "/naac" && pathname === "/naac");

              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={`relative h-8 px-4 rounded-[7px] inline-flex items-center justify-center text-[13px] font-medium whitespace-nowrap transition-colors ${
                    isActive ? "eng-ink" : "eng-ink-muted hover:opacity-80"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="eng-nav-active"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-[7px] eng-nav-pill-active"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="h-9 w-9 grid place-items-center rounded-[8px] eng-btn-secondary"
            >
              {isDark ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <Link
              href={portalHref as any}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-[8px] eng-btn-primary text-[13px] font-medium whitespace-nowrap group"
            >
              <span>{portalLabel}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
              />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="lg:hidden h-9 w-9 grid place-items-center rounded-[8px] eng-btn-secondary"
            >
              {menuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / tablet navigation drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden border-b eng-surface"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-1 eng-divide">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href as any}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-3 text-base eng-display eng-ink border-b last:border-b-0"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 eng-ink-subtle" strokeWidth={1.5} />
                  </Link>
                ))}
                <Link
                  href="/#contact"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-3 text-base eng-display eng-ink border-b"
                >
                  <span>Visit and Contact</span>
                  <ArrowUpRight className="h-4 w-4 eng-ink-subtle" strokeWidth={1.5} />
                </Link>
                <div className="pt-3 flex flex-col sm:flex-row gap-2">
                  <Link
                    href={portalHref as any}
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 h-11 rounded-[8px] eng-btn-primary text-sm font-medium"
                  >
                    <span>{portalLabel}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                  <a
                    href={SITE_INFO.phoneHref}
                    className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-[8px] eng-btn-secondary text-sm"
                  >
                    <Phone className="h-4 w-4" strokeWidth={1.5} />
                    <span>{SITE_INFO.phone}</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content container */}
      <div className="flex-1">{children}</div>

      {/* Institutional footer */}
      <footer className="border-t eng-surface-alt eng-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-12 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b eng-rule">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={SITE_INFO.logoUrl}
                  alt="APS College of Engineering logo"
                  className="h-10 w-auto object-contain shrink-0 eng-logo-ink"
                />
                <span className="text-xs eng-ink-muted">
                  VTU, AICTE, NAAC. Established 1997.
                </span>
              </div>
              <p className="eng-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02]">
                APS College of Engineering
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={portalHref as any}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-6 rounded-[8px] eng-btn-primary text-sm font-medium whitespace-nowrap"
              >
                <span>APSConnect Portal</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <a
                href={SITE_INFO.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-6 rounded-[8px] eng-btn-secondary text-sm font-medium whitespace-nowrap"
              >
                <span>Get directions</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-sm">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-medium eng-ink-muted">Campus office</p>
              <div className="space-y-3 eng-ink-secondary">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="h-4 w-4 shrink-0 mt-1 eng-ink" strokeWidth={1.5} />
                  <span>{SITE_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 eng-ink" strokeWidth={1.5} />
                  <a href={SITE_INFO.phoneHref} className="hover:underline">
                    {SITE_INFO.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 eng-ink" strokeWidth={1.5} />
                  <a href={SITE_INFO.emailHref} className="hover:underline break-all">
                    {SITE_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-medium eng-ink-muted">Explore</p>
              <ul className="space-y-2 eng-ink-secondary">
                <li><Link href="/#programmes" className="hover:underline">Programmes</Link></li>
                <li><Link href="/departments" className="hover:underline">All Departments</Link></li>
                <li><Link href="/#why" className="hover:underline">Why APS</Link></li>
                <li><Link href="/naac" className="hover:underline">NAAC and IQAC</Link></li>
                <li><Link href="/#gallery" className="hover:underline">Campus Gallery</Link></li>
                <li><Link href="/#contact" className="hover:underline">Visit Campus</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-medium eng-ink-muted">B.E. Branches</p>
              <ul className="space-y-2 eng-ink-secondary">
                {HOME_PROGRAMMES.map((prog) => (
                  <li key={prog.href}>
                    <Link href={prog.href as any} className="hover:underline">
                      {prog.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-medium eng-ink-muted">Acharya Patashala</p>
              <ul className="space-y-2 eng-ink-secondary">
                {FOOTER_INSTITUTIONS.trust.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                {FOOTER_INSTITUTIONS.colleges.map((inst) => (
                  <li key={inst.href}>
                    <a
                      href={inst.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {inst.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t eng-rule flex flex-wrap items-center gap-x-5 gap-y-2 text-xs eng-ink-muted">
            <span className="font-medium eng-ink">Pre-University and Schools</span>
            {[
              ...FOOTER_INSTITUTIONS.preUniversity,
              ...FOOTER_INSTITUTIONS.schools,
            ].map((inst) => (
              <a
                key={inst.href}
                href={inst.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {inst.label}
              </a>
            ))}
          </div>

          <div className="pt-6 border-t eng-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs eng-ink-muted">
            <p>{SITE_INFO.copyright}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {FOOTER_INSTITUTIONS.campuses.map((c) => (
                <a
                  key={c.name}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>{c.name}</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

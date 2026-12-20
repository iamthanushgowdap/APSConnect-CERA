"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Mail, MapPin, Menu, Moon, Phone, Sun, X } from "lucide-react";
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
  { label: "Timeline", href: "/#heritage", match: "hash-heritage" },
  { label: "Gallery", href: "/#gallery", match: "hash-gallery" },
  { label: "NAAC", href: "/naac", match: "/naac" },
];

export function EngShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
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

      {/* Swiss Grid Header: flush-left brand with red square mark + right-aligned plain nav */}
      <header className="sticky top-0 z-50 eng-paper border-b eng-rule">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 min-w-0 shrink-0"
            aria-label="APS College of Engineering Home"
          >
            <img
              src={SITE_INFO.logoUrl}
              alt="APS College of Engineering logo"
              className="h-8 w-auto sm:h-9 object-contain shrink-0 eng-logo-ink"
            />
            <span className="eng-display text-[15px] sm:text-[17px] font-bold tracking-[-0.025em] leading-[1.05] eng-ink whitespace-nowrap">
              {SITE_INFO.collegeName}
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            <nav aria-label="Primary navigation" className="flex items-center gap-7">
              {NAV_LINKS.map((item) => {
                const isActive =
                  (item.match === "/departments" && pathname?.startsWith("/departments")) ||
                  (item.match === "/naac" && pathname === "/naac");

                return (
                  <Link
                    key={item.href}
                    href={item.href as any}
                    className={`relative text-[15px] font-medium whitespace-nowrap transition-colors ${
                      isActive ? "eng-mark-text" : "eng-ink hover:opacity-65"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className="h-10 w-10 grid place-items-center eng-paper-2 eng-ink transition-opacity hover:opacity-75"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Moon className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>

              <Link
                href={portalHref as any}
                className="eng-btn-primary text-sm whitespace-nowrap min-h-[40px] px-5"
              >
                {portalLabel}
              </Link>
            </div>
          </div>

          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="h-10 w-10 grid place-items-center eng-paper-2 eng-ink"
            >
              {isDark ? (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="h-10 w-10 grid place-items-center eng-btn-primary p-0 min-h-[40px]"
            >
              {menuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / tablet drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden eng-paper border-b eng-rule"
            >
              <div className="px-4 sm:px-6 py-4 space-y-1 eng-divide">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href as any}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3.5 text-lg eng-display font-medium eng-ink border-b last:border-b-0"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/#contact"
                  onClick={() => setMenuOpen(false)}
                  className="block py-3.5 text-lg eng-display font-medium eng-ink border-b"
                >
                  Admissions and visit
                </Link>
                <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={portalHref as any}
                    onClick={() => setMenuOpen(false)}
                    className="eng-btn-primary text-sm w-full"
                  >
                    {portalLabel}
                  </Link>
                  <a
                    href={SITE_INFO.phoneHref}
                    className="eng-paper-2 eng-ink min-h-[48px] px-4 inline-flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <Phone className="h-4 w-4" strokeWidth={1.6} />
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

      {/* Swiss Poster Footer */}
      <footer className="eng-paper-2 eng-ink">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 sm:pt-20 pb-12 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              <img
                src={SITE_INFO.logoUrl}
                alt="APS College of Engineering logo"
                className="h-12 w-auto object-contain eng-logo-ink"
              />
              <p className="eng-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.035em] leading-[0.98]">
                {SITE_INFO.collegeName}
              </p>
              <p className="text-sm sm:text-base eng-muted max-w-[54ch]">
                An institution of the {SITE_INFO.trustName}. Educating Bengaluru since 1935.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:justify-end gap-4 items-start sm:items-center">
              <Link href={portalHref as any} className="eng-btn-primary text-sm whitespace-nowrap">
                APSConnect Portal
              </Link>
              <a
                href={SITE_INFO.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="eng-btn-secondary text-sm whitespace-nowrap"
              >
                Get directions
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-sm">
            <div className="lg:col-span-4 space-y-4">
              <p className="font-semibold eng-ink">Campus office</p>
              <div className="space-y-3 eng-ink-2">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="h-4 w-4 shrink-0 mt-1 eng-ink" strokeWidth={1.6} />
                  <span>{SITE_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 eng-ink" strokeWidth={1.6} />
                  <a href={SITE_INFO.phoneHref} className="eng-link">
                    {SITE_INFO.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 eng-ink" strokeWidth={1.6} />
                  <a href={SITE_INFO.emailHref} className="eng-link break-all">
                    {SITE_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="font-semibold eng-ink">College</p>
              <ul className="space-y-2 eng-ink-2">
                <li><Link href="/#programmes" className="eng-link">Programmes</Link></li>
                <li><Link href="/departments" className="eng-link">All departments</Link></li>
                <li><Link href="/#heritage" className="eng-link">Heritage</Link></li>
                <li><Link href="/#why" className="eng-link">Why APS</Link></li>
                <li><Link href="/#gallery" className="eng-link">Campus gallery</Link></li>
                <li><Link href="/naac" className="eng-link">NAAC and IQAC</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="font-semibold eng-ink">B.E. branches</p>
              <ul className="space-y-2 eng-ink-2">
                {HOME_PROGRAMMES.map((prog) => (
                  <li key={prog.href}>
                    <Link href={prog.href as any} className="eng-link">
                      {prog.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="font-semibold eng-ink">Acharya Patashala</p>
              <ul className="space-y-2 eng-ink-2">
                {FOOTER_INSTITUTIONS.trust.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="eng-link"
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
                      className="eng-link"
                    >
                      {inst.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t eng-rule flex flex-wrap items-center gap-x-5 gap-y-2 text-xs eng-muted">
            <span className="font-semibold eng-ink">Pre-University and Schools</span>
            {[
              ...FOOTER_INSTITUTIONS.preUniversity,
              ...FOOTER_INSTITUTIONS.schools,
            ].map((inst) => (
              <a
                key={inst.href}
                href={inst.href}
                target="_blank"
                rel="noopener noreferrer"
                className="eng-link"
              >
                {inst.label}
              </a>
            ))}
          </div>

          <div className="pt-6 border-t eng-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs eng-muted">
            <p>{SITE_INFO.copyright}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {FOOTER_INSTITUTIONS.campuses.map((c) => (
                <a
                  key={c.name}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eng-link"
                >
                  {c.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

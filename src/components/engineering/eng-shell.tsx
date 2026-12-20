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
    <div className="min-h-[100dvh] flex flex-col bg-[#FBFAF7] dark:bg-[#10100F] text-[#121212] dark:text-[#F5F3EE] font-sans antialiased selection:bg-[#141414] selection:text-[#FBFAF7] dark:selection:bg-[#F5F3EE] dark:selection:text-[#121212]">
      <ScrollProgressRule />

      {/* Top hairline admissions notice */}
      <div className="bg-[#141414] dark:bg-[#1A1917] text-[#F5F3EE] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[11.5px] sm:text-xs">
          <p className="text-[#E5E3DD] leading-snug">{SITE_INFO.announcement}</p>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1 text-[#F5F3EE] underline underline-offset-4 decoration-white/40 hover:decoration-white whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Admission enquiry
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {/* Sentinel for clean scroll state without scroll listeners */}
      <div id="eng-scroll-sentinel" className="h-px w-full pointer-events-none" />

      {/* Orbit-inspired 3-zone floating architectural header */}
      <header
        className={`sticky top-0 z-50 transition-colors duration-300 ${
          scrolled
            ? "bg-[#FBFAF7]/90 dark:bg-[#10100F]/90 backdrop-blur-md border-b border-[#E8E5DF] dark:border-[#262522]"
            : "bg-[#FBFAF7]/70 dark:bg-[#10100F]/70 backdrop-blur-sm border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Brand Lockup */}
          <Link
            href="/"
            className="flex items-center gap-2.5 min-w-0 shrink-0 group"
            aria-label="APS College of Engineering Home"
          >
            <img
              src={SITE_INFO.logoUrl}
              alt="APS College of Engineering logo"
              className="h-8 w-auto sm:h-9 object-contain shrink-0 brightness-0 dark:brightness-0 dark:invert"
            />
            <span className="inline-flex items-start gap-1 font-display text-lg sm:text-[21px] font-medium tracking-[-0.03em] text-[#121212] dark:text-[#F5F3EE] leading-none whitespace-nowrap py-1">
              <span>APS Engineering</span>
              <span className="font-sans text-[10px] font-semibold text-[#6F6E6A] dark:text-[#A3A19B] leading-none mt-0.5">
                &apos;97
              </span>
            </span>
          </Link>

          {/* Center: Floating Segmented Tray (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 h-10 p-1 rounded-[10px] bg-[#F4F2ED] dark:bg-[#181816] border border-[#E6E3DD] dark:border-[#2A2926]"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                (item.match === "/departments" && pathname?.startsWith("/departments")) ||
                (item.match === "/naac" && pathname === "/naac");

              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={`relative h-8 px-4 rounded-[7px] inline-flex items-center justify-center text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-[#121212] dark:text-[#F5F3EE]"
                      : "text-[#5C5B57] dark:text-[#A3A19B] hover:text-[#121212] dark:hover:text-[#F5F3EE]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="eng-nav-active"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-[7px] bg-white dark:bg-[#252421] shadow-[0_1px_2px_rgba(0,0,0,0.06)] border border-[#E8E5DF] dark:border-white/10"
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
              className="h-9 w-9 grid place-items-center rounded-[8px] border border-[#E6E3DD] dark:border-[#2A2926] bg-[#FDFCFA] dark:bg-[#181816] text-[#121212] dark:text-[#F5F3EE] hover:bg-[#F1EFEA] dark:hover:bg-[#242320] transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <Link
              href={portalHref as any}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap hover:opacity-90 active:scale-[0.98] transition group"
            >
              {portalLabel}
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
              />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="lg:hidden h-9 w-9 grid place-items-center rounded-[8px] border border-[#E6E3DD] dark:border-[#2A2926] bg-[#FDFCFA] dark:bg-[#181816] text-[#121212] dark:text-[#F5F3EE]"
            >
              {menuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden border-b border-[#E6E3DD] dark:border-[#2A2926] bg-[#FBFAF7] dark:bg-[#141413]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href as any}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-3 text-base font-display text-[#121212] dark:text-[#F5F3EE] border-b border-[#ECE9E2] dark:border-[#262522] last:border-b-0"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#8B8A87]" strokeWidth={1.5} />
                  </Link>
                ))}
                <Link
                  href="/#contact"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-3 text-base font-display text-[#121212] dark:text-[#F5F3EE] border-b border-[#ECE9E2] dark:border-[#262522]"
                >
                  <span>Visit &amp; Contact</span>
                  <ArrowUpRight className="h-4 w-4 text-[#8B8A87]" strokeWidth={1.5} />
                </Link>
                <div className="pt-3 flex flex-col sm:flex-row gap-2">
                  <Link
                    href={portalHref as any}
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 h-11 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] text-sm font-medium"
                  >
                    {portalLabel}
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                  <a
                    href={SITE_INFO.phoneHref}
                    className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-[8px] border border-[#E6E3DD] dark:border-[#2A2926] text-sm text-[#121212] dark:text-[#F5F3EE]"
                  >
                    <Phone className="h-4 w-4" strokeWidth={1.5} />
                    {SITE_INFO.phone}
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content container (div avoids nesting inside RootLayout's <main>) */}
      <div className="flex-1">{children}</div>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E6E3DD] dark:border-[#262522] bg-[#F5F3EE] dark:bg-[#0C0C0B] text-[#121212] dark:text-[#F5F3EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-12 space-y-14">
          {/* Oversized Display Top Band */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[#DFDCD5] dark:border-[#262522]">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={SITE_INFO.logoUrl}
                  alt="APS College of Engineering logo"
                  className="h-10 w-auto object-contain shrink-0 brightness-0 dark:brightness-0 dark:invert"
                />
                <span className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                  {SITE_INFO.accreditationLine}
                </span>
              </div>
              <p className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.04em] leading-[0.98]">
                APS College <br className="hidden sm:block" />
                <em className="italic font-normal">of Engineering.</em>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={portalHref as any}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-6 rounded-[8px] bg-[#141414] dark:bg-[#F5F3EE] text-[#FBFAF7] dark:text-[#121212] text-sm font-medium whitespace-nowrap hover:opacity-90 transition"
              >
                APSConnect Portal
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <a
                href={SITE_INFO.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-6 rounded-[8px] border border-[#D8D4CC] dark:border-[#32312D] bg-[#FBFAF7] dark:bg-[#161614] text-[#121212] dark:text-[#F5F3EE] text-sm font-medium whitespace-nowrap hover:bg-white dark:hover:bg-[#1E1E1B] transition"
              >
                Get directions
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* 4-Column Hairline Directory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-sm">
            {/* Campus Office */}
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Campus office
              </p>
              <div className="space-y-3 text-[#4A4945] dark:text-[#B5B2AB]">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="h-4 w-4 shrink-0 mt-1 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
                  <span>{SITE_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
                  <a href={SITE_INFO.phoneHref} className="hover:text-[#121212] dark:hover:text-white">
                    {SITE_INFO.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#121212] dark:text-[#F5F3EE]" strokeWidth={1.5} />
                  <a href={SITE_INFO.emailHref} className="hover:text-[#121212] dark:hover:text-white break-all">
                    {SITE_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            {/* Explore */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Explore
              </p>
              <ul className="space-y-2 text-[#4A4945] dark:text-[#B5B2AB]">
                <li><Link href="/#programmes" className="hover:text-[#121212] dark:hover:text-white">Programmes</Link></li>
                <li><Link href="/departments" className="hover:text-[#121212] dark:hover:text-white">All Departments</Link></li>
                <li><Link href="/#why" className="hover:text-[#121212] dark:hover:text-white">Why APS</Link></li>
                <li><Link href="/naac" className="hover:text-[#121212] dark:hover:text-white">NAAC &amp; IQAC</Link></li>
                <li><Link href="/#gallery" className="hover:text-[#121212] dark:hover:text-white">Campus Gallery</Link></li>
                <li><Link href="/#contact" className="hover:text-[#121212] dark:hover:text-white">Visit Campus</Link></li>
              </ul>
            </div>

            {/* B.E. Branches */}
            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                B.E. Branches
              </p>
              <ul className="space-y-2 text-[#4A4945] dark:text-[#B5B2AB]">
                {HOME_PROGRAMMES.map((prog) => (
                  <li key={prog.href}>
                    <Link
                      href={prog.href as any}
                      className="hover:text-[#121212] dark:hover:text-white"
                    >
                      {prog.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* The Trust & Sister Institutions */}
            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-mono text-[#6F6E6A] dark:text-[#A3A19B]">
                Acharya Patashala
              </p>
              <ul className="space-y-2 text-[#4A4945] dark:text-[#B5B2AB]">
                {FOOTER_INSTITUTIONS.trust.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#121212] dark:hover:text-white"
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
                      className="hover:text-[#121212] dark:hover:text-white"
                    >
                      {inst.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pre-University & Schools Strip (exact full institutional list) */}
          <div className="pt-8 border-t border-[#E6E3DD] dark:border-[#22211E] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6F6E6A] dark:text-[#A3A19B]">
            <span className="font-mono text-[#121212] dark:text-[#F5F3EE]">
              Pre-University &amp; Schools:
            </span>
            {[
              ...FOOTER_INSTITUTIONS.preUniversity,
              ...FOOTER_INSTITUTIONS.schools,
            ].map((inst) => (
              <a
                key={inst.href}
                href={inst.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#121212] dark:hover:text-white transition-colors"
              >
                {inst.label}
              </a>
            ))}
          </div>

          {/* All Trust Campuses & Copyright */}
          <div className="pt-6 border-t border-[#DFDCD5] dark:border-[#262522] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#6F6E6A] dark:text-[#A3A19B]">
            <p>{SITE_INFO.copyright}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {FOOTER_INSTITUTIONS.campuses.map((c) => (
                <a
                  key={c.name}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#121212] dark:hover:text-white"
                >
                  {c.name}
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

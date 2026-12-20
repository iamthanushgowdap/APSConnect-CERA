"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { FOOTER_INSTITUTIONS, SITE_INFO } from "@/data/aps-engineering";
import { ScrollProgressRule } from "@/components/engineering/eng-motion";

const NAV_LINKS = [
  { label: "Programmes", href: "/#programmes" },
  { label: "Departments", href: "/departments" },
  { label: "NAAC", href: "/naac" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact", href: "/#contact" },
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
    <div className="min-h-[100dvh] flex flex-col bg-[#F6F7F8] dark:bg-[#0B1016] text-slate-900 dark:text-slate-100 font-sans antialiased">
      <ScrollProgressRule />

      {/* Top Admissions & Trust Bar */}
      <div className="bg-[#1E3A5F] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
          <p className="leading-snug">{SITE_INFO.announcement}</p>
          <a
            href="/#contact"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-slate-200 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Admission enquiry
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </div>
      </div>

      {/* Primary Architectural Sticky Header (64px single line on desktop) */}
      <header className="sticky top-0 z-50 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111820]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 min-w-0 shrink-0"
            aria-label="APS College of Engineering Home"
          >
            <img
              src={SITE_INFO.logoUrl}
              alt="APS crest"
              className="h-9 w-9 rounded-[4px] object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                {SITE_INFO.collegeName}
              </span>
              <span className="hidden sm:block text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {SITE_INFO.accreditationLine}
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href !== "/" &&
                !item.href.startsWith("/#") &&
                pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={`whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-[#1E3A5F] dark:text-[#60A5FA] font-medium"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="h-9 w-9 grid place-items-center rounded-[4px] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <Link
              href={portalHref as any}
              className="hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-[4px] bg-[#1E3A5F] dark:bg-[#60A5FA] text-white dark:text-[#0B1016] text-sm font-medium whitespace-nowrap hover:opacity-90 active:scale-[0.98] transition"
            >
              {portalLabel}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="lg:hidden h-9 w-9 grid place-items-center rounded-[4px] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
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
        {menuOpen && (
          <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] px-4 sm:px-6 py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href as any}
                onClick={() => setMenuOpen(false)}
                className="block py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <Link
                href={portalHref as any}
                onClick={() => setMenuOpen(false)}
                className="inline-flex w-full items-center justify-center h-10 rounded-[4px] bg-[#1E3A5F] dark:bg-[#60A5FA] text-white dark:text-[#0B1016] text-sm font-medium"
              >
                {portalLabel}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Institutional Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand & Contact */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={SITE_INFO.logoUrl}
                  alt="APS crest"
                  className="h-10 w-10 rounded-[4px] object-cover border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {SITE_INFO.collegeName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    An institution of the {SITE_INFO.trustName}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400 pt-1">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#1E3A5F] dark:text-[#60A5FA]" strokeWidth={1.5} />
                  <span>
                    {SITE_INFO.address}{" "}
                    <a
                      href={SITE_INFO.directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#1E3A5F] dark:text-[#60A5FA] hover:underline ml-1"
                    >
                      Get directions
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#1E3A5F] dark:text-[#60A5FA]" strokeWidth={1.5} />
                  <a
                    href={SITE_INFO.phoneHref}
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    {SITE_INFO.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#1E3A5F] dark:text-[#60A5FA]" strokeWidth={1.5} />
                  <a
                    href={SITE_INFO.emailHref}
                    className="hover:text-slate-900 dark:hover:text-white break-all"
                  >
                    {SITE_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            {/* College Links */}
            <div className="lg:col-span-2 space-y-3 text-sm">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                College
              </p>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                <li><Link href="/#programmes" className="hover:text-slate-900 dark:hover:text-white">Programmes</Link></li>
                <li><Link href="/#why" className="hover:text-slate-900 dark:hover:text-white">Why APS</Link></li>
                <li><Link href="/departments" className="hover:text-slate-900 dark:hover:text-white">Departments</Link></li>
                <li><Link href="/naac" className="hover:text-slate-900 dark:hover:text-white">NAAC &amp; IQAC</Link></li>
                <li><Link href="/#gallery" className="hover:text-slate-900 dark:hover:text-white">Gallery</Link></li>
                <li><Link href="/#contact" className="hover:text-slate-900 dark:hover:text-white">Visit the campus</Link></li>
              </ul>
            </div>

            {/* Trust Institutions */}
            <div className="lg:col-span-3 space-y-3 text-sm">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Acharya Patashala institutions
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-slate-600 dark:text-slate-400">
                {[
                  ...FOOTER_INSTITUTIONS.colleges,
                  ...FOOTER_INSTITUTIONS.preUniversity,
                  ...FOOTER_INSTITUTIONS.schools,
                ].map((inst) => (
                  <a
                    key={inst.href}
                    href={inst.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    {inst.label}
                  </a>
                ))}
              </div>
            </div>

            {/* The Trust */}
            <div className="lg:col-span-2 space-y-3 text-sm">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                The Trust
              </p>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                {FOOTER_INSTITUTIONS.trust.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    href={portalHref as any}
                    className="text-[#1E3A5F] dark:text-[#60A5FA] font-medium hover:underline"
                  >
                    APSConnect Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>{SITE_INFO.copyright}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {FOOTER_INSTITUTIONS.campuses.map((c) => (
                <a
                  key={c.name}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1"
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

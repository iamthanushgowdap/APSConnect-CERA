"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import "@/sections/footer/style.css";

const ArcadeFooter = dynamic(() => import("@/sections/footer/App.jsx"), {
  ssr: false,
});

export function ConditionalFooter() {
  const pathname = usePathname();

  // Hide global portal footer on public showcase routes (render their own),
  // full-viewport auth pages (/login, /register), and dedicated chat UIs.
  if (
    pathname === "/" ||
    pathname === "/departments" ||
    pathname?.startsWith("/departments/") ||
    pathname === "/naac" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/cera" ||
    pathname?.startsWith("/cera/") ||
    pathname === "/clubs" ||
    pathname?.startsWith("/clubs/")
  ) {
    return null;
  }

  return (
    <div className="footer-root">
      <ArcadeFooter />
    </div>
  );
}

"use client";

import React from "react";
import dynamic from "next/dynamic";

import "@/sections/navigation-ai-video/style.css";
import "@/sections/footer/style.css";

const SiteHeader = dynamic(
  () =>
    import("@/sections/navigation-ai-video/App.jsx").then(
      (mod) => mod.SiteHeader
    ),
  { ssr: false }
);

const Footer = dynamic(() => import("@/sections/footer/App.jsx"), {
  ssr: false,
});

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-[100dvh] flex flex-col bg-white text-black overflow-x-clip antialiased"
      style={{ fontFamily: "var(--font-inter), var(--font-geist-sans), Arial, sans-serif" }}
    >
      <div className="navigation-ai-video-root relative z-30">
        <SiteHeader />
      </div>
      <div className="flex-1 bg-white text-black">{children}</div>
      <div className="footer-root">
        <Footer />
      </div>
    </div>
  );
}

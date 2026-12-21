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

export function ArcadeShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-[100dvh] flex flex-col bg-white text-black overflow-x-clip antialiased"
      style={{ fontFamily: "Inter, Arial, sans-serif" }}
    >
      <style>{`
        .arcade-subpage h1,
        .arcade-subpage h2,
        .arcade-subpage h3 {
          font-family: Display, Inter, Arial, sans-serif;
        }
      `}</style>
      <div className="navigation-ai-video-root relative z-30">
        <SiteHeader />
      </div>
      <div className="arcade-subpage flex-1 bg-white text-black">{children}</div>
      <div className="footer-root">
        <Footer />
      </div>
    </div>
  );
}

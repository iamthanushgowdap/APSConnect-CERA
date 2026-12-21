"use client";

import dynamic from "next/dynamic";

import "@/sections/navigation-ai-video/style.css";
import "@/sections/customer-trust/style.css";
import "@/sections/made-to-be-seen/style.css";
import "@/sections/editable-on-brand-ai-video/style.css";
import "@/sections/branch-highlights/style.css";
import "@/sections/programme-bento/style.css";
import "@/sections/customer-testimonial/style.css";
import "@/sections/signup-and-sales-call-to/style.css";
import "@/sections/footer/style.css";

const NavigationAiVideo = dynamic(
  () => import("@/sections/navigation-ai-video/App.jsx"),
  { ssr: false }
);
const CustomerTrust = dynamic(
  () => import("@/sections/customer-trust/App.jsx"),
  { ssr: false }
);
const MadeToBeSeen = dynamic(
  () => import("@/sections/made-to-be-seen/App.jsx"),
  { ssr: false }
);
const EditableOnBrandAiVideo = dynamic(
  () => import("@/sections/editable-on-brand-ai-video/App.jsx"),
  { ssr: false }
);
const BranchHighlights = dynamic(
  () => import("@/sections/branch-highlights/App.jsx"),
  { ssr: false }
);
const ProgrammeBento = dynamic(
  () => import("@/sections/programme-bento/App.jsx"),
  { ssr: false }
);
const CustomerTestimonial = dynamic(
  () => import("@/sections/customer-testimonial/App.jsx"),
  { ssr: false }
);
const SignupAndSalesCallTo = dynamic(
  () => import("@/sections/signup-and-sales-call-to/App.jsx"),
  { ssr: false }
);
const Footer = dynamic(
  () => import("@/sections/footer/App.jsx"),
  { ssr: false }
);

export default function HomePage() {
  return (
    <div className="bg-white text-black min-h-[100dvh] w-full overflow-x-clip">
      <div className="navigation-ai-video-root"><NavigationAiVideo /></div>
      <div className="customer-trust-root"><CustomerTrust /></div>
      <div className="made-to-be-seen-root"><MadeToBeSeen /></div>
      <div className="editable-on-brand-ai-video-root"><EditableOnBrandAiVideo /></div>
      <div className="branch-highlights-root"><BranchHighlights /></div>
      <div className="programme-bento-root"><ProgrammeBento /></div>
      <div className="customer-testimonial-root"><CustomerTestimonial /></div>
      <div className="signup-and-sales-call-to-root"><SignupAndSalesCallTo /></div>
      <div className="footer-root"><Footer /></div>
    </div>
  );
}

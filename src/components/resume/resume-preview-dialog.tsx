"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, FileDown, Loader2 } from "lucide-react";
import type { ResumeProfileInput } from "@/lib/ats-resume-pdf";

const SAMPLE_RESUME: ResumeProfileInput = {
  full_name: "Ananya Sharma",
  branch: "Information Science & Engineering",
  address: "Bengaluru, India",
  email: "ananya.sharma@example.com",
  phone: "+91 98765 43210",
  linkedin_url: "https://linkedin.com/in/ananya-sharma",
  github_url: "https://github.com/ananya-sharma",
  portfolio_url: "https://ananya.dev",
  summary:
    "Final-year engineering student focused on full-stack web development, REST APIs, and applied AI. Experienced in building role-based campus platforms and data-driven applications with clean architecture and responsive design.",
  skills: [
    "Python",
    "TypeScript",
    "React",
    "Next.js",
    "FastAPI",
    "PostgreSQL",
    "REST APIs",
    "Docker",
    "Git & GitHub",
    "Machine Learning",
  ],
  education: [
    {
      degree: "B.E. in Information Science & Engineering",
      institution: "APS College of Engineering, Bengaluru",
      graduationYear: "2027",
      scoreType: "cgpa",
      score: "8.4 / 10",
    },
    {
      degree: "Pre-University Course (PCMC)",
      institution: "National PU College, Bengaluru",
      graduationYear: "2023",
      scoreType: "score",
      score: "88%",
    },
  ],
  experience: [
    {
      title: "Software Development Intern",
      company: "Acme Cloud Labs, Bengaluru",
      duration: "Jan 2026 - Jun 2026",
      description:
        "Built full-stack analytics features using React, FastAPI, and PostgreSQL.\nImproved API response times by 35% through query indexing and caching.\nCollaborated in agile sprints with automated testing and code reviews.",
    },
    {
      title: "Data Science Micro Intern",
      company: "IBM SkillsBuild (Remote)",
      duration: "Feb 2025 - Mar 2025",
      description:
        "Performed data cleaning, visualization, and exploratory analysis using Python and Pandas.\nPresented actionable insights from real-world datasets through guided project sprints.",
    },
  ],
  projects: [
    {
      title: "CampusConnect Portal",
      link: "https://github.com/ananya-sharma/campus-connect",
      description:
        "Developed a role-based academic portal covering attendance, assignments, fees, and events.\nIntegrated an automated PDF resume builder and real-time notifications.",
    },
    {
      title: "Smart Study Index",
      link: "https://github.com/ananya-sharma/study-index",
      description:
        "Built a PostgreSQL search engine indexing notes, syllabi, and past papers with deduplication.",
    },
  ],
  certifications: [
    {
      name: "Generative AI in Data Analytics",
      issuingBody: "Meta",
      year: "2025",
    },
    {
      name: "Data Structures & Algorithms",
      issuingBody: "Completion Certificate",
      year: "2024",
    },
  ],
  achievements: [
    {
      description:
        "Finalist, Smart Campus Hackathon 2025 among 60+ engineering teams.",
    },
    {
      description:
        "Presented a paper on Applied AI in Education at a national symposium.",
    },
  ],
  interests: [
    "Team Sports",
    "Exploring Emerging Technologies & AI",
    "Hackathons & Collaborative Projects",
  ],
};

function safeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function splitBullets(raw?: string | null): string[] {
  if (!raw) return [];
  return String(raw)
    .split(/[\r\n]+|•/)
    .map((line) => line.replace(/^[-*]\s+/, "").trim())
    .filter(Boolean);
}

function compactUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname.replace(/^www\./i, "")}${parsed.pathname.replace(/\/$/, "")}`;
  } catch {
    return url;
  }
}

function PreviewSectionHeading({ title }: { title: string }) {
  return (
    <div className="mt-4 mb-2">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-black pb-1 border-b border-[#bfbfbf]">
        {title}
      </h3>
    </div>
  );
}

export function ResumePreviewDialog({
  userProfile,
  onDownload,
  disabled,
  isGenerating = false,
}: {
  userProfile?: ResumeProfileInput | null;
  onDownload?: () => void;
  disabled?: boolean;
  isGenerating?: boolean;
}) {
  const [mode, setMode] = useState<"sample" | "mine">("sample");
  const data: ResumeProfileInput =
    mode === "mine" && userProfile ? userProfile : SAMPLE_RESUME;

  const skillNames = Array.isArray(data.skills)
    ? data.skills
        .map((s) => (typeof s === "string" ? s : s?.name || "").trim())
        .filter(Boolean)
    : typeof data.skills === "string"
      ? data.skills
          .split(/[,;\n]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const interestNames = Array.isArray(data.interests)
    ? data.interests
        .map((item) => (typeof item === "string" ? item : item?.name || "").trim())
        .filter(Boolean)
    : typeof data.interests === "string"
      ? data.interests
          .split(/[,;\n]+/)
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  const linkedin = safeHttpUrl(data.linkedin_url);
  const github = safeHttpUrl(data.github_url);
  const portfolio = safeHttpUrl(data.portfolio_url);

  const contactItems: Array<{ label: string; href?: string }> = [];
  if (data.address) contactItems.push({ label: data.address });
  if (data.email) contactItems.push({ label: data.email, href: `mailto:${data.email}` });
  if (data.phone) contactItems.push({ label: data.phone });
  if (linkedin) contactItems.push({ label: compactUrl(linkedin), href: linkedin });
  if (github) contactItems.push({ label: compactUrl(github), href: github });
  if (portfolio) contactItems.push({ label: compactUrl(portfolio), href: portfolio });

  const summary = data.summary || data.bio;
  const roleSubtitle =
    data.role === "alumni" && (data.placement_job_title || data.placement_company)
      ? [data.placement_job_title, data.placement_company].filter(Boolean).join(" at ")
      : data.branch || "";

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" disabled={disabled}>
          <Eye className="mr-2 h-4 w-4" />
          Preview Format
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-5 pb-3 border-b bg-background">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-6">
            <div>
              <DialogTitle className="text-base sm:text-lg">
                ATS-Friendly Resume Preview
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">
                Single-column A4 format with selectable text and clickable links.
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={mode === "sample" ? "default" : "outline"}
                onClick={() => setMode("sample")}
              >
                Sample
              </Button>
              {userProfile && (
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "mine" ? "default" : "outline"}
                  onClick={() => setMode("mine")}
                >
                  My Profile
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable A4 paper preview */}
        <div className="flex-1 overflow-y-auto bg-muted/50 p-4 sm:p-6">
          <div className="mx-auto max-w-[680px] bg-white text-[#1a1a1a] rounded-md shadow-md border border-neutral-300 px-7 py-8 sm:px-10 sm:py-9 font-sans leading-snug">
            {/* Header */}
            <h2 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-black">
              {data.full_name || "Your Name"}
            </h2>
            {roleSubtitle && (
              <p className="text-[12px] text-black mt-0.5">{roleSubtitle}</p>
            )}
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-[#525252] mt-2">
                {contactItems.map((item, idx) => (
                  <React.Fragment key={`${item.label}-${idx}`}>
                    {idx > 0 && <span className="text-[#bfbfbf]">|</span>}
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-black underline-offset-2 hover:underline"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <span>{item.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
            <div className="h-[1.8px] bg-black mt-2.5 mb-1" />

            {/* Summary */}
            {summary && (
              <>
                <PreviewSectionHeading title="Summary" />
                <p className="text-[11px] leading-[1.45] text-[#1a1a1a]">
                  {summary}
                </p>
              </>
            )}

            {/* Skills */}
            {skillNames.length > 0 && (
              <>
                <PreviewSectionHeading title="Technical Skills" />
                <p className="text-[11px] leading-[1.5] text-[#1a1a1a]">
                  {skillNames.join("  |  ")}
                </p>
              </>
            )}

            {/* Education */}
            {Array.isArray(data.education) && data.education.length > 0 && (
              <>
                <PreviewSectionHeading title="Education" />
                <div className="space-y-2.5">
                  {data.education.map((edu, idx) => (
                    <div key={idx}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11.5px] font-bold text-black">
                          {edu.degree || "Degree"}
                        </span>
                        {edu.graduationYear && (
                          <span className="text-[10.5px] text-[#525252] shrink-0">
                            {edu.graduationYear}
                          </span>
                        )}
                      </div>
                      {edu.institution && (
                        <p className="text-[11px] italic text-[#525252]">
                          {edu.institution}
                        </p>
                      )}
                      {edu.score !== undefined &&
                        edu.score !== null &&
                        String(edu.score).trim() !== "" && (
                          <p className="text-[10.8px] text-[#1a1a1a] pl-3 mt-0.5">
                            <span className="text-black font-bold mr-1.5">-</span>
                            {edu.scoreType === "cgpa" ? "CGPA" : "Score"}: {edu.score}
                          </p>
                        )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Experience */}
            {Array.isArray(data.experience) && data.experience.length > 0 && (
              <>
                <PreviewSectionHeading title="Experience & Internships" />
                <div className="space-y-2.5">
                  {data.experience.map((exp, idx) => (
                    <div key={idx}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11.5px] font-bold text-black">
                          {exp.title || "Role"}
                        </span>
                        {exp.duration && (
                          <span className="text-[10.5px] text-[#525252] shrink-0">
                            {exp.duration}
                          </span>
                        )}
                      </div>
                      {exp.company && (
                        <p className="text-[11px] italic text-[#525252]">
                          {exp.company}
                        </p>
                      )}
                      {splitBullets(exp.description).map((bullet, bIdx) => (
                        <p
                          key={bIdx}
                          className="text-[10.8px] leading-[1.42] text-[#1a1a1a] pl-3 mt-0.5"
                        >
                          <span className="text-black font-bold mr-1.5">-</span>
                          {bullet}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Projects */}
            {Array.isArray(data.projects) && data.projects.length > 0 && (
              <>
                <PreviewSectionHeading title="Projects" />
                <div className="space-y-2.5">
                  {data.projects.map((proj, idx) => {
                    const projUrl = safeHttpUrl(proj.link);
                    return (
                      <div key={idx}>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11.5px] font-bold text-black">
                            {proj.title || "Project"}
                          </span>
                          {projUrl && (
                            <a
                              href={projUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-black underline-offset-2 hover:underline shrink-0"
                            >
                              {compactUrl(projUrl)}
                            </a>
                          )}
                        </div>
                        {splitBullets(proj.description).map((bullet, bIdx) => (
                          <p
                            key={bIdx}
                            className="text-[10.8px] leading-[1.42] text-[#1a1a1a] pl-3 mt-0.5"
                          >
                            <span className="text-black font-bold mr-1.5">-</span>
                            {bullet}
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Certifications */}
            {Array.isArray(data.certifications) && data.certifications.length > 0 && (
              <>
                <PreviewSectionHeading title="Certifications & Training" />
                <div className="space-y-1">
                  {data.certifications.map((cert, idx) => (
                    <p
                      key={idx}
                      className="text-[10.8px] leading-[1.42] text-[#1a1a1a] pl-3"
                    >
                      <span className="text-black font-bold mr-1.5">-</span>
                      {[cert.name, cert.issuingBody].filter(Boolean).join(" - ")}
                      {cert.year ? ` (${cert.year})` : ""}
                    </p>
                  ))}
                </div>
              </>
            )}

            {/* Achievements */}
            {Array.isArray(data.achievements) && data.achievements.length > 0 && (
              <>
                <PreviewSectionHeading title="Achievements & Honors" />
                <div className="space-y-1">
                  {data.achievements.map((ach, idx) => {
                    const text =
                      typeof ach === "string" ? ach : ach?.description || "";
                    if (!text) return null;
                    return (
                      <p
                        key={idx}
                        className="text-[10.8px] leading-[1.42] text-[#1a1a1a] pl-3"
                      >
                        <span className="text-black font-bold mr-1.5">-</span>
                        {text}
                      </p>
                    );
                  })}
                </div>
              </>
            )}

            {/* Hobbies & Interests */}
            {interestNames.length > 0 && (
              <>
                <PreviewSectionHeading title="Hobbies & Interests" />
                <div className="space-y-1">
                  {interestNames.map((hobby, idx) => (
                    <p
                      key={idx}
                      className="text-[10.8px] leading-[1.42] text-[#1a1a1a] pl-3"
                    >
                      <span className="text-black font-bold mr-1.5">-</span>
                      {hobby}
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {onDownload && (
          <div className="px-6 py-3 border-t bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {isGenerating
                ? "Preparing your resume — download will begin soon..."
                : mode === "sample"
                  ? "Showing sample engineering resume"
                  : "Showing your saved profile data"}
            </span>
            <Button type="button" size="sm" onClick={onDownload} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Preparing Resume...
                </>
              ) : (
                <>
                  <FileDown className="mr-2 h-4 w-4" />
                  Download My Resume PDF
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

<div align="center">

<img src="public/college_logo.png" alt="APS College of Engineering Logo" width="84" />

# APS College of Engineering &amp; APSConnect

**A modern public engineering college website paired with a unified, role-based campus portal.**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.2-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%7C%20RLS%20%7C%20Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

[Overview](#-overview) · [Architecture](#-architecture) · [Features](#-features) · [API Routes](#-api-routes) · [Tech Stack](#-tech-stack) · [Quick Start](#-quick-start) · [Security](#-security)

</div>

---

## 📌 Overview

1. **Public College Website:** Showcases **APS College of Engineering** (Somanahalli campus, est. 1997) with all 11 departments, faculty profiles, labs, syllabus/materials, NAAC &amp; IQAC documents, and admissions/campus details.
2. **APSConnect Campus Portal:** A unified role-based platform for **Students, Faculty, Admins, and Alumni** covering attendance, assignments, timetables, fee tracking, study materials, events, clubs/chat, fundraising, placements, jobs, reports/concerns, and live notifications.
3. **Smart Tools &amp; Assistant:** Includes the **CERA** academic assistant, automated resume/PDF generation, 8th-semester student-to-alumni transition, and a responsive light/dark PWA experience across mobile, tablet, and desktop.

---

## 🏗 Architecture

```mermaid
flowchart LR
    U["Visitor / Campus User<br/>(Mobile · Tablet · Desktop)"] --> MW["Next.js App Router<br/>+ src/middleware.ts"]

    MW --> PUB["Public Website<br/>/ · /departments · /naac"]
    MW --> PORTAL_INTRO["Portal Gateway<br/>/apsconnect · /login · /register"]
    MW --> ROLES["Protected Role Portals<br/>/student · /faculty · /admin · /alumni"]

    ROLES --> API["Next.js API Routes<br/>/api/** (requireAuth)"]
    ROLES --> SB["Supabase<br/>Auth · PostgreSQL (RLS) · Storage"]
    API --> SB
    API --> SHEETS["Google Sheets<br/>(CERA gviz JSON + Cache)"]
    API --> PDF["Puppeteer PDF Renderer<br/>(Resume &amp; Document Export)"]
```

---

## ✨ Features

### 🌐 1. Public College Website (`/`, `/departments`, `/naac`)
- **Responsive Hero &amp; 3D Campus Orbit:** Smooth, GPU-accelerated department orbit centered around the official college emblem on mobile, tablet, and desktop.
- **Modular Section Showcase:** Branch highlights, B.E. programme bento grid, interactive campus gallery with scroll reveals, college spotlights, admissions CTA, and a clean 4-column footer.
- **All 11 Departments Directory (`/departments` &amp; `/departments/[slug]`):** Filterable by category (Undergraduate Engineering, Postgraduate, Sciences &amp; Humanities, Centres) with faculty profiles, labs, MoUs, syllabus links, and research highlights.
- **NAAC &amp; IQAC Hub (`/naac`):** Structured accreditation summary (1st Cycle · Grade B · CGPA 2.42) and direct access to official documentation.
- **Self-Hosted Typography:** Unified `Inter` / `Geist` / `Newsreader` fonts loaded via `next/font/google` with zero external font CDNs.

### 🎓 2. APSConnect Campus Portal (`/apsconnect` → `/login`)
- **WebGL Dot-Matrix Auth:** Dual light/dark responsive login and registration flows supporting **Email** and **USN** sign-in.
- **Role-Based Dashboards &amp; Workflows:**

| Role | Key Capabilities |
| :--- | :--- |
| **Student** | Dashboard, attendance tracker, assignments, fee details, timetable, study materials, skill-build courses, fundraising, jobs, report concern, 8th-sem alumni transition, CERA assistant, resume PDF export |
| **Faculty** | Attendance marking, assignment creation &amp; review, study materials, timetables, posts/announcements, fee management, fundraising campaigns, skill-build courses, reports, user management |
| **Admin** | System dashboard, branch/subject/semester management, faculty &amp; student lists (branch → semester → priority), events, posts, fee management, attendance oversight, settings &amp; feature flags |
| **Alumni** | Alumni directory, mentorship hub, job postings, networking &amp; referral profile |

- **Campus-Wide Modules:** Events, Clubs &amp; real-time chat workspace, Placements &amp; Placement Portal, Polls &amp; Feedback, Library, Campus Map, Results &amp; Grades, Zoom Meetings, and Live Notification Center.
- **Theme &amp; PWA Support:** Seamless dark/light theme persistence with zero reload flash, plus offline-ready Progressive Web App support.

### 🤖 3. CERA Academic Assistant (`/cera`)
- Fast, typo-tolerant **local intent &amp; entity engine** (`src/lib/cera/intent-engine.ts`) — **no external AI API key required**.
- Reads academic tabs from **Google Sheets** (`gviz/tq` JSON endpoint) with shared in-memory caching (`src/lib/cera-cache.ts`).
- Supports **English, Hindi, and Kannada** responses, formatted cards (timetable, assignments, attendance, fees), and one-click resume generation.
- Authoritative user identity is always resolved server-side from Supabase — never trusted from the client payload.

---

## 🔌 API Routes

| Endpoint | Method | Allowed Roles | Purpose |
| :--- | :---: | :---: | :--- |
| `/api/admin/create-faculty` | `POST` | `admin` | Create faculty Auth account + profile (with rollback on error) |
| `/api/admin/change-password` | `POST` | `admin` | Reset a user's password via Supabase Auth Admin API |
| `/api/cera/query` | `POST` | Authenticated | Process CERA assistant queries with server-verified profile context |
| `/api/cera/clear-cache` | `GET` / `POST` | `admin`, `faculty` | Inspect or clear the shared CERA cache |
| `/api/cera/resume` | `POST` | `student`, `alumni`, `admin` | Generate a structured CV PDF (ownership-enforced) |
| `/api/generate-pdf` | `POST` | Authenticated | Render HTML documents to A4 PDF via headless Chromium |
| `/api/student/transition-to-alumni` | `POST` | `student` | Upgrade eligible, approved 8th-sem students to `alumni` (feature-flagged) |

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15.5 (App Router, Turbopack), React 18.2, TypeScript 5.9 |
| **Styling &amp; UI** | Tailwind CSS 3.4, Radix UI primitives, Lucide React icons |
| **Motion &amp; Visuals** | Framer Motion / `motion`, GSAP, Three.js, OGL, Spline |
| **Charts** | Recharts, ApexCharts |
| **Auth &amp; Database** | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL with RLS, Storage |
| **Assistant Data** | Google Sheets JSON API (`gviz/tq`) + local intent engine |
| **PDF Engine** | Puppeteer 24 (headless Chromium) |
| **PWA &amp; Performance** | `next-pwa`, `web-vitals`, standalone output |

---

## 📁 Project Structure

```text
APSconnect/
├── public/                     # Official college logo, PWA manifest & service worker assets
├── src/
│   ├── middleware.ts           # SSR cookie session check & role-based route protection
│   ├── app/
│   │   ├── page.tsx            # Public APS College of Engineering homepage
│   │   ├── departments/        # All 11 departments index & dynamic [slug] pages
│   │   ├── naac/               # NAAC & IQAC accreditation documents
│   │   ├── apsconnect/         # Portal gateway ("Dive In" entry page)
│   │   ├── (auth)/             # login, register, forgot-password
│   │   ├── student/            # Student dashboard & academic modules
│   │   ├── faculty/            # Faculty dashboard & management tools
│   │   ├── admin/              # Admin control center
│   │   ├── alumni/             # Alumni network, mentorship & jobs
│   │   ├── cera/               # CERA assistant & timetable view
│   │   ├── clubs/              # Clubs & real-time chat workspace
│   │   └── api/                # Protected Next.js route handlers
│   ├── components/
│   │   ├── engineering/        # HeroOrbitVisual, SiteShell, FacultyCard
│   │   ├── layout/             # Navbar, ConditionalFooter
│   │   ├── ui/                 # Radix/shadcn primitives & DotMatrixAuthShell
│   │   └── ...                 # Role-specific feature components
│   ├── sections/               # Public landing page sections (scoped CSS)
│   ├── data/
│   │   └── aps-engineering.ts  # Official college, department, faculty & NAAC data
│   └── lib/
│       ├── server-auth.ts      # Centralized requireAuth() & RBAC helper
│       ├── pdf-generator.ts    # Escaping, URL/filename sanitization & Puppeteer renderer
│       ├── sanitize-html.ts    # Client HTML sanitizer for CERA rich responses
│       ├── cera/               # intent-engine.ts & sheets.ts
│       └── supabase*.ts/js     # Browser client, storage & DB utilities
├── supabase/migrations/        # Tracked database migrations
├── next.config.ts              # Security headers, CSP (Report-Only), image & PWA config
└── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ (20+ recommended)
- **npm**
- A **Supabase** project (Auth, PostgreSQL, Storage)

### 1. Install Dependencies
```bash
git clone https://github.com/iamthanushgowdap/APSConnect-CERA.git
cd APSConnect-CERA
npm install --legacy-peer-deps
```

### 2. Configure Environment Variables
Copy the example file and fill in your credentials:
```bash
cp env.example.txt .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
CERA_SHEET_ID=your_google_sheet_id
```

### 3. Run Locally
```bash
npm run dev
```
Open **http://localhost:3000** for the college website, or **http://localhost:3000/apsconnect** for the portal gateway.

### Available Scripts
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server with Turbopack on port `3000` |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |

---

## 🔒 Security

- **Server-Side Auth &amp; RBAC:** All API routes verify Supabase sessions and roles via `requireAuth()` (`src/lib/server-auth.ts`); `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only.
- **Route Guards:** `src/middleware.ts` enforces cookie-synced session and role access across `/admin/*`, `/faculty/*`, `/student/*`, and `/alumni/*`.
- **Database Protection:** Row-Level Security (RLS) is enabled on portal tables; passwords are managed exclusively by Supabase Auth (never stored in `user_profiles`).
- **XSS &amp; Header Hardening:** `sanitizeHtml()` sanitizes rich CERA cards; outbound links use `rel="noopener noreferrer"`; `next.config.ts` sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, `Content-Security-Policy-Report-Only`, and `Cache-Control: private, no-store, max-age=0` on `/api/*`.
- **PDF &amp; DOM Safety:** Resume export enforces ownership and escapes all fields; the hero 3D orbit builds DOM nodes safely without `innerHTML`.

---

## 📄 License

Proprietary — **APS College of Engineering** (Acharya Patashala Educational Trust, Bengaluru).

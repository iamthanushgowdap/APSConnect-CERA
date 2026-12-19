# APS Connect — Student Information Portal

Multi-role college portal built with **Next.js 15 (App Router)**, **Supabase** (Auth, PostgreSQL with RLS, Storage), **Tailwind CSS / Radix UI**, and **CERA** (AI assistant powered by Google Gemini 2.5 Flash).

## Quick Start

```bash
# Install dependencies
npm install --legacy-peer-deps

# Configure environment variables (see env.example.txt)
cp env.example.txt .env.local

# Run development server
npm run dev
```

Open http://localhost:3000.

### Scripts

- `npm run dev` — Start dev server (Turbopack)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Production build
- `npm run start` — Start production server

## Tech Stack

- **Frontend:** Next.js 15 + TypeScript + Tailwind CSS + Radix UI + PWA
- **Auth & Routing:** `@supabase/ssr` cookie-synced sessions + server-side `src/middleware.ts` role guards
- **Portal Database:** Supabase PostgreSQL (RLS enabled across all `public` tables)
- **CERA Assistant:** Google Sheets (`gviz/tq` JSON API) for zero-egress reads + local typo-tolerant intent & entity detection (`src/lib/cera/intent-engine.ts`) — **no external AI API key required**, with shared cache invalidation via `POST /api/cera/clear-cache` (admin/faculty)
- **PDF Generation:** Shared SSRF-safe Puppeteer helper (`src/lib/pdf-generator.ts`)

## User Roles

- **Students** — Dashboard, assignments, attendance, fees, timetable, study materials, fundraising, jobs, clubs, resume export
- **Faculty** — Attendance marking, assignments, study materials, posts, timetables, fee management, fundraising, reports
- **Admin** — User/faculty/branch/subject management, events, posts, fee management, system settings
- **Alumni** — Alumni directory, mentorship, job postings

## Project Layout

- `src/app/` — App Router pages and API routes
- `src/components/` — UI and feature components
- `src/lib/` — Shared helpers (`server-auth.ts`, `pdf-generator.ts`, `sanitize-html.ts`, `cera-cache.ts`, `supabase.js`, `supabase-utils.ts`)
- `supabase/migrations/` — Tracked database migrations
- `archive/` — Archived legacy SQL scripts and one-off utility scripts
- `docs/archive/` — Historical project guides and notes

## Security Notes

- Server API routes verify Supabase sessions & roles via `requireAuth()` (`src/lib/server-auth.ts`).
- Passwords are managed exclusively by Supabase Auth (`public.user_profiles.password` has been dropped).
- CERA HTML responses are sanitized with `sanitizeHtml()` (`src/lib/sanitize-html.ts`) before rendering.
- All `/api/*` routes default to `Cache-Control: private, no-store, max-age=0`.

## License

Proprietary — APS (Academy of Professional Studies)

# Implementation Plan: CookieGuard v1.0 SaaS MVP

## Architecture
- **Framework:** Next.js 15 App Router + TypeScript + Tailwind CSS v4
- **Core Domain (`src/lib/`):**
  - `types.ts` — Shared TypeScript interfaces for scans, cookies, trackers, plans, users, and analytics.
  - `plans.ts` — Pricing tier definitions (Free / Starter $9 / Agency $29), quota checks, feature gates.
  - `scanner.ts` — SSRF-safe URL validator, HTTP fetcher, `Set-Cookie` parser, 25+ tracker signature matcher, 10+ CMP detector, deterministic 0–100 GDPR scoring engine.
  - `report.ts` — Markdown compliance report generator and ready-to-paste Cookie Policy snippet generator.
  - `store.ts` — Persistence abstraction supporting Supabase PostgreSQL (when configured) and atomic local JSON storage (`.cookieguard-data/db.json`) for zero-config local runs.
  - `auth.ts` — Session cookie helper (HMAC-SHA256 signed) + Supabase Auth adapter.
  - `stripe.ts` — Stripe SDK wrapper for Checkout, Billing Portal, and webhook signature verification.
- **API Routes (`src/app/api/`):**
  - `POST /api/scan` — Run live GDPR audit (anonymous free preview or authenticated quota-tracked scan).
  - `GET /api/scans` & `DELETE /api/scans/[id]` — List/delete user's saved scans.
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` — Session management.
  - `POST /api/billing/checkout`, `POST /api/billing/portal`, `POST /api/webhooks/stripe` — Billing & webhooks.
  - `GET /api/badge/[domain]` — Dynamic SVG compliance badge.
  - `GET /api/analytics` — Usage & compliance metrics.
- **UI Pages (`src/app/`):**
  - `/` — Editorial SaaS landing page with interactive live URL scanner hero, real audit result card, how-it-works 3-lane diagram, pricing tiers, customer stories, and footer.
  - `/login` — Clean sign-in / sign-up + one-click demo workspace entry.
  - `/dashboard` — Authenticated workspace with live scanner, monitored sites, scan history table, compliance score trend, quota progress bar, report export (Markdown/JSON/Cookie Policy), embeddable badge snippet, and billing controls.
- **Infra & Quality:**
  - `supabase/migrations/001_initial_schema.sql` — Full Postgres schema with RLS policies.
  - `tests/*.test.ts` — Vitest unit tests covering SSRF guard, cookie parsing, tracker/CMP detection, scoring, quotas, and report generation.
  - `Dockerfile` + `.github/workflows/ci.yml` + `.env.example`.

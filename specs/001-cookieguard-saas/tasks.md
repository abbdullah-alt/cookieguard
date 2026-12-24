# Tasks: CookieGuard v1.0 SaaS MVP

- [x] T001 Initialize Next.js 15 + TypeScript + Tailwind CSS v4 + Vitest project config & `.env.example`
- [x] T002 Create Supabase PostgreSQL schema & RLS migration (`supabase/migrations/001_initial_schema.sql`)
- [x] T003 Implement domain types (`src/lib/types.ts`) and SaaS plan tiers/quotas (`src/lib/plans.ts`)
- [x] T004 Implement SSRF-safe GDPR cookie, tracker, and CMP scanner (`src/lib/scanner.ts`)
- [x] T005 Implement Markdown report & Cookie Policy snippet generator (`src/lib/report.ts`)
- [x] T006 Implement storage layer, signed session auth, and Stripe billing adapter (`src/lib/store.ts`, `src/lib/auth.ts`, `src/lib/stripe.ts`)
- [x] T007 Implement API routes (`/api/scan`, `/api/scans`, `/api/auth/*`, `/api/billing/*`, `/api/webhooks/stripe`, `/api/badge/[domain]`, `/api/analytics`)
- [x] T008 Build marketing landing page with interactive live scanner hero, pricing, and testimonials (`src/app/page.tsx` + components)
- [x] T009 Build authentication page (`/login`) and authenticated SaaS dashboard (`/dashboard`)
- [x] T010 Write Vitest unit test suite (`tests/scanner.test.ts`, `tests/plans.test.ts`, `tests/report.test.ts`)
- [x] T011 Add Dockerfile, GitHub Actions CI workflow, and comprehensive `README.md` with Playwright screenshots
- [x] T012 Verify `typecheck`, `vitest`, `next build`, and live Playwright UI checks; push atomic commits

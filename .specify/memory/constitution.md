# CookieGuard Engineering Constitution

## 1. Mission & Product Scope
CookieGuard is a focused Niche SaaS for small e-commerce stores (Shopify, WooCommerce, indie storefronts) that audits live URLs for GDPR/ePrivacy pre-consent cookies, third-party trackers, missing consent banners, and cookie security flags.

## 2. Non-Negotiable Technical Principles
- **Stack:** Next.js 15 (App Router), React 19, TypeScript (strict mode), Tailwind CSS v4, Supabase (Auth + PostgreSQL RLS), Stripe (Checkout, Billing Portal, Webhooks), Vitest.
- **Zero-Key Local Readiness:** Every core user journey (live URL scan, sign-in/sign-up, saved site monitoring, quota enforcement, plan upgrade, compliance badge, report export) MUST work out of the box locally with deterministic file-backed demo storage when Supabase/Stripe env vars are omitted, and seamlessly switch to live Supabase + Stripe when env vars are provided.
- **Security First:**
  - Strict SSRF protection on the live URL scanner: only `http:` and `https:` schemes allowed; reject `localhost`, `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, IPv6 loopback/link-local, and `.local`/`.internal` hostnames.
  - Strict timeout (10s) and response size cap (2 MB) on outbound fetches.
  - Stripe webhook signature verification via `stripe.webhooks.constructEvent` whenever `STRIPE_WEBHOOK_SECRET` is configured.
  - Supabase Row Level Security (RLS) on every user-owned table.
- **Deterministic Compliance Scoring:** Scoring (0–100) and tracker/CMP detection MUST be pure, deterministic, and covered by unit tests.
- **Design & UX Standards:** Anti-slop, high-craft SaaS UI — crisp typography, clear visual hierarchy, live interactive product UI in the hero, transparent pricing, zero console errors, responsive across desktop and mobile.
- **Verification Gate:** `npm run typecheck`, `npm test`, and `npm run build` MUST all pass before any commit or push, and CI MUST stay green on `main`.

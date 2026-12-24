# CookieGuard — Automated GDPR Cookie & Tracker Compliance SaaS

[![CI](https://github.com/abbdullah-alt/cookieguard/actions/workflows/ci.yml/badge.svg)](https://github.com/abbdullah-alt/cookieguard/actions/workflows/ci.yml)
![Next.js 15](https://img.shields.io/badge/Next.js-15-0F172A?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Subscriptions-635BFF?logo=stripe&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_RLS-059669?logo=supabase&logoColor=white)

**CookieGuard** is a focused Niche SaaS for small e-commerce stores (Shopify, WooCommerce, and indie storefronts) that audits live URLs in under 2 seconds for pre-consent cookies, rogue marketing pixels, missing consent banners, and GDPR/ePrivacy compliance gaps.

![CookieGuard Landing Page & Live Scanner](./docs/screenshots/landing.png)

## Why CookieGuard?

Small e-commerce teams routinely install Google Analytics (GA4), Meta Pixel, TikTok Pixel, Hotjar, and Klaviyo without realizing those scripts fire and set non-essential cookies *before* a visitor clicks Accept. Enterprise CMP platforms cost $300–$500/month and require legal teams to configure. CookieGuard gives indie store owners and agencies instant visibility at **$9–$29/mo**.

![CookieGuard Authenticated SaaS Dashboard](./docs/screenshots/dashboard.png)

## Key Features

- **Live SSRF-Safe GDPR Scanner (`POST /api/scan`):**
  - Blocks loopback, private IPv4/IPv6, and `.local`/`.internal` targets (including redirect re-validation).
  - Parses every HTTP `Set-Cookie` header for `Secure`, `HttpOnly`, `SameSite`, and >13-month (395-day) ePrivacy retention limits.
  - Detects **20+ e-commerce & analytics trackers** (GA4, GTM, Meta Pixel, TikTok Pixel, Google Ads, Hotjar, Clarity, Klaviyo, HubSpot, Pinterest, LinkedIn, Snap, Segment, Mixpanel, PostHog, Intercom, Crisp, Criteo, FullStory, Amplitude).
  - Detects **10+ Consent Management Platforms** (OneTrust, Cookiebot, CookieYes, Complianz, Iubenda, Termly, Osano, Pandectes, Shopify Privacy, custom banners).
  - Computes a deterministic **0–100 Compliance Score & A–F Grade** with remediation steps.
- **Auto-Generated Compliance Artifacts:**
  - Tailored **Cookie Policy snippet** ready to paste into your storefront footer.
  - One-click **Markdown (`.md`)** and **JSON (`.json`)** audit report exports.
  - **Live Embeddable SVG Badge (`GET /api/badge/[domain]`)** reflecting the latest compliance score.
- **Full SaaS Infrastructure:**
  - **Plans & Quota Enforcement:** Free (3 scans/mo, 1 store), Starter ($9/mo, 50 scans/mo, 5 stores), Agency ($29/mo, unlimited scans, 25 stores).
  - **Stripe Subscriptions & Webhooks:** Checkout Session creation, Billing Portal, and HMAC-verified webhook handler (`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`).
  - **Supabase PostgreSQL + RLS:** Production migration in [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) with Row Level Security on all user tables.
  - **Zero-Config Local Demo Mode:** Works immediately out of the box locally with HMAC-signed session cookies, seeded demo storefront data, and local test-mode plan switching when Supabase/Stripe keys are omitted.

## Architecture

```mermaid
flowchart LR
  U[Store Owner Browser] --> LP[Next.js 15 App Router UI]
  LP --> API[Route Handlers /api/*]
  API --> SCAN[SSRF-Safe Scanner Engine]
  SCAN --> EXT[Target Storefront HTTP/HTML]
  API --> DB[(Supabase Postgres RLS / Local Store)]
  API --> STRIPE[Stripe Checkout & Webhooks]
  API --> BADGE[Dynamic SVG Badge /api/badge/:domain]
```

## Quick Start

```bash
git clone https://github.com/abbdullah-alt/cookieguard.git
cd cookieguard
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):
1. Run an instant live GDPR scan on any URL directly from the landing page hero.
2. Click **Try Demo Workspace** (or visit `/login`) to enter the pre-seeded workspace (`Nordic Roast Co.`), inspect historical audits, copy embeddable badges, export reports, and test plan upgrades.

### Docker

```bash
docker build -t cookieguard .
docker run -p 3000:3000 cookieguard
```

### Tests & Verification

```bash
npm run typecheck
npm test
npm run build
```

## License

MIT

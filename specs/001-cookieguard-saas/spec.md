# Feature Specification: CookieGuard v1.0 SaaS MVP

## Problem Statement
Small e-commerce store owners routinely install Google Analytics, Meta Pixel, TikTok Pixel, Hotjar, and Klaviyo without realizing these scripts fire and drop tracking cookies before visitor consent — exposing them to GDPR/ePrivacy fines and broken trust. Enterprise compliance platforms (OneTrust, Cookiebot Enterprise) are complex and expensive.

## User Stories
1. **Instant Free Audit (Visitor):** As a store owner, I can paste my store URL on the landing page and get an instant GDPR cookie & tracker audit (0–100 score, grade, detected trackers, cookie flag checks, consent banner check, and copy-paste remediation).
2. **Account & Monitoring Dashboard (User):** As a registered user, I can sign in, view my scan history, monitor multiple store domains, track compliance trends, and see my monthly scan quota and retention analytics.
3. **Subscription Billing (Customer):** As a user hitting the Free tier limit (3 scans/mo, 1 site), I can upgrade to Starter ($9/mo) or Agency ($29/mo) via Stripe Checkout, manage my subscription in the Billing Portal, and immediately unlock higher quotas.
4. **Reports & Compliance Badge (Customer):** As a store owner, I can export a Markdown or JSON compliance report, copy an auto-generated Cookie Policy snippet, and embed a live SVG compliance badge (`/api/badge/[domain]`) on my storefront.

## Functional Requirements
- **FR-1 Live Scanner (`POST /api/scan`):** Validates URL (with SSRF guard), fetches target page, inspects `Set-Cookie` headers, detects 25+ known trackers across Analytics/Marketing/Session-Replay/Chat categories, detects 10+ CMP consent banners, checks privacy/cookie policy links, computes a 0–100 score and A–F grade, and persists the scan if authenticated.
- **FR-2 Quota Enforcement:** Free (3 scans/mo, 1 site), Starter ($9/mo, 50 scans/mo, 5 sites), Agency ($29/mo, unlimited scans, 25 sites). Exceeding quota returns HTTP 402 with upgrade prompt.
- **FR-3 Auth (`/api/auth/*`, `/login`):** Supports Supabase Auth when configured, with automatic cookie-signed local demo auth fallback for zero-config local evaluation.
- **FR-4 Stripe Billing (`/api/billing/checkout`, `/api/billing/portal`, `/api/webhooks/stripe`):** Creates Stripe Checkout & Billing Portal sessions; processes subscription lifecycle webhooks; supports one-click demo tier switching when Stripe keys are absent.
- **FR-5 Embeddable Badge (`GET /api/badge/[domain]`):** Returns a cacheable SVG badge showing the latest compliance score and color-coded status.
- **FR-6 Analytics (`/api/analytics`):** Tracks scan volume, average compliance score, top detected trackers, and active retention metrics.

## Non-Goals (v1.0)
- Full headless browser JS execution per scan (deferred to v1.1 worker queue; v1.0 performs fast sub-second HTTP header + HTML/script static + signature analysis).
- Automated DNS/Shopify theme injection.

## Acceptance Criteria
- [ ] Live scanner accurately parses `Set-Cookie` attributes, detects trackers & CMP banners, and blocks SSRF targets (unit tested).
- [ ] Plan quotas and report generators are deterministic and unit tested.
- [ ] Landing page, Pricing, Login, and Dashboard render cleanly with zero console errors in Playwright.
- [ ] `npm run typecheck`, `npm test`, and `npm run build` all pass cleanly.

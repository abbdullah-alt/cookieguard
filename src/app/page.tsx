import Link from "next/link";
import {
  Activity,
  BadgeCheck,
  Check,
  Cookie,
  FileCode2,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_LIST } from "@/lib/plans";
import { Navbar } from "@/components/Navbar";
import { LiveScannerHero } from "@/components/LiveScannerHero";

const STEPS = [
  {
    icon: Cookie,
    step: "01",
    title: "Inspect Initial HTTP Cookies",
    description:
      "CookieGuard fetches your storefront without accepting any banner, parsing every Set-Cookie header for Secure, HttpOnly, SameSite, and >13-month retention violations.",
  },
  {
    icon: Radar,
    step: "02",
    title: "Detect 20+ Pixels & Consent Banners",
    description:
      "Matches GA4, Meta Pixel, TikTok Pixel, Hotjar, Klaviyo, and Clarity against 10+ CMPs (CookieYes, Cookiebot, OneTrust, Shopify Privacy) to flag pre-consent leaks.",
  },
  {
    icon: FileCode2,
    step: "03",
    title: "Export Reports & Embed Badge",
    description:
      "Generate a deterministic 0–100 GDPR score, copy a tailored Cookie Policy snippet, download Markdown/JSON audits, and embed a live SVG trust badge.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "We installed Klaviyo and Meta Pixel on our Shopify theme and had no idea both fired before visitors clicked Accept. CookieGuard flagged it in two seconds.",
    author: "Maren Lindqvist",
    role: "Founder, Nordic Roast Co. (nordicroast.example)",
    metric: "Score 54 → 92",
  },
  {
    quote:
      "Our agency audits 15 WooCommerce stores every month. Having Markdown reports and live SVG compliance badges in one $29 workspace replaced three manual checklists.",
    author: "Tomasz Kowalski",
    role: "Lead Engineer, Baltic Commerce Studio (balticstudio.example)",
    metric: "15 stores monitored",
  },
  {
    quote:
      "Enterprise CMP suites quoted us $400/month just for monitoring. CookieGuard Starter gives us the exact cookie and pixel visibility we need for $9.",
    author: "Claire Beaumont",
    role: "Operations, Lumen Ceramics (lumen-ceramics.example)",
    metric: "Zero pre-consent leaks",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Navbar authenticated={Boolean(user)} />

      <main>
        <LiveScannerHero />

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-slate-200/80 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Diagnostic Pipeline
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                Built for small e-commerce teams, not legal departments.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Every scan runs deterministic cookie, tracker, and consent-banner checks so you know
                exactly what fires on first page load.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="group rounded-2xl border border-slate-200 bg-[#fafaf9] p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Simple Pricing
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                Start free. Upgrade when you monitor multiple stores.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Powered by Stripe subscriptions. Cancel or switch tiers anytime with zero lock-in.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {PLAN_LIST.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-2xl border p-7 transition-all hover:-translate-y-0.5 ${
                    plan.highlighted
                      ? "border-emerald-600 bg-white shadow-md ring-1 ring-emerald-600/15"
                      : "border-slate-200 bg-white shadow-xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-slate-950">{plan.name}</h3>
                      {plan.highlighted && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{plan.tagline}</p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="font-mono text-4xl font-extrabold text-slate-950">
                        ${plan.priceMonthly}
                      </span>
                      <span className="text-sm text-slate-500">/month</span>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm text-slate-700">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={user ? `/dashboard?upgrade=${plan.id}` : `/login?plan=${plan.id}`}
                    className={`mt-8 block w-full rounded-xl px-4 py-3 text-center text-sm font-semibold transition-all active:scale-[0.98] ${
                      plan.highlighted
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "border border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {plan.ctaLabel}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section
          id="customers"
          className="border-t border-slate-200/80 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Store Owners &amp; Agencies
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                  Trusted by independent storefronts.
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#fafaf9] px-4 py-2 text-xs font-medium text-slate-700">
                <Activity className="h-4 w-4 text-emerald-600" />
                Live SVG trust badge included on Starter &amp; Agency
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.author}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#fafaf9] p-6"
                >
                  <blockquote className="text-sm leading-relaxed text-slate-700">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
                    <div>
                      <div className="text-sm font-bold text-slate-950">{item.author}</div>
                      <div className="text-xs text-slate-500">{item.role}</div>
                    </div>
                    <span className="shrink-0 rounded-md bg-emerald-100 px-2 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                      {item.metric}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-950 py-12 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <span className="text-base font-bold">CookieGuard</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Automated GDPR cookie &amp; tracker compliance for e-commerce stores.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-300">
              <BadgeCheck className="h-4 w-4 text-emerald-400" />
              <span>GDPR 2026 Ready</span>
            </div>
            <Link href="/login" className="hover:text-white">
              Sign In
            </Link>
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <a href="mailto:support@cookieguard.example" className="hover:text-white">
              support@cookieguard.example
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

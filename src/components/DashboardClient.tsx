"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Copy,
  CreditCard,
  Globe,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { PLAN_LIST, getPlan } from "@/lib/plans";
import { generateCookiePolicySnippet, generateMarkdownReport } from "@/lib/report";
import type {
  AnalyticsSummary,
  MonitoredSite,
  PlanId,
  ScanResult,
  UserProfile,
} from "@/lib/types";
import { AuditResultCard } from "./AuditResultCard";

interface DashboardClientProps {
  initialUser: UserProfile;
  initialScans: ScanResult[];
  initialSites: MonitoredSite[];
  initialAnalytics: AnalyticsSummary;
}

export function DashboardClient({
  initialUser,
  initialScans,
  initialSites,
  initialAnalytics,
}: DashboardClientProps) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [scans, setScans] = useState(initialScans);
  const [sites, setSites] = useState(initialSites);
  const [analytics, setAnalytics] = useState(initialAnalytics);

  const [scanUrl, setScanUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [selectedScan, setSelectedScan] = useState<ScanResult | null>(
    initialScans[0] ?? null
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [billingLoading, setBillingLoading] = useState<PlanId | null>(null);
  const [copiedDomain, setCopiedDomain] = useState<string | null>(null);

  const plan = getPlan(user.plan);
  const quotaPct =
    analytics.scansLimit === null
      ? 15
      : Math.min(100, Math.round((analytics.scansThisMonth / analytics.scansLimit) * 100));

  async function refreshWorkspace() {
    const res = await fetch("/api/scans");
    if (!res.ok) return;
    const data = await res.json();
    setUser(data.user);
    setScans(data.scans);
    setSites(data.sites);
    setAnalytics(data.analytics);
  }

  async function handleRunScan(targetUrl?: string) {
    const urlToScan = (targetUrl ?? scanUrl).trim();
    if (!urlToScan) return;
    setScanning(true);
    setError(null);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlToScan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Scan failed.");
      } else {
        setSelectedScan(data.scan);
        setScanUrl("");
        setStatusMessage(`Audited ${data.scan.domain} — Score ${data.scan.score}/100 (Grade ${data.scan.grade}).`);
        await refreshWorkspace();
      }
    } catch {
      setError("Network error while running scan.");
    } finally {
      setScanning(false);
    }
  }

  async function handleDeleteScan(scanId: string) {
    const res = await fetch(`/api/scans/${scanId}`, { method: "DELETE" });
    if (res.ok) {
      if (selectedScan?.id === scanId) {
        setSelectedScan(null);
      }
      await refreshWorkspace();
    }
  }

  async function handleChangePlan(targetPlan: PlanId) {
    setBillingLoading(targetPlan);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: targetPlan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update subscription.");
        return;
      }
      if (data.mode === "stripe" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.user) {
        setUser(data.user);
      }
      setStatusMessage(data.message || `Plan updated to ${targetPlan}.`);
      await refreshWorkspace();
    } finally {
      setBillingLoading(null);
    }
  }

  async function handleOpenPortal() {
    const res = await fetch("/api/billing/portal", { method: "POST" });
    const data = await res.json();
    if (data.mode === "stripe" && data.portalUrl) {
      window.location.href = data.portalUrl;
      return;
    }
    setStatusMessage(data.message || "Billing portal ready.");
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function copyBadgeSnippet(domain: string) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://cookieguard.dev";
    const snippet = `![CookieGuard GDPR](${origin}/api/badge/${encodeURIComponent(domain)})`;
    navigator.clipboard.writeText(snippet);
    setCopiedDomain(domain);
    setTimeout(() => setCopiedDomain(null), 1800);
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-slate-950">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <span className="text-base font-bold tracking-tight">CookieGuard</span>
            </Link>
            <span className="hidden rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-800 sm:inline-block">
              {plan.name} Plan
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <div className="text-xs font-semibold text-slate-900">{user.fullName}</div>
              <div className="text-[11px] text-slate-500">{user.email}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        {/* Notifications */}
        {statusMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {statusMessage}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* KPI Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold text-slate-500">Avg. Compliance Score</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-slate-950">
                {analytics.averageScore}
              </span>
              <span className="text-xs text-slate-500">/ 100</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold text-slate-500">Monitored Stores</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-slate-950">
                {analytics.monitoredSitesCount}
              </span>
              <span className="text-xs text-slate-500">/ {analytics.maxSites} allowed</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Monthly Scans</span>
              <span className="font-mono text-slate-700">
                {analytics.scansThisMonth} / {analytics.scansLimit ?? "∞"}
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              {analytics.totalScans} total lifetime audits
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold text-slate-500">GDPR Ready Stores (80+)</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-emerald-700">
                {analytics.compliantSitesCount}
              </span>
              <span className="text-xs text-slate-500">
                of {analytics.monitoredSitesCount} stores
              </span>
            </div>
          </div>
        </section>

        {/* New Scan Bar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-950">Run New Storefront Audit</h2>
              <p className="text-xs text-slate-500">
                Audits live cookies, third-party trackers, and consent banners and saves results to your workspace.
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleRunScan();
            }}
            className="mt-4 flex flex-col gap-2.5 sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-[#fafaf9] px-3.5">
              <Globe className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={scanUrl}
                onChange={(e) => setScanUrl(e.target.value)}
                placeholder="https://yourstore.com"
                className="w-full bg-transparent py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={scanning}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-700 disabled:opacity-60"
            >
              {scanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                "Audit Storefront"
              )}
            </button>
          </form>
        </section>

        {/* Monitored Sites + Analytics */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950">Monitored Storefronts</h2>
              <span className="text-xs text-slate-500">{sites.length} active</span>
            </div>

            {sites.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No stores audited yet. Enter a URL above to start monitoring.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2.5 font-semibold">Domain</th>
                      <th className="pb-2.5 font-semibold">Score</th>
                      <th className="pb-2.5 font-semibold">Live Badge</th>
                      <th className="pb-2.5 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sites.map((site) => (
                      <tr key={site.id}>
                        <td className="py-3 font-mono font-semibold text-slate-900">
                          {site.domain}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono font-semibold ${
                              site.lastScore >= 85
                                ? "bg-emerald-100 text-emerald-800"
                                : site.lastScore >= 65
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {site.lastScore}/100 ({site.lastGrade})
                          </span>
                        </td>
                        <td className="py-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/api/badge/${encodeURIComponent(site.domain)}`}
                            alt={`CookieGuard GDPR badge for ${site.domain}`}
                            className="h-5"
                          />
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyBadgeSnippet(site.domain)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              <Copy className="h-3 w-3" />
                              {copiedDomain === site.domain ? "Copied" : "Badge"}
                            </button>
                            <button
                              type="button"
                              disabled={scanning}
                              onClick={() => void handleRunScan(site.url)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Re-scan
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Tracker Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-950">Top Detected Trackers</h2>
            </div>
            {analytics.topTrackers.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">
                No third-party trackers recorded across your scans yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {analytics.topTrackers.map((t) => (
                  <li key={t.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">{t.name}</span>
                      <span className="font-mono text-slate-500">{t.count}x</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-slate-900"
                        style={{
                          width: `${Math.min(100, (t.count / Math.max(1, analytics.totalScans)) * 100)}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Selected Scan Inspector */}
        {selectedScan && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-950">
                Audit Inspector — {selectedScan.domain}
              </h2>
            </div>
            <AuditResultCard
              scan={selectedScan}
              markdownReport={generateMarkdownReport(selectedScan)}
              cookiePolicySnippet={generateCookiePolicySnippet(selectedScan)}
            />
          </section>
        )}

        {/* Scan History */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-950">Recent Audit History</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 font-semibold">Domain</th>
                  <th className="pb-2.5 font-semibold">Score</th>
                  <th className="pb-2.5 font-semibold">CMP</th>
                  <th className="pb-2.5 font-semibold">Trackers</th>
                  <th className="pb-2.5 font-semibold">Date</th>
                  <th className="pb-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scans.map((scan) => (
                  <tr
                    key={scan.id}
                    className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                      selectedScan?.id === scan.id ? "bg-emerald-50/50" : ""
                    }`}
                    onClick={() => setSelectedScan(scan)}
                  >
                    <td className="py-3 font-mono font-semibold text-slate-900">
                      {scan.domain}
                    </td>
                    <td className="py-3 font-mono font-semibold">
                      {scan.score}/100 ({scan.grade})
                    </td>
                    <td className="py-3 text-slate-600">{scan.cmpProvider ?? "None"}</td>
                    <td className="py-3 text-slate-600">{scan.trackers.length}</td>
                    <td className="py-3 font-mono text-slate-500">
                      {scan.createdAt.slice(0, 10)}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDeleteScan(scan.id);
                        }}
                        aria-label={`Delete scan for ${scan.domain}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Subscription & Billing */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <CreditCard className="h-4.5 w-4.5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-950">
                  Subscription &amp; Stripe Billing
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Current tier: <strong className="text-slate-900">{plan.name}</strong> ($
                {plan.priceMonthly}/mo). Switch tiers anytime via Stripe Checkout (or instant test
                mode locally).
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleOpenPortal()}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              Manage in Stripe Portal
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {PLAN_LIST.map((p) => {
              const isCurrent = p.id === user.plan;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-4 ${
                    isCurrent
                      ? "border-emerald-600 bg-emerald-50/40"
                      : "border-slate-200 bg-[#fafaf9]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-950">{p.name}</span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      ${p.priceMonthly}/mo
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {p.scansPerMonth === null ? "Unlimited" : p.scansPerMonth} scans/mo •{" "}
                    {p.maxSites} stores
                  </p>
                  <button
                    type="button"
                    disabled={isCurrent || billingLoading !== null}
                    onClick={() => void handleChangePlan(p.id)}
                    className={`mt-4 w-full rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                      isCurrent
                        ? "bg-emerald-600/15 text-emerald-800"
                        : "bg-slate-950 text-white hover:bg-slate-800"
                    } disabled:opacity-70`}
                  >
                    {billingLoading === p.id
                      ? "Updating..."
                      : isCurrent
                        ? "Current Plan"
                        : `Switch to ${p.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Cookie,
  Download,
  FileText,
  Lock,
  Radio,
  ShieldAlert,
} from "lucide-react";
import type { ScanResult } from "@/lib/types";

interface AuditResultCardProps {
  scan: ScanResult;
  markdownReport?: string;
  cookiePolicySnippet?: string;
}

function getScoreColors(score: number) {
  if (score >= 85) {
    return {
      ring: "border-emerald-600 text-emerald-700 bg-emerald-50",
      badge: "bg-emerald-100 text-emerald-800",
      label: "GDPR Ready",
    };
  }
  if (score >= 65) {
    return {
      ring: "border-amber-500 text-amber-700 bg-amber-50",
      badge: "bg-amber-100 text-amber-800",
      label: "Needs Attention",
    };
  }
  return {
    ring: "border-rose-600 text-rose-700 bg-rose-50",
    badge: "bg-rose-100 text-rose-800",
    label: "High Risk",
  };
}

function severityStyle(severity: string) {
  switch (severity) {
    case "critical":
      return "border-rose-200 bg-rose-50/70 text-rose-900";
    case "high":
      return "border-amber-200 bg-amber-50/70 text-amber-900";
    case "medium":
      return "border-sky-200 bg-sky-50/60 text-slate-900";
    default:
      return "border-slate-200 bg-slate-50 text-slate-800";
  }
}

export function AuditResultCard({
  scan,
  markdownReport,
  cookiePolicySnippet,
}: AuditResultCardProps) {
  const [activeTab, setActiveTab] = useState<"issues" | "trackers" | "cookies" | "policy">(
    "issues"
  );
  const [copied, setCopied] = useState(false);
  const colors = getScoreColors(scan.score);

  function handleCopyPolicy() {
    if (!cookiePolicySnippet) return;
    navigator.clipboard.writeText(cookiePolicySnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownload(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 bg-slate-50/70 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 font-mono ${colors.ring}`}
          >
            <span className="text-xl font-bold leading-none">{scan.score}</span>
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider">
              Grade {scan.grade}
            </span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-base font-bold text-slate-900">
                {scan.domain}
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors.badge}`}
              >
                {colors.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              HTTP {scan.httpStatus} • Audited in {scan.durationMs}ms •{" "}
              {scan.trackers.length} tracker(s) • {scan.cookies.length} initial cookie(s)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {markdownReport && (
            <button
              type="button"
              onClick={() =>
                handleDownload(
                  markdownReport,
                  `cookieguard-${scan.domain}.md`,
                  "text/markdown"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              Export .md
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              handleDownload(
                JSON.stringify(scan, null, 2),
                `cookieguard-${scan.domain}.json`,
                "application/json"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" />
            Export .json
          </button>
        </div>
      </div>

      {/* Signal Pills */}
      <div className="grid grid-cols-2 gap-3 border-b border-slate-200 px-6 py-4 sm:grid-cols-4">
        <div className="flex items-center gap-2 text-xs">
          <Lock
            className={`h-4 w-4 ${scan.usesHttps ? "text-emerald-600" : "text-rose-600"}`}
          />
          <span className="font-medium text-slate-700">
            HTTPS: {scan.usesHttps ? "Enabled" : "Missing"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Radio
            className={`h-4 w-4 ${scan.hasConsentBanner ? "text-emerald-600" : "text-rose-600"}`}
          />
          <span className="truncate font-medium text-slate-700">
            CMP: {scan.cmpProvider ?? "None found"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <FileText
            className={`h-4 w-4 ${scan.hasPrivacyPolicy ? "text-emerald-600" : "text-amber-600"}`}
          />
          <span className="font-medium text-slate-700">
            Privacy Policy: {scan.hasPrivacyPolicy ? "Found" : "Missing"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Cookie
            className={`h-4 w-4 ${scan.hasCookiePolicy ? "text-emerald-600" : "text-slate-400"}`}
          />
          <span className="font-medium text-slate-700">
            Cookie Policy: {scan.hasCookiePolicy ? "Found" : "Missing"}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 px-6 pt-3">
        {(
          [
            { id: "issues", label: `Findings (${scan.issues.length})` },
            { id: "trackers", label: `Trackers (${scan.trackers.length})` },
            { id: "cookies", label: `Cookies (${scan.cookies.length})` },
            ...(cookiePolicySnippet ? [{ id: "policy", label: "Cookie Policy Snippet" }] : []),
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === "issues" && (
          <div className="space-y-3">
            {scan.issues.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  No GDPR cookie or pre-consent tracker violations detected on initial load.
                </span>
              </div>
            ) : (
              scan.issues.map((issue) => (
                <div
                  key={issue.id}
                  className={`rounded-xl border p-4 ${severityStyle(issue.severity)}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {issue.severity === "critical" ? (
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                      )}
                      <span className="text-sm font-semibold">{issue.title}</span>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/80 px-2 py-0.5 font-mono text-xs font-semibold">
                      -{issue.pointsDeducted} pts
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                    {issue.description}
                  </p>
                  <p className="mt-2 text-xs font-medium">
                    Fix: <span className="font-normal">{issue.remediation}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "trackers" && (
          <div>
            {scan.trackers.length === 0 ? (
              <p className="text-sm text-slate-500">
                No third-party marketing, analytics, or session-replay scripts detected in initial HTML.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2 font-semibold">Tracker</th>
                      <th className="pb-2 font-semibold">Vendor</th>
                      <th className="pb-2 font-semibold">Category</th>
                      <th className="pb-2 font-semibold">Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scan.trackers.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 font-semibold text-slate-900">{t.name}</td>
                        <td className="py-2.5 text-slate-600">{t.vendor}</td>
                        <td className="py-2.5">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700">
                            {t.category}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono text-[11px] text-slate-500">
                          {t.evidence}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "cookies" && (
          <div>
            {scan.cookies.length === 0 ? (
              <p className="text-sm text-slate-500">
                No <code className="font-mono text-xs">Set-Cookie</code> headers returned on the initial HTTP response.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2 font-semibold">Name</th>
                      <th className="pb-2 font-semibold">Category</th>
                      <th className="pb-2 font-semibold">Secure</th>
                      <th className="pb-2 font-semibold">HttpOnly</th>
                      <th className="pb-2 font-semibold">SameSite</th>
                      <th className="pb-2 font-semibold">Lifetime</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scan.cookies.map((c, i) => (
                      <tr key={`${c.name}-${i}`}>
                        <td className="py-2.5 font-mono font-semibold text-slate-900">
                          {c.name}
                        </td>
                        <td className="py-2.5 capitalize text-slate-700">{c.category}</td>
                        <td className="py-2.5">{c.secure ? "Yes" : "No"}</td>
                        <td className="py-2.5">{c.httpOnly ? "Yes" : "No"}</td>
                        <td className="py-2.5">{c.sameSite ?? "—"}</td>
                        <td className="py-2.5">
                          {c.maxAgeDays ? `${c.maxAgeDays}d` : "Session"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "policy" && cookiePolicySnippet && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Auto-generated Cookie Policy snippet tailored to the cookies and trackers found on{" "}
                <span className="font-mono font-semibold">{scan.domain}</span>.
              </p>
              <button
                type="button"
                onClick={handleCopyPolicy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copied" : "Copy Snippet"}
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
              {cookiePolicySnippet}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

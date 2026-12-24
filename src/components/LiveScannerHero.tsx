"use client";

import { useState } from "react";
import { ArrowRight, Globe, Loader2, ShieldCheck } from "lucide-react";
import type { ScanResult } from "@/lib/types";
import { AuditResultCard } from "./AuditResultCard";

const SAMPLE_URLS = ["example.com", "github.com", "shopify.com"];

export function LiveScannerHero() {
  const [url, setUrl] = useState("example.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    scan: ScanResult;
    markdownReport: string;
    cookiePolicySnippet: string;
  } | null>(null);

  async function runScan(targetUrl?: string) {
    const query = (targetUrl ?? url).trim();
    if (!query) return;
    setUrl(query);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to audit that URL.");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while running live scan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="scanner"
      className="mx-auto max-w-6xl px-6 pb-20 pt-14 sm:pt-20 animate-enter"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          GDPR &amp; ePrivacy Cookie Scanner for E-Commerce Stores
        </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
          Catch pre-consent cookies and rogue pixels in one scan.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Paste any Shopify, WooCommerce, or indie storefront URL. CookieGuard inspects HTTP{" "}
          <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-sm text-slate-800">
            Set-Cookie
          </code>{" "}
          headers, detects 20+ marketing &amp; analytics trackers, verifies consent banners, and
          generates a ready-to-paste Cookie Policy in under 2 seconds.
        </p>

        {/* Live Scan Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runScan();
          }}
          className="mx-auto mt-8 flex max-w-2xl flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row"
        >
          <div className="flex flex-1 items-center gap-2.5 px-3">
            <Globe className="h-4.5 w-4.5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourstore.com"
              aria-label="Storefront URL to audit"
              className="w-full bg-transparent py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Auditing...
              </>
            ) : (
              <>
                Run Free Audit
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
          <span>Try a live audit:</span>
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => void runScan(sample)}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-sm text-rose-800">
            {error}
          </div>
        )}
      </div>

      {/* Live Scan Output */}
      {result && (
        <div className="mx-auto mt-10 max-w-4xl animate-enter">
          <AuditResultCard
            scan={result.scan}
            markdownReport={result.markdownReport}
            cookiePolicySnippet={result.cookiePolicySnippet}
          />
        </div>
      )}
    </section>
  );
}

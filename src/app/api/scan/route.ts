import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { checkScanQuota, checkSiteQuota } from "@/lib/plans";
import { generateCookiePolicySnippet, generateMarkdownReport } from "@/lib/report";
import { normalizeAndValidateUrl, runLiveScan } from "@/lib/scanner";
import {
  getMonthlyScanCount,
  getUserMonitoredSites,
  saveScan,
} from "@/lib/store";

const scanRequestSchema = z.object({
  url: z.string().min(3, "Please enter a valid store URL."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = scanRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }

    const normalizedUrl = normalizeAndValidateUrl(parsed.data.url);
    const domain = normalizedUrl.hostname.replace(/^www\./i, "");
    const user = await getCurrentUser();

    if (user) {
      const usedThisMonth = getMonthlyScanCount(user.id);
      const scanQuota = checkScanQuota(user.plan, usedThisMonth);
      if (!scanQuota.allowed) {
        return NextResponse.json(
          { error: scanQuota.reason, code: "QUOTA_EXCEEDED" },
          { status: 402 }
        );
      }

      const sites = getUserMonitoredSites(user.id);
      const alreadyTracked = sites.some(
        (s) => s.domain.toLowerCase() === domain.toLowerCase()
      );
      const siteQuota = checkSiteQuota(user.plan, sites.length, alreadyTracked);
      if (!siteQuota.allowed) {
        return NextResponse.json(
          { error: siteQuota.reason, code: "SITE_LIMIT_EXCEEDED" },
          { status: 402 }
        );
      }
    }

    const scan = await runLiveScan(normalizedUrl.toString(), user?.id ?? null);
    if (user) {
      saveScan(scan);
    }

    return NextResponse.json({
      scan,
      markdownReport: generateMarkdownReport(scan),
      cookiePolicySnippet: generateCookiePolicySnippet(scan),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to complete GDPR scan.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

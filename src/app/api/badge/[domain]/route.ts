import { NextRequest, NextResponse } from "next/server";
import { getLatestScanForDomain } from "@/lib/store";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ domain: string }> }
) {
  const { domain } = await context.params;
  const cleanDomain = decodeURIComponent(domain).replace(/[^a-zA-Z0-9.-]/g, "");
  const scan = getLatestScanForDomain(cleanDomain);

  const label = "CookieGuard GDPR";
  const value = scan ? `${scan.score}/100 (${scan.grade})` : "Unscanned";
  const color = !scan
    ? "#64748B"
    : scan.score >= 85
      ? "#059669"
      : scan.score >= 65
        ? "#D97706"
        : "#DC2626";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="214" height="24" role="img" aria-label="${escapeXml(label)}: ${escapeXml(value)}">
  <rect width="124" height="24" rx="4" fill="#0F172A"/>
  <rect x="120" width="94" height="24" rx="4" fill="${color}"/>
  <rect x="120" width="6" height="24" fill="${color}"/>
  <g fill="#FFFFFF" text-anchor="middle" font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" font-size="11" font-weight="600">
    <text x="61" y="16">${escapeXml(label)}</text>
    <text x="167" y="16">${escapeXml(value)}</text>
  </g>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

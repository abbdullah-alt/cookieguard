import type { ScanResult } from "./types";

export function generateMarkdownReport(scan: ScanResult): string {
  const lines: string[] = [
    `# CookieGuard GDPR Compliance Report — ${scan.domain}`,
    "",
    `- **Audited URL:** ${scan.finalUrl}`,
    `- **Compliance Score:** **${scan.score}/100 (Grade ${scan.grade})**`,
    `- **Scanned At:** ${scan.createdAt}`,
    `- **HTTPS:** ${scan.usesHttps ? "Yes" : "No"}`,
    `- **Consent Banner (CMP):** ${scan.hasConsentBanner ? `Detected (${scan.cmpProvider})` : "Not detected"}`,
    `- **Privacy Policy Link:** ${scan.hasPrivacyPolicy ? "Detected" : "Missing"}`,
    `- **Cookie Policy Link:** ${scan.hasCookiePolicy ? "Detected" : "Missing"}`,
    "",
    `## Findings (${scan.issues.length})`,
    "",
  ];

  if (scan.issues.length === 0) {
    lines.push("No GDPR cookie or pre-consent tracker violations were detected.");
  } else {
    for (const issue of scan.issues) {
      lines.push(
        `### [${issue.severity.toUpperCase()}] ${issue.title} (-${issue.pointsDeducted} pts)`,
        issue.description,
        `> **Fix:** ${issue.remediation}`,
        ""
      );
    }
  }

  lines.push(`## Detected Third-Party Trackers (${scan.trackers.length})`, "");
  if (scan.trackers.length === 0) {
    lines.push("None detected in initial HTML.");
  } else {
    lines.push("| Tracker | Vendor | Category | Requires Consent |");
    lines.push("| :--- | :--- | :--- | :--- |");
    for (const t of scan.trackers) {
      lines.push(
        `| ${t.name} | ${t.vendor} | ${t.category} | ${t.requiresConsent ? "Yes" : "No"} |`
      );
    }
  }

  lines.push("", `## Initial HTTP Cookies (${scan.cookies.length})`, "");
  if (scan.cookies.length === 0) {
    lines.push("No `Set-Cookie` headers returned on initial request.");
  } else {
    lines.push("| Cookie | Category | Secure | HttpOnly | SameSite | Max-Age (days) |");
    lines.push("| :--- | :--- | :--- | :--- | :--- | :--- |");
    for (const c of scan.cookies) {
      lines.push(
        `| \`${c.name}\` | ${c.category} | ${c.secure ? "Yes" : "No"} | ${c.httpOnly ? "Yes" : "No"} | ${c.sameSite ?? "—"} | ${c.maxAgeDays ?? "Session"} |`
      );
    }
  }

  return lines.join("\n");
}

export function generateCookiePolicySnippet(scan: ScanResult): string {
  const trackerNames =
    scan.trackers.length > 0
      ? scan.trackers.map((t) => `- **${t.name}** (${t.vendor} — ${t.category})`).join("\n")
      : "- No third-party marketing or analytics trackers were detected on initial load.";

  const cookieLines =
    scan.cookies.length > 0
      ? scan.cookies
          .map(
            (c) =>
              `- \`${c.name}\` (${c.category}, retention: ${c.maxAgeDays ? `${c.maxAgeDays} days` : "session"})`
          )
          .join("\n")
      : "- Strictly necessary session cookies only.";

  return `## Cookie Policy for ${scan.domain}

Last updated: ${scan.createdAt.slice(0, 10)}

${scan.domain} uses cookies and similar technologies to operate our storefront, remember your shopping cart, and—only with your prior consent—measure performance and marketing effectiveness.

### Cookies Set on Initial Visit
${cookieLines}

### Third-Party Services
${trackerNames}

### Managing Your Preferences
You can accept, reject, or withdraw consent for non-essential cookies at any time using our cookie preferences banner${scan.cmpProvider ? ` (${scan.cmpProvider})` : ""} or through your browser settings.`;
}

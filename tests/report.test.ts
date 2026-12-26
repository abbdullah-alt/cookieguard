import { describe, expect, it } from "vitest";
import {
  generateCookiePolicySnippet,
  generateMarkdownReport,
} from "../src/lib/report";
import { analyzeHtmlAndHeaders } from "../src/lib/scanner";

describe("Compliance report & Cookie Policy generators", () => {
  it("generates Markdown audit report and tailored Cookie Policy snippet", () => {
    const scan = analyzeHtmlAndHeaders({
      url: "https://nordicroast.example",
      finalUrl: "https://nordicroast.example/",
      httpStatus: 200,
      setCookieHeaders: ["_ga=GA1.2.123; Path=/; Secure"],
      html: `<script src="https://www.googletagmanager.com/gtag/js?id=G-1234"></script><a href="/privacy">Privacy Policy</a>`,
      durationMs: 140,
    });

    const md = generateMarkdownReport(scan);
    expect(md).toContain("# CookieGuard GDPR Compliance Report — nordicroast.example");
    expect(md).toContain("Google Analytics (GA4 / gtag)");
    expect(md).toContain("`_ga`");

    const policy = generateCookiePolicySnippet(scan);
    expect(policy).toContain("## Cookie Policy for nordicroast.example");
    expect(policy).toContain("Google Analytics (GA4 / gtag)");
  });
});

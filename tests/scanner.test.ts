import { describe, expect, it } from "vitest";
import {
  analyzeHtmlAndHeaders,
  normalizeAndValidateUrl,
  parseSetCookieHeader,
} from "../src/lib/scanner";

describe("normalizeAndValidateUrl (SSRF Guard)", () => {
  it("normalizes bare domains to https", () => {
    const parsed = normalizeAndValidateUrl("nordicroast.com");
    expect(parsed.toString()).toBe("https://nordicroast.com/");
  });

  it("blocks localhost and private IPv4/IPv6 ranges", () => {
    const blocked = [
      "http://localhost:3000",
      "http://127.0.0.1/admin",
      "http://10.0.0.5/",
      "http://192.168.1.1/",
      "http://169.254.169.254/latest/meta-data",
      "http://172.16.0.1/",
      "http://internal.local/",
    ];
    for (const url of blocked) {
      expect(() => normalizeAndValidateUrl(url)).toThrow();
    }
  });

  it("rejects non-http schemes", () => {
    expect(() => normalizeAndValidateUrl("file:///etc/passwd")).toThrow();
    expect(() => normalizeAndValidateUrl("ftp://example.com")).toThrow();
  });
});

describe("parseSetCookieHeader", () => {
  it("parses security attributes and classifies marketing cookies", () => {
    const cookie = parseSetCookieHeader(
      "_fbp=fb.1.123456; Path=/; Max-Age=7776000; SameSite=Lax"
    );
    expect(cookie.name).toBe("_fbp");
    expect(cookie.category).toBe("marketing");
    expect(cookie.preConsentRisk).toBe(true);
    expect(cookie.secure).toBe(false);
    expect(cookie.sameSite).toBe("Lax");
    expect(cookie.maxAgeDays).toBe(90);
  });

  it("marks hardened session cookies as essential and non-risk", () => {
    const cookie = parseSetCookieHeader(
      "__Host-session=abc; Path=/; Secure; HttpOnly; SameSite=Strict"
    );
    expect(cookie.category).toBe("essential");
    expect(cookie.preConsentRisk).toBe(false);
    expect(cookie.secure).toBe(true);
    expect(cookie.httpOnly).toBe(true);
  });
});

describe("analyzeHtmlAndHeaders", () => {
  it("penalizes stores loading GA4 + Meta Pixel with no CMP and insecure tracking cookie", () => {
    const html = `
      <html>
        <head>
          <script src="https://www.googletagmanager.com/gtag/js?id=G-ABC123"></script>
          <script src="https://connect.facebook.net/en_US/fbevents.js"></script>
        </head>
        <body><h1>Shop</h1></body>
      </html>
    `;
    const result = analyzeHtmlAndHeaders({
      url: "https://shop.example",
      finalUrl: "https://shop.example/",
      httpStatus: 200,
      setCookieHeaders: ["_fbp=123; Path=/; Max-Age=40000000"],
      html,
      durationMs: 120,
    });

    expect(result.hasConsentBanner).toBe(false);
    expect(result.trackers.length).toBe(2);
    expect(result.score).toBeLessThan(60);
    expect(result.issues.some((i) => i.id === "trackers-without-cmp")).toBe(true);
    expect(result.issues.some((i) => i.id === "pre-consent-tracking-cookies")).toBe(true);
    expect(result.issues.some((i) => i.id === "excessive-cookie-lifetime")).toBe(true);
  });

  it("gives a high Grade A score to a clean HTTPS store with CMP and policies", () => {
    const html = `
      <html>
        <head><script src="https://cdn-cookieyes.com/client_data/abc/script.js"></script></head>
        <body>
          <footer>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/cookie-policy">Cookie Policy</a>
          </footer>
        </body>
      </html>
    `;
    const result = analyzeHtmlAndHeaders({
      url: "https://cleanstore.example",
      finalUrl: "https://cleanstore.example/",
      httpStatus: 200,
      setCookieHeaders: ["__Host-cart=1; Path=/; Secure; HttpOnly; SameSite=Lax"],
      html,
      durationMs: 85,
    });

    expect(result.hasConsentBanner).toBe(true);
    expect(result.cmpProvider).toBe("CookieYes");
    expect(result.score).toBe(100);
    expect(result.grade).toBe("A");
    expect(result.issues).toHaveLength(0);
  });
});

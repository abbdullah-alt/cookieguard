import crypto from "crypto";
import type {
  ComplianceIssue,
  DetectedCookie,
  DetectedTracker,
  ScanResult,
} from "./types";

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MB
const FETCH_TIMEOUT_MS = 10_000;

interface TrackerSignature {
  id: string;
  name: string;
  vendor: string;
  category: DetectedTracker["category"];
  patterns: RegExp[];
}

export const TRACKER_SIGNATURES: TrackerSignature[] = [
  {
    id: "ga4",
    name: "Google Analytics (GA4 / gtag)",
    vendor: "Google",
    category: "analytics",
    patterns: [
      /googletagmanager\.com\/gtag\/js/i,
      /google-analytics\.com\/(?:g\/collect|analytics\.js)/i,
      /gtag\(\s*['"]config['"]\s*,\s*['"]G-[A-Z0-9]+['"]/i,
    ],
  },
  {
    id: "gtm",
    name: "Google Tag Manager",
    vendor: "Google",
    category: "analytics",
    patterns: [/googletagmanager\.com\/gtm\.js/i, /GTM-[A-Z0-9]{5,}/],
  },
  {
    id: "meta-pixel",
    name: "Meta (Facebook) Pixel",
    vendor: "Meta",
    category: "marketing",
    patterns: [
      /connect\.facebook\.net\/[^"'\s]*fbevents\.js/i,
      /fbq\(\s*['"]init['"]/i,
    ],
  },
  {
    id: "tiktok-pixel",
    name: "TikTok Pixel",
    vendor: "ByteDance",
    category: "marketing",
    patterns: [/analytics\.tiktok\.com\/i18n\/pixel/i, /ttq\.load\(/i],
  },
  {
    id: "google-ads",
    name: "Google Ads Conversion",
    vendor: "Google",
    category: "marketing",
    patterns: [
      /googleadservices\.com\/pagead\/conversion/i,
      /gtag\(\s*['"]config['"]\s*,\s*['"]AW-[0-9]+['"]/i,
    ],
  },
  {
    id: "hotjar",
    name: "Hotjar Session Replay",
    vendor: "Contentsquare",
    category: "session-replay",
    patterns: [/static\.hotjar\.com\/c\/hotjar-/i, /_hjSettings/i],
  },
  {
    id: "clarity",
    name: "Microsoft Clarity",
    vendor: "Microsoft",
    category: "session-replay",
    patterns: [/clarity\.ms\/tag\//i],
  },
  {
    id: "klaviyo",
    name: "Klaviyo Onsite Tracking",
    vendor: "Klaviyo",
    category: "marketing",
    patterns: [/static\.klaviyo\.com\/onsite\/js/i, /_learnq/i],
  },
  {
    id: "hubspot",
    name: "HubSpot Tracking",
    vendor: "HubSpot",
    category: "marketing",
    patterns: [/js\.hs-scripts\.com\//i, /js\.hs-analytics\.net\//i],
  },
  {
    id: "pinterest-tag",
    name: "Pinterest Tag",
    vendor: "Pinterest",
    category: "marketing",
    patterns: [/s\.pinimg\.com\/ct\/core\.js/i, /pintrk\(\s*['"]load['"]/i],
  },
  {
    id: "linkedin-insight",
    name: "LinkedIn Insight Tag",
    vendor: "LinkedIn",
    category: "marketing",
    patterns: [/snap\.licdn\.com\/li\.lms-analytics\/insight\.min\.js/i],
  },
  {
    id: "snap-pixel",
    name: "Snapchat Pixel",
    vendor: "Snap",
    category: "marketing",
    patterns: [/sc-static\.net\/scevent\.min\.js/i, /snaptr\(\s*['"]init['"]/i],
  },
  {
    id: "segment",
    name: "Twilio Segment",
    vendor: "Twilio",
    category: "analytics",
    patterns: [/cdn\.segment\.com\/analytics\.js/i],
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    vendor: "Mixpanel",
    category: "analytics",
    patterns: [/cdn\.mxpnl\.com\/libs\/mixpanel/i, /mixpanel\.init\(/i],
  },
  {
    id: "posthog",
    name: "PostHog",
    vendor: "PostHog",
    category: "analytics",
    patterns: [/us\.i\.posthog\.com|eu\.i\.posthog\.com|posthog\.init\(/i],
  },
  {
    id: "intercom",
    name: "Intercom Messenger",
    vendor: "Intercom",
    category: "chat",
    patterns: [/widget\.intercom\.io\/widget/i],
  },
  {
    id: "crisp",
    name: "Crisp Live Chat",
    vendor: "Crisp",
    category: "chat",
    patterns: [/client\.crisp\.chat\/l\.js/i],
  },
  {
    id: "criteo",
    name: "Criteo Retargeting",
    vendor: "Criteo",
    category: "marketing",
    patterns: [/static\.criteo\.net\/js\/ld\/ld\.js/i],
  },
  {
    id: "fullstory",
    name: "FullStory",
    vendor: "FullStory",
    category: "session-replay",
    patterns: [/edge\.fullstory\.com\/s\/fs\.js/i],
  },
  {
    id: "amplitude",
    name: "Amplitude Analytics",
    vendor: "Amplitude",
    category: "analytics",
    patterns: [/cdn\.amplitude\.com\/libs\/amplitude/i],
  },
];

interface CmpSignature {
  name: string;
  patterns: RegExp[];
}

export const CMP_SIGNATURES: CmpSignature[] = [
  { name: "OneTrust", patterns: [/cdn\.cookielaw\.org/i, /onetrust/i] },
  { name: "Cookiebot", patterns: [/consent\.cookiebot\.com/i, /cookiebot/i] },
  { name: "CookieYes", patterns: [/cdn-cookieyes\.com/i, /cookieyes/i] },
  { name: "Complianz", patterns: [/complianz/i, /cmplz-/i] },
  { name: "Iubenda", patterns: [/cdn\.iubenda\.com\/cs/i, /iubenda/i] },
  { name: "Termly", patterns: [/app\.termly\.io\/resource-blocker/i] },
  { name: "Osano", patterns: [/cmp\.osano\.com/i] },
  { name: "Pandectes", patterns: [/pandectes/i] },
  {
    name: "Shopify Privacy Banner",
    patterns: [/shopify-pc__banner/i, /customer_privacy/i, /consent-tracking-api/i],
  },
  {
    name: "Custom Cookie Banner",
    patterns: [
      /id=["'][^"']*cookie[-_]?banner/i,
      /class=["'][^"']*cookie[-_]?consent/i,
      /accept\s+all\s+cookies/i,
    ],
  },
];

const TRACKING_COOKIE_PATTERNS: Array<{
  pattern: RegExp;
  category: DetectedCookie["category"];
}> = [
  { pattern: /^(_ga|_gid|_gat|__utm|_hj|_clck|_clsk|mp_|ph_)/i, category: "analytics" },
  {
    pattern: /^(_fbp|_fbc|_ttp|_pin_unauth|_gcl_au|_scid|fr|tr|__kla_id|_uetsid|_uetvid|ide|nid)/i,
    category: "marketing",
  },
  {
    pattern: /^(session|sid|csrf|xsrf|__host-|__secure-next-auth|cart|checkout|shopify_s)/i,
    category: "essential",
  },
];

function isPrivateOrBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.endsWith(".localhost")
  ) {
    return true;
  }

  // IPv4 private/reserved ranges
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  // IPv6 private/link-local
  if (lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80:")) {
    return true;
  }

  return false;
}

export function normalizeAndValidateUrl(rawInput: string): URL {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Please enter a website URL to scan.");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    throw new Error("Invalid URL format. Example: https://yourstore.com");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are supported.");
  }

  if (!parsed.hostname.includes(".") && parsed.hostname !== "localhost") {
    throw new Error("Please enter a valid public domain name.");
  }

  if (isPrivateOrBlockedHost(parsed.hostname)) {
    throw new Error("Scanning private, loopback, or internal network addresses is blocked.");
  }

  return parsed;
}

export function classifyCookie(name: string): {
  category: DetectedCookie["category"];
  preConsentRisk: boolean;
} {
  for (const rule of TRACKING_COOKIE_PATTERNS) {
    if (rule.pattern.test(name)) {
      return {
        category: rule.category,
        preConsentRisk: rule.category === "analytics" || rule.category === "marketing",
      };
    }
  }
  return { category: "unknown", preConsentRisk: false };
}

export function parseSetCookieHeader(headerValue: string): DetectedCookie {
  const parts = headerValue.split(";").map((p) => p.trim());
  const [nameValue = ""] = parts;
  const eqIdx = nameValue.indexOf("=");
  const name = (eqIdx >= 0 ? nameValue.slice(0, eqIdx) : nameValue).trim() || "unnamed";

  let domain: string | undefined;
  let path: string | undefined;
  let secure = false;
  let httpOnly = false;
  let sameSite: string | null = null;
  let maxAgeDays: number | null = null;

  for (const attr of parts.slice(1)) {
    const lower = attr.toLowerCase();
    if (lower === "secure") {
      secure = true;
    } else if (lower === "httponly") {
      httpOnly = true;
    } else if (lower.startsWith("samesite=")) {
      sameSite = attr.slice("samesite=".length).trim();
    } else if (lower.startsWith("domain=")) {
      domain = attr.slice("domain=".length).trim();
    } else if (lower.startsWith("path=")) {
      path = attr.slice("path=".length).trim();
    } else if (lower.startsWith("max-age=")) {
      const secs = Number(attr.slice("max-age=".length).trim());
      if (Number.isFinite(secs) && secs > 0) {
        maxAgeDays = Math.round((secs / 86_400) * 10) / 10;
      }
    } else if (lower.startsWith("expires=")) {
      const expiresDate = Date.parse(attr.slice("expires=".length).trim());
      if (!Number.isNaN(expiresDate)) {
        const days = (expiresDate - Date.now()) / (1000 * 86_400);
        if (days > 0) {
          maxAgeDays = Math.round(days * 10) / 10;
        }
      }
    }
  }

  const { category, preConsentRisk } = classifyCookie(name);
  return {
    name,
    domain,
    path,
    secure,
    httpOnly,
    sameSite,
    maxAgeDays,
    category,
    preConsentRisk,
  };
}

export function analyzeHtmlAndHeaders(input: {
  url: string;
  finalUrl: string;
  httpStatus: number;
  setCookieHeaders: string[];
  html: string;
  durationMs: number;
  userId?: string | null;
}): ScanResult {
  const parsedFinal = new URL(input.finalUrl);
  const domain = parsedFinal.hostname.replace(/^www\./i, "");
  const usesHttps = parsedFinal.protocol === "https:";

  const cookies = input.setCookieHeaders.map(parseSetCookieHeader);

  const trackers: DetectedTracker[] = [];
  for (const sig of TRACKER_SIGNATURES) {
    for (const pattern of sig.patterns) {
      const match = input.html.match(pattern);
      if (match) {
        trackers.push({
          id: sig.id,
          name: sig.name,
          vendor: sig.vendor,
          category: sig.category,
          evidence: match[0].slice(0, 80),
          requiresConsent: sig.category !== "chat",
        });
        break;
      }
    }
  }

  let cmpProvider: string | null = null;
  for (const cmp of CMP_SIGNATURES) {
    if (cmp.patterns.some((p) => p.test(input.html))) {
      cmpProvider = cmp.name;
      break;
    }
  }
  const hasConsentBanner = cmpProvider !== null;

  const hasPrivacyPolicy =
    /href=["'][^"']*privacy[^"']*["']/i.test(input.html) ||
    />[^<]*privacy\s+policy[^<]*</i.test(input.html);
  const hasCookiePolicy =
    /href=["'][^"']*cookie[-_]?policy[^"']*["']/i.test(input.html) ||
    />[^<]*cookie\s+policy[^<]*</i.test(input.html);

  const issues: ComplianceIssue[] = [];
  let score = 100;

  if (!usesHttps) {
    score -= 20;
    issues.push({
      id: "no-https",
      severity: "critical",
      title: "Storefront is not served over HTTPS",
      description: "Cookies and customer checkout data can be intercepted over unencrypted HTTP.",
      remediation: "Enforce HTTPS with HSTS across your storefront and redirect all HTTP requests.",
      pointsDeducted: 20,
    });
  }

  const consentRequiringTrackers = trackers.filter((t) => t.requiresConsent);
  if (consentRequiringTrackers.length > 0 && !hasConsentBanner) {
    const deduction = Math.min(40, 20 + consentRequiringTrackers.length * 5);
    score -= deduction;
    issues.push({
      id: "trackers-without-cmp",
      severity: "critical",
      title: `${consentRequiringTrackers.length} tracker(s) loaded with no consent banner detected`,
      description: `Detected ${consentRequiringTrackers.map((t) => t.name).join(", ")} without a recognizable GDPR Consent Management Platform (CMP).`,
      remediation:
        "Install a GDPR-compliant CMP (e.g., CookieYes, Cookiebot, or Shopify Privacy) and block marketing/analytics scripts until explicit opt-in.",
      pointsDeducted: deduction,
    });
  } else if (consentRequiringTrackers.length > 0 && hasConsentBanner) {
    const deduction = Math.min(12, consentRequiringTrackers.length * 3);
    score -= deduction;
    issues.push({
      id: "pre-consent-scripts-present",
      severity: "medium",
      title: `${consentRequiringTrackers.length} third-party tracker script(s) present in initial HTML`,
      description: `${cmpProvider} was detected, but ${consentRequiringTrackers.map((t) => t.name).join(", ")} appear in the initial HTML markup. Verify they are gated behind Google Consent Mode v2 or script type="text/plain".`,
      remediation:
        "Confirm your CMP blocks these scripts prior to consent or configures gtag consent defaults to 'denied'.",
      pointsDeducted: deduction,
    });
  }

  const preConsentCookies = cookies.filter((c) => c.preConsentRisk);
  if (preConsentCookies.length > 0) {
    const deduction = Math.min(25, 10 + preConsentCookies.length * 5);
    score -= deduction;
    issues.push({
      id: "pre-consent-tracking-cookies",
      severity: "high",
      title: `${preConsentCookies.length} non-essential cookie(s) set on first HTTP response`,
      description: `Server set tracking cookie(s) (${preConsentCookies.map((c) => c.name).join(", ")}) before any user interaction.`,
      remediation: "Defer setting analytics and advertising cookies until after the visitor clicks Accept.",
      pointsDeducted: deduction,
    });
  }

  const insecureCookies = cookies.filter((c) => !c.secure);
  if (insecureCookies.length > 0) {
    const deduction = Math.min(10, insecureCookies.length * 3);
    score -= deduction;
    issues.push({
      id: "insecure-cookies",
      severity: "medium",
      title: `${insecureCookies.length} cookie(s) missing the Secure flag`,
      description: `Cookies without Secure (${insecureCookies.map((c) => c.name).join(", ")}) can leak over plain HTTP.`,
      remediation: "Add the Secure and SameSite=Lax (or Strict) attributes to all storefront cookies.",
      pointsDeducted: deduction,
    });
  }

  const longLivedCookies = cookies.filter(
    (c) => c.maxAgeDays !== null && c.maxAgeDays > 395
  );
  if (longLivedCookies.length > 0) {
    score -= 8;
    issues.push({
      id: "excessive-cookie-lifetime",
      severity: "medium",
      title: `${longLivedCookies.length} cookie(s) exceed 13-month ePrivacy retention guidance`,
      description: `Cookie(s) ${longLivedCookies.map((c) => `${c.name} (${c.maxAgeDays}d)`).join(", ")} exceed 395 days.`,
      remediation: "Cap non-essential cookie lifetimes at 12–13 months (365–395 days) per EU CNIL/GDPR guidance.",
      pointsDeducted: 8,
    });
  }

  if (!hasPrivacyPolicy) {
    score -= 10;
    issues.push({
      id: "missing-privacy-policy",
      severity: "high",
      title: "No Privacy Policy link found on landing page",
      description: "GDPR Article 13 requires a clear, accessible Privacy Policy link on every page.",
      remediation: "Add a visible Privacy Policy link to your global footer.",
      pointsDeducted: 10,
    });
  }

  if (!hasCookiePolicy && (cookies.length > 0 || trackers.length > 0)) {
    score -= 5;
    issues.push({
      id: "missing-cookie-policy",
      severity: "low",
      title: "No dedicated Cookie Policy link detected",
      description: "Stores using cookies or trackers should disclose cookie categories and durations in a dedicated Cookie Policy.",
      remediation: "Publish the auto-generated Cookie Policy snippet from your CookieGuard report and link it in your footer.",
      pointsDeducted: 5,
    });
  }

  score = Math.max(0, Math.min(100, score));
  const grade: ScanResult["grade"] =
    score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";

  return {
    id: crypto.randomUUID(),
    userId: input.userId ?? null,
    url: input.url,
    finalUrl: input.finalUrl,
    domain,
    httpStatus: input.httpStatus,
    score,
    grade,
    hasConsentBanner,
    cmpProvider,
    hasPrivacyPolicy,
    hasCookiePolicy,
    usesHttps,
    cookies,
    trackers,
    issues,
    durationMs: input.durationMs,
    createdAt: new Date().toISOString(),
  };
}

export async function runLiveScan(
  rawUrl: string,
  userId: string | null = null
): Promise<ScanResult> {
  const targetUrl = normalizeAndValidateUrl(rawUrl);
  const start = Date.now();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(targetUrl.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; CookieGuardBot/1.0; +https://cookieguard.dev)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    // Re-validate final URL after redirects to prevent SSRF via 302 -> localhost
    const finalUrl = response.url || targetUrl.toString();
    normalizeAndValidateUrl(finalUrl);

    const setCookieHeaders =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : response.headers.get("set-cookie")
          ? [response.headers.get("set-cookie") as string]
          : [];

    const reader = response.body?.getReader();
    let html = "";
    if (reader) {
      const decoder = new TextDecoder("utf-8", { fatal: false });
      let received = 0;
      while (received < MAX_RESPONSE_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        html += decoder.decode(value, { stream: true });
      }
      html += decoder.decode();
    } else {
      html = (await response.text()).slice(0, MAX_RESPONSE_BYTES);
    }

    return analyzeHtmlAndHeaders({
      url: targetUrl.toString(),
      finalUrl,
      httpStatus: response.status,
      setCookieHeaders,
      html,
      durationMs: Date.now() - start,
      userId,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Target site timed out after 10 seconds.");
    }
    throw err instanceof Error
      ? err
      : new Error("Failed to fetch the target website.");
  } finally {
    clearTimeout(timeout);
  }
}

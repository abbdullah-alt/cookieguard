import crypto from "crypto";
import fs from "fs";
import path from "path";
import type {
  AnalyticsSummary,
  MonitoredSite,
  PlanId,
  ScanResult,
  UserProfile,
} from "./types";
import { getPlan } from "./plans";

interface LocalDatabase {
  users: UserProfile[];
  scans: ScanResult[];
  usageEvents: Array<{
    id: string;
    userId: string | null;
    eventType: string;
    metadata: Record<string, unknown>;
    createdAt: string;
  }>;
}

const DATA_DIR = path.join(process.cwd(), ".cookieguard-data");
const DB_PATH = path.join(DATA_DIR, "db.json");

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

function createSeedDatabase(): LocalDatabase {
  const now = Date.now();
  const day = 86_400_000;

  const demoUser: UserProfile = {
    id: DEMO_USER_ID,
    email: "founder@nordicroast.example",
    fullName: "Nordic Roast Co.",
    plan: "starter",
    stripeCustomerId: "cus_demo_starter_01",
    stripeSubscriptionId: "sub_demo_starter_01",
    subscriptionStatus: "active",
    createdAt: new Date(now - 14 * day).toISOString(),
  };

  const seedScans: ScanResult[] = [
    {
      id: "scan-seed-01",
      userId: DEMO_USER_ID,
      url: "https://nordicroast.example",
      finalUrl: "https://nordicroast.example/",
      domain: "nordicroast.example",
      httpStatus: 200,
      score: 92,
      grade: "A",
      hasConsentBanner: true,
      cmpProvider: "CookieYes",
      hasPrivacyPolicy: true,
      hasCookiePolicy: true,
      usesHttps: true,
      cookies: [
        {
          name: "__Host-cart_session",
          secure: true,
          httpOnly: true,
          sameSite: "Lax",
          maxAgeDays: 14,
          category: "essential",
          preConsentRisk: false,
        },
      ],
      trackers: [
        {
          id: "ga4",
          name: "Google Analytics (GA4 / gtag)",
          vendor: "Google",
          category: "analytics",
          evidence: "googletagmanager.com/gtag/js",
          requiresConsent: true,
        },
      ],
      issues: [
        {
          id: "pre-consent-scripts-present",
          severity: "medium",
          title: "1 third-party tracker script(s) present in initial HTML",
          description:
            "CookieYes was detected, but Google Analytics (GA4 / gtag) appear in the initial HTML markup.",
          remediation:
            "Confirm Google Consent Mode v2 defaults to 'denied' prior to explicit opt-in.",
          pointsDeducted: 3,
        },
      ],
      durationMs: 412,
      createdAt: new Date(now - 2 * 3600_000).toISOString(),
    },
    {
      id: "scan-seed-02",
      userId: DEMO_USER_ID,
      url: "https://velo-atelier.example",
      finalUrl: "https://velo-atelier.example/",
      domain: "velo-atelier.example",
      httpStatus: 200,
      score: 54,
      grade: "D",
      hasConsentBanner: false,
      cmpProvider: null,
      hasPrivacyPolicy: true,
      hasCookiePolicy: false,
      usesHttps: true,
      cookies: [
        {
          name: "_fbp",
          secure: false,
          httpOnly: false,
          sameSite: null,
          maxAgeDays: 90,
          category: "marketing",
          preConsentRisk: true,
        },
      ],
      trackers: [
        {
          id: "meta-pixel",
          name: "Meta (Facebook) Pixel",
          vendor: "Meta",
          category: "marketing",
          evidence: "connect.facebook.net/en_US/fbevents.js",
          requiresConsent: true,
        },
        {
          id: "klaviyo",
          name: "Klaviyo Onsite Tracking",
          vendor: "Klaviyo",
          category: "marketing",
          evidence: "static.klaviyo.com/onsite/js",
          requiresConsent: true,
        },
      ],
      issues: [
        {
          id: "trackers-without-cmp",
          severity: "critical",
          title: "2 tracker(s) loaded with no consent banner detected",
          description:
            "Detected Meta (Facebook) Pixel, Klaviyo Onsite Tracking without a recognizable GDPR CMP.",
          remediation:
            "Install a GDPR-compliant CMP and block marketing pixels until explicit opt-in.",
          pointsDeducted: 30,
        },
        {
          id: "pre-consent-tracking-cookies",
          severity: "high",
          title: "1 non-essential cookie(s) set on first HTTP response",
          description: "Server set tracking cookie (_fbp) before any user interaction.",
          remediation: "Defer advertising cookies until after the visitor accepts.",
          pointsDeducted: 15,
        },
      ],
      durationMs: 538,
      createdAt: new Date(now - 3 * day).toISOString(),
    },
    {
      id: "scan-seed-03",
      userId: DEMO_USER_ID,
      url: "https://lumen-ceramics.example",
      finalUrl: "https://lumen-ceramics.example/",
      domain: "lumen-ceramics.example",
      httpStatus: 200,
      score: 81,
      grade: "B",
      hasConsentBanner: true,
      cmpProvider: "Shopify Privacy Banner",
      hasPrivacyPolicy: true,
      hasCookiePolicy: false,
      usesHttps: true,
      cookies: [],
      trackers: [
        {
          id: "tiktok-pixel",
          name: "TikTok Pixel",
          vendor: "ByteDance",
          category: "marketing",
          evidence: "analytics.tiktok.com/i18n/pixel",
          requiresConsent: true,
        },
      ],
      issues: [
        {
          id: "missing-cookie-policy",
          severity: "low",
          title: "No dedicated Cookie Policy link detected",
          description:
            "Stores using cookies or trackers should disclose cookie categories in a Cookie Policy.",
          remediation: "Publish the generated Cookie Policy snippet and link it in your footer.",
          pointsDeducted: 5,
        },
      ],
      durationMs: 365,
      createdAt: new Date(now - 6 * day).toISOString(),
    },
  ];

  return {
    users: [demoUser],
    scans: seedScans,
    usageEvents: [
      {
        id: "evt-seed-01",
        userId: DEMO_USER_ID,
        eventType: "scan_completed",
        metadata: { domain: "nordicroast.example", score: 92 },
        createdAt: new Date(now - 2 * 3600_000).toISOString(),
      },
    ],
  };
}

function readDb(): LocalDatabase {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const seed = createSeedDatabase();
      fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
      return seed;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw) as LocalDatabase;
  } catch {
    return createSeedDatabase();
  }
}

function writeDb(db: LocalDatabase): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function getUserById(userId: string): UserProfile | null {
  const db = readDb();
  return db.users.find((u) => u.id === userId) ?? null;
}

export function getUserByEmail(email: string): UserProfile | null {
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export function findOrCreateUser(email: string, fullName?: string): UserProfile {
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  const existing = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (existing) {
    return existing;
  }
  const user: UserProfile = {
    id: crypto.randomUUID(),
    email: normalized,
    fullName: fullName?.trim() || normalized.split("@")[0] || "Store Owner",
    plan: "free",
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    subscriptionStatus: "active",
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);
  return user;
}

export function updateUserPlan(
  userId: string,
  plan: PlanId,
  stripeMeta?: {
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string | null;
    subscriptionStatus?: UserProfile["subscriptionStatus"];
  }
): UserProfile | null {
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  user.plan = plan;
  if (stripeMeta?.stripeCustomerId !== undefined) {
    user.stripeCustomerId = stripeMeta.stripeCustomerId;
  }
  if (stripeMeta?.stripeSubscriptionId !== undefined) {
    user.stripeSubscriptionId = stripeMeta.stripeSubscriptionId;
  }
  if (stripeMeta?.subscriptionStatus !== undefined) {
    user.subscriptionStatus = stripeMeta.subscriptionStatus;
  }
  writeDb(db);
  return user;
}

export function updateUserPlanByStripeCustomer(
  stripeCustomerId: string,
  plan: PlanId,
  subscriptionStatus: UserProfile["subscriptionStatus"]
): UserProfile | null {
  const db = readDb();
  const user = db.users.find((u) => u.stripeCustomerId === stripeCustomerId);
  if (!user) return null;
  user.plan = plan;
  user.subscriptionStatus = subscriptionStatus;
  writeDb(db);
  return user;
}

export function saveScan(scan: ScanResult): ScanResult {
  const db = readDb();
  db.scans.unshift(scan);
  db.usageEvents.unshift({
    id: crypto.randomUUID(),
    userId: scan.userId,
    eventType: "scan_completed",
    metadata: { domain: scan.domain, score: scan.score, grade: scan.grade },
    createdAt: scan.createdAt,
  });
  writeDb(db);
  return scan;
}

export function getUserScans(userId: string): ScanResult[] {
  const db = readDb();
  return db.scans
    .filter((s) => s.userId === userId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function deleteUserScan(userId: string, scanId: string): boolean {
  const db = readDb();
  const idx = db.scans.findIndex((s) => s.id === scanId && s.userId === userId);
  if (idx === -1) return false;
  db.scans.splice(idx, 1);
  writeDb(db);
  return true;
}

export function getLatestScanForDomain(domain: string): ScanResult | null {
  const db = readDb();
  const normalized = domain.toLowerCase().replace(/^www\./, "");
  return (
    db.scans
      .filter((s) => s.domain.toLowerCase() === normalized)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0] ?? null
  );
}

export function getUserMonitoredSites(userId: string): MonitoredSite[] {
  const scans = getUserScans(userId);
  const byDomain = new Map<string, MonitoredSite>();

  for (const scan of scans) {
    const existing = byDomain.get(scan.domain);
    if (!existing) {
      byDomain.set(scan.domain, {
        id: `site-${scan.domain}`,
        userId,
        domain: scan.domain,
        url: scan.finalUrl,
        lastScore: scan.score,
        lastGrade: scan.grade,
        lastScannedAt: scan.createdAt,
        scanCount: 1,
      });
    } else {
      existing.scanCount += 1;
    }
  }

  return Array.from(byDomain.values()).sort(
    (a, b) => Date.parse(b.lastScannedAt) - Date.parse(a.lastScannedAt)
  );
}

export function getMonthlyScanCount(userId: string): number {
  const now = new Date();
  const monthPrefix = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  return getUserScans(userId).filter((s) => s.createdAt.startsWith(monthPrefix)).length;
}

export function getUserAnalytics(user: UserProfile): AnalyticsSummary {
  const scans = getUserScans(user.id);
  const sites = getUserMonitoredSites(user.id);
  const plan = getPlan(user.plan);
  const scansThisMonth = getMonthlyScanCount(user.id);

  const avgScore =
    scans.length > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.score, 0) / scans.length)
      : 0;

  const compliantSitesCount = sites.filter((s) => s.lastScore >= 80).length;

  const trackerCounts = new Map<string, number>();
  for (const scan of scans) {
    for (const t of scan.trackers) {
      trackerCounts.set(t.name, (trackerCounts.get(t.name) ?? 0) + 1);
    }
  }
  const topTrackers = Array.from(trackerCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentTrend = scans
    .slice(0, 8)
    .reverse()
    .map((s) => ({
      date: s.createdAt.slice(5, 10),
      score: s.score,
      domain: s.domain,
    }));

  return {
    totalScans: scans.length,
    scansThisMonth,
    scansLimit: plan.scansPerMonth,
    monitoredSitesCount: sites.length,
    maxSites: plan.maxSites,
    averageScore: avgScore,
    compliantSitesCount,
    topTrackers,
    recentTrend,
  };
}

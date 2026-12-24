export type PlanId = "free" | "starter" | "agency";

export type RiskSeverity = "critical" | "high" | "medium" | "low";

export type TrackerCategory =
  | "analytics"
  | "marketing"
  | "session-replay"
  | "chat"
  | "consent";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  priceMonthly: number;
  tagline: string;
  scansPerMonth: number | null; // null = unlimited
  maxSites: number;
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
}

export interface DetectedCookie {
  name: string;
  domain?: string;
  path?: string;
  secure: boolean;
  httpOnly: boolean;
  sameSite: string | null;
  maxAgeDays: number | null;
  category: "essential" | "analytics" | "marketing" | "unknown";
  preConsentRisk: boolean;
}

export interface DetectedTracker {
  id: string;
  name: string;
  vendor: string;
  category: Exclude<TrackerCategory, "consent">;
  evidence: string;
  requiresConsent: boolean;
}

export interface ComplianceIssue {
  id: string;
  severity: RiskSeverity;
  title: string;
  description: string;
  remediation: string;
  pointsDeducted: number;
}

export interface ScanResult {
  id: string;
  userId: string | null;
  url: string;
  finalUrl: string;
  domain: string;
  httpStatus: number;
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  hasConsentBanner: boolean;
  cmpProvider: string | null;
  hasPrivacyPolicy: boolean;
  hasCookiePolicy: boolean;
  usesHttps: boolean;
  cookies: DetectedCookie[];
  trackers: DetectedTracker[];
  issues: ComplianceIssue[];
  durationMs: number;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  plan: PlanId;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  subscriptionStatus: "active" | "trialing" | "past_due" | "canceled";
  createdAt: string;
}

export interface MonitoredSite {
  id: string;
  userId: string;
  domain: string;
  url: string;
  lastScore: number;
  lastGrade: ScanResult["grade"];
  lastScannedAt: string;
  scanCount: number;
}

export interface AnalyticsSummary {
  totalScans: number;
  scansThisMonth: number;
  scansLimit: number | null;
  monitoredSitesCount: number;
  maxSites: number;
  averageScore: number;
  compliantSitesCount: number;
  topTrackers: Array<{ name: string; count: number }>;
  recentTrend: Array<{ date: string; score: number; domain: string }>;
}

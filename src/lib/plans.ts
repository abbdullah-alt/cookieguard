import type { PlanDefinition, PlanId } from "./types";

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    tagline: "Quick compliance checks for a single storefront.",
    scansPerMonth: 3,
    maxSites: 1,
    features: [
      "3 live GDPR scans per month",
      "1 monitored store domain",
      "25+ tracker & CMP banner detection",
      "0–100 compliance score & risk breakdown",
    ],
    ctaLabel: "Start Free Audit",
  },
  starter: {
    id: "starter",
    name: "Starter",
    priceMonthly: 9,
    tagline: "Continuous cookie & pixel protection for growing stores.",
    scansPerMonth: 50,
    maxSites: 5,
    highlighted: true,
    features: [
      "50 live GDPR scans per month",
      "Up to 5 monitored store domains",
      "Copy-paste Cookie Policy generator",
      "Embeddable live SVG compliance badge",
      "Markdown & JSON audit report exports",
    ],
    ctaLabel: "Upgrade to Starter",
  },
  agency: {
    id: "agency",
    name: "Agency",
    priceMonthly: 29,
    tagline: "Unlimited audits for Shopify & WooCommerce agencies.",
    scansPerMonth: null,
    maxSites: 25,
    features: [
      "Unlimited live GDPR scans",
      "Up to 25 client store domains",
      "Client-ready Markdown & JSON exports",
      "Embeddable compliance badges for all sites",
      "Priority webhook & Stripe billing portal",
    ],
    ctaLabel: "Upgrade to Agency",
  },
};

export const PLAN_LIST: PlanDefinition[] = [
  PLANS.free,
  PLANS.starter,
  PLANS.agency,
];

export function getPlan(planId: string | null | undefined): PlanDefinition {
  if (planId === "starter" || planId === "agency" || planId === "free") {
    return PLANS[planId];
  }
  return PLANS.free;
}

export interface QuotaCheckResult {
  allowed: boolean;
  reason?: string;
  used: number;
  limit: number | null;
  remaining: number | null;
}

export function checkScanQuota(
  planId: PlanId,
  scansUsedThisMonth: number
): QuotaCheckResult {
  const plan = getPlan(planId);
  if (plan.scansPerMonth === null) {
    return {
      allowed: true,
      used: scansUsedThisMonth,
      limit: null,
      remaining: null,
    };
  }
  const remaining = Math.max(0, plan.scansPerMonth - scansUsedThisMonth);
  if (scansUsedThisMonth >= plan.scansPerMonth) {
    return {
      allowed: false,
      reason: `Monthly scan limit reached (${scansUsedThisMonth}/${plan.scansPerMonth} on the ${plan.name} plan). Upgrade to unlock more scans.`,
      used: scansUsedThisMonth,
      limit: plan.scansPerMonth,
      remaining: 0,
    };
  }
  return {
    allowed: true,
    used: scansUsedThisMonth,
    limit: plan.scansPerMonth,
    remaining,
  };
}

export function checkSiteQuota(
  planId: PlanId,
  currentSitesCount: number,
  alreadyTracked: boolean
): { allowed: boolean; reason?: string } {
  if (alreadyTracked) {
    return { allowed: true };
  }
  const plan = getPlan(planId);
  if (currentSitesCount >= plan.maxSites) {
    return {
      allowed: false,
      reason: `Site limit reached (${currentSitesCount}/${plan.maxSites} on the ${plan.name} plan). Upgrade to monitor more domains.`,
    };
  }
  return { allowed: true };
}

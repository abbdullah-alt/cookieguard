import Stripe from "stripe";
import type { PlanId } from "./types";

let stripeClient: Stripe | null = null;

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.startsWith("sk_"));
}

export function getStripeClient(): Stripe | null {
  if (!isStripeConfigured()) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  }
  return stripeClient;
}

export function getStripePriceId(plan: Exclude<PlanId, "free">): string | null {
  if (plan === "starter") {
    return process.env.STRIPE_PRICE_STARTER_MONTHLY || null;
  }
  if (plan === "agency") {
    return process.env.STRIPE_PRICE_AGENCY_MONTHLY || null;
  }
  return null;
}

export function resolvePlanFromPriceId(priceId: string | null | undefined): PlanId {
  if (!priceId) return "free";
  if (priceId === process.env.STRIPE_PRICE_AGENCY_MONTHLY) return "agency";
  if (priceId === process.env.STRIPE_PRICE_STARTER_MONTHLY) return "starter";
  return "starter";
}

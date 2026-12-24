import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getStripeClient, getStripePriceId } from "@/lib/stripe";
import { updateUserPlan } from "@/lib/store";

const checkoutSchema = z.object({
  plan: z.enum(["free", "starter", "agency"]),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const body = await req.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan selection." }, { status: 400 });
  }

  const targetPlan = parsed.data.plan;

  if (targetPlan === "free") {
    const updated = updateUserPlan(user.id, "free", {
      subscriptionStatus: "active",
    });
    return NextResponse.json({ mode: "local", user: updated });
  }

  const stripe = getStripeClient();
  const priceId = getStripePriceId(targetPlan);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (stripe && priceId && !priceId.includes("placeholder")) {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: user.stripeCustomerId ? undefined : user.email,
      customer: user.stripeCustomerId ?? undefined,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { userId: user.id, plan: targetPlan },
      success_url: `${appUrl}/dashboard?billing=success&plan=${targetPlan}`,
      cancel_url: `${appUrl}/dashboard?billing=canceled`,
    });

    return NextResponse.json({ mode: "stripe", checkoutUrl: session.url });
  }

  // Local test-mode fallback when Stripe keys are not configured
  const updated = updateUserPlan(user.id, targetPlan, {
    stripeCustomerId: user.stripeCustomerId ?? `cus_demo_${user.id.slice(0, 8)}`,
    stripeSubscriptionId: `sub_demo_${targetPlan}`,
    subscriptionStatus: "active",
  });

  return NextResponse.json({
    mode: "local",
    user: updated,
    message: `Switched to ${targetPlan} plan in local test mode (set STRIPE_SECRET_KEY for live Checkout).`,
  });
}

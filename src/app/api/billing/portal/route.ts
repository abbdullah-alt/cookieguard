import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getStripeClient } from "@/lib/stripe";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stripe = getStripeClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (stripe && user.stripeCustomerId && !user.stripeCustomerId.startsWith("cus_demo_")) {
    const portal = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl}/dashboard`,
    });
    return NextResponse.json({ mode: "stripe", portalUrl: portal.url });
  }

  return NextResponse.json({
    mode: "local",
    message:
      "Stripe Billing Portal runs in test mode locally. Add STRIPE_SECRET_KEY in .env to open live Stripe Portal.",
  });
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { DEMO_USER_ID, findOrCreateUser, getUserById } from "@/lib/store";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address.").optional(),
  fullName: z.string().max(80).optional(),
  demo: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login request." },
        { status: 400 }
      );
    }

    const user = parsed.data.demo
      ? getUserById(DEMO_USER_ID) ??
        findOrCreateUser("founder@nordicroast.example", "Nordic Roast Co.")
      : parsed.data.email
        ? findOrCreateUser(parsed.data.email, parsed.data.fullName)
        : null;

    if (!user) {
      return NextResponse.json(
        { error: "Provide an email address or choose the demo workspace." },
        { status: 400 }
      );
    }

    const token = signSessionToken(user.id);
    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to sign in." }, { status: 400 });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import { hashWithSalt, timingSafeEqualStr } from "@/lib/admin/auth";
import { loginSchema } from "@/lib/admin/schemas";
import { ADMIN_COOKIE_NAME, signAdminSession } from "@/lib/admin/session";
import { checkRateLimit } from "@/lib/db/mongodb";
import { getServerEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const rateKey = `login:${hashWithSalt(`${ip}:${email}`)}`;

    const allowed = await checkRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET } =
      getServerEnv();

    const emailMatch = timingSafeEqualStr(email, ADMIN_EMAIL.toLowerCase());
    const passwordMatch = timingSafeEqualStr(
      parsed.data.password,
      ADMIN_PASSWORD
    );

    if (!emailMatch || !passwordMatch) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = await signAdminSession(ADMIN_EMAIL, ADMIN_SESSION_SECRET);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 400 }
    );
  }
}

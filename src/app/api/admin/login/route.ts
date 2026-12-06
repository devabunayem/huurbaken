import { NextResponse, type NextRequest } from "next/server";
import { checkLoginRateLimit, clearLoginRateLimit } from "@/lib/admin/auth";
import { loginSchema } from "@/lib/admin/schemas";
import { createClient } from "@/lib/supabase/server";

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
    const rateKey = `${ip}:${email}`;

    const { allowed } = checkLoginRateLimit(rateKey);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: parsed.data.password,
    });

    if (error || !data.user || data.user.app_metadata?.role !== "admin") {
      if (data.user && data.user.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
      }
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    clearLoginRateLimit(rateKey);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 400 }
    );
  }
}

import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSession,
  type AdminSessionPayload,
} from "@/lib/admin/session";
import { getServerEnv } from "@/lib/env";

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  try {
    const { ADMIN_SESSION_SECRET } = getServerEnv();
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return await verifyAdminSession(token, ADMIN_SESSION_SECRET);
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<{ user: AdminSessionPayload }> {
  const session = await getAdminSession();
  if (!session || session.role !== "admin") {
    redirect("/admin/login");
  }
  return { user: session };
}

export async function requireAdminApi(): Promise<
  { user: AdminSessionPayload } | { error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session || session.role !== "admin") {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { user: session };
}

export function hashWithSalt(value: string): string {
  const { RATE_LIMIT_SALT } = getServerEnv();
  return crypto
    .createHash("sha256")
    .update(`${value}:${RATE_LIMIT_SALT}`)
    .digest("hex");
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to keep constant time on length mismatch
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

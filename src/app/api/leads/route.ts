import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { hashWithSalt } from "@/lib/admin/auth";
import { checkRateLimit, getDb } from "@/lib/db/mongodb";
import { computeIndicativeEstimate } from "@/lib/estimate";
import { leadSubmissionSchema } from "@/lib/validations/lead";

const MAX_BODY_BYTES = 16 * 1024;
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateReference(): string {
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
  }
  return `HB-${code}`;
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ error: "forbidden_origin" }, { status: 403 });
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { error: "unsupported_media_type" },
        { status: 415 }
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "invalid_json" }, { status: 400 });
    }

    // Honeypot check: fake 200 success without inserting
    if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
      return NextResponse.json(
        { ok: true, reference: "HB-000000", estimate: null },
        { status: 200 }
      );
    }

    // Rate limit: 5 submissions per hour per hashed IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const ipHash = hashWithSalt(ip);
    const allowed = await checkRateLimit(
      `lead:${ipHash}`,
      5,
      60 * 60 * 1000
    );
    if (!allowed) {
      return NextResponse.json(
        { error: "too_many_requests" },
        { status: 429 }
      );
    }

    const parsed = leadSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        { error: "validation_error", fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const estimate = computeIndicativeEstimate(
      data.propertyType,
      data.isRented,
      data.monthlyRent ?? null
    );

    const db = await getDb();
    const leadsCol = db.collection("leads");
    const eventsCol = db.collection("lead_events");

    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const address = `${data.houseNumber} · ${data.street}, ${data.city}`;

    let reference = generateReference();
    let inserted = false;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await leadsCol.insertOne({
          id,
          reference,
          created_at: nowIso,
          updated_at: nowIso,
          contacted_at: null,
          consent_at: nowIso,
          locale: data.locale,
          postcode: data.postcode,
          house_number: data.houseNumber,
          street: data.street,
          city: data.city,
          address,
          property_type: data.propertyType,
          unit_count: data.propertyType === "building" ? data.units ?? null : null,
          is_rented: data.isRented,
          tenant_status: data.isRented ? "rented" : "empty",
          monthly_rent: data.isRented ? data.monthlyRent ?? null : null,
          lease_type: data.isRented ? data.leaseType || null : null,
          estimate_min: estimate?.min ?? null,
          estimate_max: estimate?.max ?? null,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: data.role || null,
          best_time: data.bestTime || null,
          message: data.message || null,
          notes: null,
          consent: true,
          status: "new",
          source: "web",
        });
        inserted = true;
        break;
      } catch (err: unknown) {
        const code = (err as { code?: number })?.code;
        if (code === 11000 && attempt < 4) {
          reference = generateReference();
          continue;
        }
        throw err;
      }
    }

    if (!inserted) {
      return NextResponse.json({ error: "server_error" }, { status: 500 });
    }

    await eventsCol.insertOne({
      id: crypto.randomUUID(),
      lead_id: id,
      type: "created",
      from_status: null,
      to_status: "new",
      note: null,
      actor_email: "web-form",
      created_at: nowIso,
    });

    return NextResponse.json(
      { ok: true, reference, estimate },
      { status: 201 }
    );
  } catch {
    console.error("Lead submission error");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export function GET() {
  return NextResponse.json({ error: "method_not_allowed" }, { status: 405 });
}
export function PUT() {
  return NextResponse.json({ error: "method_not_allowed" }, { status: 405 });
}
export function PATCH() {
  return NextResponse.json({ error: "method_not_allowed" }, { status: 405 });
}
export function DELETE() {
  return NextResponse.json({ error: "method_not_allowed" }, { status: 405 });
}

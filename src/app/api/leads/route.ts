import { NextResponse } from "next/server";
import { z } from "zod";

const leadSchema = z.object({
  postcode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{3}\s?[A-Za-z]{2}$/),
  houseNumber: z.string().trim().min(1).max(20),
  streetCity: z.string().trim().min(2).max(160),
  propertyType: z.enum(["house", "apartment", "building"]),
  unitCount: z.number().int().min(1).max(99).nullable().optional(),
  rentedOut: z.enum(["yes", "no"]),
  monthlyRent: z.number().positive().max(50000).nullable().optional(),
  leaseType: z.enum(["indefinite", "fixed", "notSure", ""]).optional(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(9).max(30),
  role: z.enum(["owner", "heir", "other", ""]).optional(),
  bestTime: z.enum(["morning", "afternoon", "evening", ""]).optional(),
  message: z.string().trim().max(500).optional(),
  consent: z.literal(true),
  locale: z.enum(["nl", "en"]),
  honeypot: z.string().optional(),
  estimate_min: z.number().nullable().optional(),
  estimate_max: z.number().nullable().optional(),
  created_at: z.string(),
  status: z.literal("new"),
  consent_at: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Silently accept spam-bot submissions if honeypot is filled
    if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true, status: "new" }, { status: 201 });
    }

    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid submission", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        status: parsed.data.status,
        created_at: parsed.data.created_at,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

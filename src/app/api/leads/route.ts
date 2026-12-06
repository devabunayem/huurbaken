import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";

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
        { error: "Invalid submission" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const service = createServiceClient();

    if (service) {
      const fullAddress = `${data.houseNumber} · ${data.streetCity}`;
      const { data: inserted, error } = await service
        .from("leads")
        .insert({
          locale: data.locale,
          address: fullAddress,
          postcode: data.postcode,
          property_type: data.propertyType,
          unit_count: data.unitCount ?? null,
          tenant_status: data.rentedOut === "yes" ? "rented" : "empty",
          monthly_rent: data.monthlyRent ?? null,
          lease_type: data.leaseType || null,
          estimate_min: data.estimate_min ?? null,
          estimate_max: data.estimate_max ?? null,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: data.role || null,
          best_time: data.bestTime || null,
          message: data.message || null,
          consent: true,
          consent_at: data.consent_at,
          created_at: data.created_at,
          status: "new",
          source: "web",
        })
        .select("id")
        .single();

      if (error) {
        return NextResponse.json(
          { error: "Could not save lead" },
          { status: 500 }
        );
      }

      if (inserted?.id) {
        await service.from("lead_events").insert({
          lead_id: inserted.id,
          type: "created",
          to_status: "new",
          actor_email: "web-form",
        });
      }
    }

    return NextResponse.json(
      {
        ok: true,
        status: data.status,
        created_at: data.created_at,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

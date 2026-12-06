import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import type { LeadRecord } from "@/lib/admin/types";
import { getDb } from "@/lib/db/mongodb";

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  // Neutralize spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const sp = request.nextUrl.searchParams;
  const idsParam = sp.get("ids");
  const filter: Record<string, unknown> = {};

  if (idsParam) {
    const ids = idsParam
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    if (ids.length > 0) {
      filter.id = { $in: ids };
    }
  } else {
    const status = sp.get("status");
    if (status && ["new", "contacted", "closed"].includes(status)) {
      filter.status = status;
    }
    const propertyType = sp.get("propertyType");
    if (
      propertyType &&
      ["house", "apartment", "building"].includes(propertyType)
    ) {
      filter.property_type = propertyType;
    }
    const locale = sp.get("locale");
    if (locale && ["nl", "en"].includes(locale)) {
      filter.locale = locale;
    }
    const tenantStatus = sp.get("tenantStatus");
    if (tenantStatus && ["rented", "empty"].includes(tenantStatus)) {
      filter.tenant_status = tenantStatus;
    }
    const minRent = sp.get("minRent");
    if (minRent && !Number.isNaN(Number(minRent)) && Number(minRent) > 0) {
      filter.monthly_rent = { $gte: Number(minRent) };
    }
    const range = sp.get("range") || "all";
    if (range === "7d" || range === "30d") {
      const days = range === "7d" ? 7 : 30;
      const since = new Date(Date.now() - days * 86400000).toISOString();
      filter.created_at = { $gte: since };
    }
    const search = sp.get("search")?.trim();
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = { $regex: escaped, $options: "i" };
      filter.$or = [
        { name: regex },
        { address: regex },
        { email: regex },
        { postcode: regex },
        { reference: regex },
      ];
    }
  }

  const db = await getDb();
  const rows = (await db
    .collection("leads")
    .find(filter, { projection: { _id: 0 } })
    .sort({ created_at: -1 })
    .limit(2000)
    .toArray()) as unknown as LeadRecord[];

  const headers = [
    "id",
    "reference",
    "created_at",
    "status",
    "name",
    "email",
    "phone",
    "address",
    "postcode",
    "property_type",
    "unit_count",
    "tenant_status",
    "monthly_rent",
    "lease_type",
    "estimate_min",
    "estimate_max",
    "locale",
    "role",
    "best_time",
    "message",
    "notes",
    "contacted_at",
    "consent_at",
    "source",
  ];

  const csvLines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((key) => escapeCsvCell(row[key as keyof LeadRecord]))
        .join(",")
    ),
  ];

  const csvBody = "\uFEFF" + csvLines.join("\r\n");

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="huurbaken-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

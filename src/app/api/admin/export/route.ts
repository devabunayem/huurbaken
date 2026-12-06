import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import type { LeadRecord } from "@/lib/admin/types";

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

  const { supabase } = auth;
  const sp = request.nextUrl.searchParams;

  const idsParam = sp.get("ids");
  const status = sp.get("status");
  const propertyType = sp.get("propertyType");
  const locale = sp.get("locale");
  const tenantStatus = sp.get("tenantStatus");
  const minRent = sp.get("minRent");
  const search = sp.get("search")?.trim();
  const range = sp.get("range") || "all";

  let query = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (idsParam) {
    const ids = idsParam
      .split(",")
      .map((id) => id.trim())
      .filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    if (ids.length > 0) {
      query = query.in("id", ids);
    }
  } else {
    if (status && ["new", "contacted", "closed"].includes(status)) {
      query = query.eq("status", status);
    }
    if (
      propertyType &&
      ["house", "apartment", "building"].includes(propertyType)
    ) {
      query = query.eq("property_type", propertyType);
    }
    if (locale && ["nl", "en"].includes(locale)) {
      query = query.eq("locale", locale);
    }
    if (tenantStatus && ["rented", "empty"].includes(tenantStatus)) {
      query = query.eq("tenant_status", tenantStatus);
    }
    if (minRent && !Number.isNaN(Number(minRent))) {
      query = query.gte("monthly_rent", Number(minRent));
    }
    if (range === "7d" || range === "30d") {
      const days = range === "7d" ? 7 : 30;
      const since = new Date(Date.now() - days * 86400000).toISOString();
      query = query.gte("created_at", since);
    }
    if (search) {
      const safe = search.replace(/[%_,]/g, "");
      if (safe) {
        query = query.or(
          `name.ilike.%${safe}%,address.ilike.%${safe}%,email.ilike.%${safe}%,postcode.ilike.%${safe}%`
        );
      }
    }
  }

  const { data, error } = await query.limit(2000);
  if (error) {
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }

  const rows = (data || []) as LeadRecord[];
  const headers = [
    "id",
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

  // UTF-8 with BOM for clean Excel opening
  const bom = "\uFEFF";
  const csvBody = bom + csvLines.join("\r\n");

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

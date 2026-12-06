import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { bulkUpdateLeadsSchema } from "@/lib/admin/schemas";

const ALLOWED_SORT_COLS = new Set([
  "created_at",
  "name",
  "monthly_rent",
  "estimate_min",
  "status",
  "property_type",
]);

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { supabase } = auth;
  const sp = request.nextUrl.searchParams;
  const mode = sp.get("mode") || "list";

  // Count by status across the whole table (for sidebar badge & tabs)
  const [
    { count: allCount },
    { count: newCount },
    { count: contactedCount },
    { count: closedCount },
  ] = await Promise.all([
    supabase.from("leads").select("*", { count: "exact", head: true }),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("status", "contacted"),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("status", "closed"),
  ]);

  const counts = {
    all: allCount ?? 0,
    new: newCount ?? 0,
    contacted: contactedCount ?? 0,
    closed: closedCount ?? 0,
  };

  if (mode === "overview") {
    const range = sp.get("range") || "30d";
    const { data: allLeads, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(2000);

    if (error) {
      return NextResponse.json(
        { error: "Could not load leads" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      counts,
      leads: allLeads || [],
      range,
    });
  }

  // Server-side paginated Leads list
  const page = Math.max(1, Number(sp.get("page") || "1"));
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const status = sp.get("status");
  const propertyType = sp.get("propertyType");
  const locale = sp.get("locale");
  const tenantStatus = sp.get("tenantStatus");
  const minRent = sp.get("minRent");
  const range = sp.get("range") || "all";
  const search = sp.get("search")?.trim();
  const sortByRaw = sp.get("sortBy") || "created_at";
  const sortBy = ALLOWED_SORT_COLS.has(sortByRaw) ? sortByRaw : "created_at";
  const sortDir = sp.get("sortDir") === "asc";

  let query = supabase
    .from("leads")
    .select("*", { count: "exact" })
    .order(sortBy, { ascending: sortDir });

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
  if (minRent && !Number.isNaN(Number(minRent)) && Number(minRent) > 0) {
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

  const { data, count, error } = await query.range(from, to);

  if (error) {
    return NextResponse.json(
      { error: "Could not load leads" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    leads: data || [],
    total: count ?? 0,
    page,
    pageSize,
    counts,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { supabase, user } = auth;
  try {
    const body = await request.json();
    const parsed = bulkUpdateLeadsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { ids, status } = parsed.data;
    const nowIso = new Date().toISOString();

    const { data: existing } = await supabase
      .from("leads")
      .select("id, status, contacted_at")
      .in("id", ids);

    const updatePayload: Record<string, unknown> = {
      status,
      updated_at: nowIso,
    };
    if (status === "contacted") {
      updatePayload.contacted_at = nowIso;
    }

    const { error } = await supabase
      .from("leads")
      .update(updatePayload)
      .in("id", ids);

    if (error) {
      return NextResponse.json({ error: "Bulk update failed" }, { status: 500 });
    }

    if (existing && existing.length > 0) {
      const events = existing
        .filter((row) => row.status !== status)
        .map((row) => ({
          lead_id: row.id,
          type: "status_change",
          from_status: row.status,
          to_status: status,
          actor_email: user.email || "admin",
        }));
      if (events.length > 0) {
        await supabase.from("lead_events").insert(events);
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

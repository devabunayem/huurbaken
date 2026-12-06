import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { bulkUpdateLeadsSchema } from "@/lib/admin/schemas";
import { getDb } from "@/lib/db/mongodb";

const ALLOWED_SORT_COLS = new Set([
  "created_at",
  "name",
  "monthly_rent",
  "estimate_min",
  "status",
  "property_type",
]);

function buildFilterQuery(sp: URLSearchParams) {
  const filter: Record<string, unknown> = {};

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

  return filter;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const db = await getDb();
    const leadsCol = db.collection("leads");
    const sp = request.nextUrl.searchParams;
    const mode = sp.get("mode") || "list";

    const [allCount, newCount, contactedCount, closedCount] = await Promise.all(
      [
        leadsCol.countDocuments({}),
        leadsCol.countDocuments({ status: "new" }),
        leadsCol.countDocuments({ status: "contacted" }),
        leadsCol.countDocuments({ status: "closed" }),
      ]
    );

    const counts = {
      all: allCount,
      new: newCount,
      contacted: contactedCount,
      closed: closedCount,
    };

    if (mode === "overview") {
      const range = sp.get("range") || "30d";
      const leads = await leadsCol
        .find({}, { projection: { _id: 0 } })
        .sort({ created_at: -1 })
        .limit(2000)
        .toArray();

      return NextResponse.json({ counts, leads, range });
    }

    const page = Math.max(1, Number(sp.get("page") || "1"));
    const pageSize = 25;
    const skip = (page - 1) * pageSize;

    const filter = buildFilterQuery(sp);
    const sortByRaw = sp.get("sortBy") || "created_at";
    const sortBy = ALLOWED_SORT_COLS.has(sortByRaw) ? sortByRaw : "created_at";
    const sortDir = sp.get("sortDir") === "asc" ? 1 : -1;

    const [leads, total] = await Promise.all([
      leadsCol
        .find(filter, { projection: { _id: 0 } })
        .sort({ [sortBy]: sortDir })
        .skip(skip)
        .limit(pageSize)
        .toArray(),
      leadsCol.countDocuments(filter),
    ]);

    return NextResponse.json({
      leads,
      total,
      page,
      pageSize,
      counts,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load leads" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { user } = auth;
  try {
    const body = await request.json();
    const parsed = bulkUpdateLeadsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { ids, status } = parsed.data;
    const db = await getDb();
    const leadsCol = db.collection("leads");
    const eventsCol = db.collection("lead_events");
    const nowIso = new Date().toISOString();

    const existing = await leadsCol
      .find({ id: { $in: ids } }, { projection: { _id: 0, id: 1, status: 1 } })
      .toArray();

    const updateSet: Record<string, unknown> = {
      status,
      updated_at: nowIso,
    };
    if (status === "contacted") {
      updateSet.contacted_at = nowIso;
    }

    await leadsCol.updateMany({ id: { $in: ids } }, { $set: updateSet });

    const events = existing
      .filter((row) => row.status !== status)
      .map((row) => ({
        id: crypto.randomUUID(),
        lead_id: row.id as string,
        type: "status_change",
        from_status: row.status as string,
        to_status: status,
        note: null,
        actor_email: user.email,
        created_at: nowIso,
      }));

    if (events.length > 0) {
      await eventsCol.insertMany(events);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bulk update failed" }, { status: 500 });
  }
}

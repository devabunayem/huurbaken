import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { updateLeadSchema } from "@/lib/admin/schemas";
import { getDb } from "@/lib/db/mongodb";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = await getDb();
  const [lead, events] = await Promise.all([
    db.collection("leads").findOne({ id }, { projection: { _id: 0 } }),
    db
      .collection("lead_events")
      .find({ lead_id: id }, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .toArray(),
  ]);

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json({ lead, events });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const { user } = auth;

  try {
    const body = await request.json();
    const parsed = updateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const db = await getDb();
    const leadsCol = db.collection("leads");
    const eventsCol = db.collection("lead_events");

    const current = await leadsCol.findOne(
      { id },
      { projection: { _id: 0, id: 1, status: 1, notes: 1, contacted_at: 1 } }
    );
    if (!current) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const nowIso = new Date().toISOString();
    const updates: Record<string, unknown> = { updated_at: nowIso };
    const eventsToInsert: Array<Record<string, unknown>> = [];

    if (
      parsed.data.status !== undefined &&
      parsed.data.status !== current.status
    ) {
      updates.status = parsed.data.status;
      if (parsed.data.status === "contacted" && !current.contacted_at) {
        updates.contacted_at = nowIso;
      }
      eventsToInsert.push({
        id: crypto.randomUUID(),
        lead_id: id,
        type: "status_change",
        from_status: current.status,
        to_status: parsed.data.status,
        note: null,
        actor_email: user.email,
        created_at: nowIso,
      });
    }

    if (parsed.data.notes !== undefined && parsed.data.notes !== current.notes) {
      updates.notes = parsed.data.notes;
      eventsToInsert.push({
        id: crypto.randomUUID(),
        lead_id: id,
        type: "note_updated",
        from_status: null,
        to_status: null,
        note: parsed.data.notes
          ? parsed.data.notes.slice(0, 140)
          : "Cleared internal note",
        actor_email: user.email,
        created_at: nowIso,
      });
    }

    await leadsCol.updateOne({ id }, { $set: updates });

    if (eventsToInsert.length > 0) {
      await eventsCol.insertMany(eventsToInsert);
    }

    const [updated, events] = await Promise.all([
      leadsCol.findOne({ id }, { projection: { _id: 0 } }),
      eventsCol
        .find({ lead_id: id }, { projection: { _id: 0 } })
        .sort({ created_at: -1 })
        .toArray(),
    ]);

    return NextResponse.json({ lead: updated, events });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const db = await getDb();

  const res = await db.collection("leads").deleteOne({ id });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  await db.collection("lead_events").deleteMany({ lead_id: id });
  return NextResponse.json({ ok: true });
}

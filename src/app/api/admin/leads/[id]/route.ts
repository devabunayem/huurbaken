import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { updateLeadSchema } from "@/lib/admin/schemas";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const { supabase } = auth;
  const [{ data: lead, error: leadErr }, { data: events }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).single(),
    supabase
      .from("lead_events")
      .select("*")
      .eq("lead_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (leadErr || !lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json({
    lead,
    events: events || [],
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const { supabase, user } = auth;
  try {
    const body = await request.json();
    const parsed = updateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { data: current, error: fetchErr } = await supabase
      .from("leads")
      .select("id, status, notes, contacted_at")
      .eq("id", id)
      .single();

    if (fetchErr || !current) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const nowIso = new Date().toISOString();
    const updates: Record<string, unknown> = {
      updated_at: nowIso,
    };

    const eventsToInsert: Array<{
      lead_id: string;
      type: string;
      from_status?: string | null;
      to_status?: string | null;
      note?: string | null;
      actor_email: string;
    }> = [];

    if (
      parsed.data.status !== undefined &&
      parsed.data.status !== current.status
    ) {
      updates.status = parsed.data.status;
      if (parsed.data.status === "contacted" && !current.contacted_at) {
        updates.contacted_at = nowIso;
      }
      eventsToInsert.push({
        lead_id: id,
        type: "status_change",
        from_status: current.status,
        to_status: parsed.data.status,
        actor_email: user.email || "admin",
      });
    }

    if (parsed.data.notes !== undefined && parsed.data.notes !== current.notes) {
      updates.notes = parsed.data.notes;
      eventsToInsert.push({
        lead_id: id,
        type: "note_updated",
        note: parsed.data.notes
          ? parsed.data.notes.slice(0, 140)
          : "Cleared internal note",
        actor_email: user.email || "admin",
      });
    }

    const { data: updated, error: updateErr } = await supabase
      .from("leads")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (updateErr) {
      return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }

    if (eventsToInsert.length > 0) {
      await supabase.from("lead_events").insert(eventsToInsert);
    }

    const { data: events } = await supabase
      .from("lead_events")
      .select("*")
      .eq("lead_id", id)
      .order("created_at", { ascending: false });

    return NextResponse.json({
      lead: updated,
      events: events || [],
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const { supabase } = auth;
  const { error } = await supabase.from("leads").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

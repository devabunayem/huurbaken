"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";
import { Check, Copy, Mail, Phone, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { StatusChip } from "@/components/admin/StatusChip";
import { Skeleton } from "@/components/ui/Skeleton";
import type {
  LeadEventRecord,
  LeadRecord,
  LeadStatus,
} from "@/lib/admin/types";
import { cn } from "@/lib/utils";

interface LeadDrawerProps {
  leadId: string | null;
  onClose: () => void;
  onLeadUpdated: (lead: LeadRecord) => void;
  onLeadDeleted: (id: string) => void;
}

const STATUS_STEPS: { id: LeadStatus; label: string }[] = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "closed", label: "Closed" },
];

export function LeadDrawer({
  leadId,
  onClose,
  onLeadUpdated,
  onLeadDeleted,
}: LeadDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const [lead, setLead] = useState<LeadRecord | null>(null);
  const [events, setEvents] = useState<LeadEventRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [savingNote, setSavingNote] = useState<"idle" | "saving" | "saved">("idle");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const noteDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedNotesRef = useRef("");

  // Capture last focused element and focus close button on open
  useEffect(() => {
    if (leadId) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setTimeout(() => closeBtnRef.current?.focus(), 40);
    } else if (lastFocusedRef.current) {
      lastFocusedRef.current.focus();
      lastFocusedRef.current = null;
    }
  }, [leadId]);

  // Esc key closes drawer (or confirm modal first)
  useEffect(() => {
    if (!leadId) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (confirmOpen) {
          setConfirmOpen(false);
          setDeleteText("");
        } else {
          onClose();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [leadId, confirmOpen, onClose]);

  // Fetch lead & timeline events
  useEffect(() => {
    if (!leadId) {
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setConfirmOpen(false);
      setDeleteText("");

      try {
        const res = await fetch(`/api/admin/leads/${leadId}`);
        if (!res.ok) throw new Error();
        const data = (await res.json()) as {
          lead: LeadRecord;
          events: LeadEventRecord[];
        };
        if (cancelled) return;
        setLead(data.lead);
        setEvents(data.events || []);
        const initialNotes = data.lead.notes || "";
        setNotes(initialNotes);
        savedNotesRef.current = initialNotes;
        setSavingNote("idle");
      } catch {
        if (!cancelled) toast.error("Could not load lead details");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  async function saveNote(nextNote: string) {
    if (!lead || nextNote === savedNotesRef.current) return;
    setSavingNote("saving");
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: nextNote || null }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as {
        lead: LeadRecord;
        events: LeadEventRecord[];
      };
      savedNotesRef.current = data.lead.notes || "";
      setLead(data.lead);
      setEvents(data.events || []);
      onLeadUpdated(data.lead);
      setSavingNote("saved");
    } catch {
      setSavingNote("idle");
      toast.error("Could not save note");
    }
  }

  function handleNotesChange(val: string) {
    setNotes(val);
    setSavingNote("idle");
    if (noteDebounceRef.current) clearTimeout(noteDebounceRef.current);
    noteDebounceRef.current = setTimeout(() => {
      void saveNote(val);
    }, 800);
  }

  async function handleStatusChange(nextStatus: LeadStatus) {
    if (!lead || lead.status === nextStatus || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as {
        lead: LeadRecord;
        events: LeadEventRecord[];
      };
      setLead(data.lead);
      setEvents(data.events || []);
      onLeadUpdated(data.lead);
      toast.success(`Status updated to ${nextStatus}`);
    } catch {
      toast.error("Could not update status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (!lead || deleteText !== "DELETE" || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("Lead deleted");
      onLeadDeleted(lead.id);
      onClose();
    } catch {
      toast.error("Could not delete lead");
      setDeleting(false);
    }
  }

  function copyValue(label: string, value: string) {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  }

  return (
    <AnimatePresence>
      {leadId && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-lead-name"
        >
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-twilight/30"
          />

          {/* Panel */}
          <m.div
            ref={panelRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full flex-col bg-white shadow-2xl sm:w-[520px]"
          >
            {loading || !lead ? (
              <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-8 w-48" />
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Close drawer"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-twilight/10 text-twilight"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-36 w-full" />
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-twilight/[0.08] px-6 py-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2
                        id="drawer-lead-name"
                        className="font-heading text-[28px] leading-tight text-twilight"
                      >
                        {lead.name}
                      </h2>
                      <StatusChip status={lead.status} />
                    </div>
                    <p className="mt-1 font-body text-xs text-twilight/60">
                      Submitted{" "}
                      {formatDistanceToNow(new Date(lead.created_at), {
                        addSuffix: true,
                      })}{" "}
                      ({format(new Date(lead.created_at), "MMM d, yyyy · HH:mm")})
                    </p>
                  </div>

                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Close drawer"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-twilight/12 text-twilight/70 transition-colors hover:bg-[#F4FCFE] hover:text-twilight"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
                  {/* Quick actions */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <a
                      href={`tel:${lead.phone.replace(/\s+/g, "")}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-teal px-3 font-body text-xs font-medium text-white transition-colors hover:bg-teal/90"
                    >
                      <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Call
                    </a>
                    <a
                      href={`mailto:${lead.email}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-twilight/15 bg-white px-3 font-body text-xs font-medium text-twilight transition-colors hover:bg-[#F4FCFE]"
                    >
                      <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Email
                    </a>
                    <button
                      type="button"
                      onClick={() => copyValue("Phone", lead.phone)}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-twilight/15 bg-white px-3 font-body text-xs font-medium text-twilight transition-colors hover:bg-[#F4FCFE]"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Copy phone
                    </button>
                    <button
                      type="button"
                      onClick={() => copyValue("Email", lead.email)}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-twilight/15 bg-white px-3 font-body text-xs font-medium text-twilight transition-colors hover:bg-[#F4FCFE]"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Copy email
                    </button>
                  </div>

                  {/* Status Stepper */}
                  <div className="rounded-xl border border-twilight/[0.08] bg-[#F4FCFE]/60 p-4">
                    <p className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
                      Status
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {STATUS_STEPS.map((st) => {
                        const active = lead.status === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            disabled={updatingStatus}
                            onClick={() => handleStatusChange(st.id)}
                            className={cn(
                              "h-9 cursor-pointer rounded-lg border font-body text-xs font-medium transition-colors",
                              active
                                ? "border-teal bg-teal text-white"
                                : "border-twilight/12 bg-white text-twilight/75 hover:border-twilight/30 hover:text-twilight"
                            )}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Property */}
                  <DrawerSection title="Property">
                    <DefRow label="Address" value={lead.address} />
                    <DefRow label="Postcode" value={lead.postcode} />
                    <DefRow
                      label="Type"
                      value={
                        lead.property_type.charAt(0).toUpperCase() +
                        lead.property_type.slice(1)
                      }
                    />
                    {lead.unit_count ? (
                      <DefRow label="Units" value={String(lead.unit_count)} />
                    ) : null}
                  </DrawerSection>

                  {/* Tenancy */}
                  <DrawerSection title="Tenancy">
                    <DefRow
                      label="Rented out"
                      value={lead.tenant_status === "rented" ? "Yes" : "Empty"}
                    />
                    <DefRow
                      label="Monthly rent"
                      value={
                        lead.monthly_rent
                          ? `€ ${Number(lead.monthly_rent).toLocaleString("en-US")}`
                          : "—"
                      }
                      tabular
                    />
                    <DefRow
                      label="Lease type"
                      value={lead.lease_type || "—"}
                    />
                  </DrawerSection>

                  {/* Estimate */}
                  <DrawerSection title="Estimate">
                    <DefRow
                      label="Range (indicative)"
                      value={
                        lead.estimate_min && lead.estimate_max
                          ? `€ ${Number(lead.estimate_min).toLocaleString("en-US")} – € ${Number(lead.estimate_max).toLocaleString("en-US")}`
                          : "—"
                      }
                      tabular
                    />
                  </DrawerSection>

                  {/* Contact */}
                  <DrawerSection title="Contact">
                    <DefRow label="Name" value={lead.name} />
                    <DefRow label="Email" value={lead.email} />
                    <DefRow label="Phone" value={lead.phone} tabular />
                    <DefRow label="Role" value={lead.role || "—"} />
                    <DefRow label="Best time" value={lead.best_time || "—"} />
                    {lead.message && (
                      <div className="pt-2">
                        <dt className="font-body text-xs text-twilight/60">
                          Message
                        </dt>
                        <dd className="mt-1 rounded-lg bg-[#F4FCFE]/70 p-3 font-body text-xs leading-relaxed text-twilight">
                          {lead.message}
                        </dd>
                      </div>
                    )}
                  </DrawerSection>

                  {/* Meta */}
                  <DrawerSection title="Meta">
                    <DefRow
                      label="Language"
                      value={lead.locale.toUpperCase()}
                    />
                    <DefRow
                      label="Consent"
                      value={
                        lead.consent
                          ? lead.consent_at
                            ? `Yes (${format(new Date(lead.consent_at), "MMM d, HH:mm")})`
                            : "Yes"
                          : "No"
                      }
                    />
                    <DefRow label="Source" value={lead.source || "web"} />
                    <DefRow label="ID" value={lead.id} mono />
                  </DrawerSection>

                  {/* Internal notes */}
                  <div className="space-y-2 border-t border-twilight/[0.08] pt-5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="drawer-internal-notes"
                        className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70"
                      >
                        Internal notes
                      </label>
                      <span
                        aria-live="polite"
                        className="inline-flex items-center gap-1 font-body text-xs text-teal"
                      >
                        {savingNote === "saving" && "Saving..."}
                        {savingNote === "saved" && (
                          <>
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Saved
                          </>
                        )}
                      </span>
                    </div>
                    <textarea
                      id="drawer-internal-notes"
                      rows={4}
                      maxLength={2000}
                      value={notes}
                      onChange={(e) => handleNotesChange(e.target.value)}
                      placeholder="Add private acquisition notes..."
                      className="w-full rounded-xl border border-twilight/15 bg-white p-3 font-body text-sm text-twilight placeholder:text-twilight/40 focus:border-teal focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="font-body text-xs tabular-nums text-twilight/50">
                        {notes.length}/2000
                      </span>
                      <button
                        type="button"
                        onClick={() => void saveNote(notes)}
                        className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-twilight/15 bg-white px-3.5 font-body text-xs font-medium text-twilight transition-colors hover:bg-[#F4FCFE]"
                      >
                        Save note
                      </button>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="space-y-3 border-t border-twilight/[0.08] pt-5">
                    <h3 className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
                      Timeline
                    </h3>
                    {events.length === 0 ? (
                      <p className="font-body text-xs text-twilight/55">
                        No events recorded yet.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {events.map((ev) => (
                          <li
                            key={ev.id}
                            className="flex items-start gap-3 text-xs"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-body text-twilight">
                                {ev.type === "created" && "Lead submitted"}
                                {ev.type === "status_change" &&
                                  `Status changed from ${ev.from_status} to ${ev.to_status}`}
                                {ev.type === "note_updated" &&
                                  "Internal note updated"}
                              </p>
                              <p className="mt-0.5 font-body text-[11px] text-twilight/55">
                                {ev.actor_email || "system"} ·{" "}
                                {formatDistanceToNow(new Date(ev.created_at), {
                                  addSuffix: true,
                                })}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Danger Zone */}
                  <div className="border-t border-twilight/[0.08] pt-5">
                    {!confirmOpen ? (
                      <button
                        type="button"
                        onClick={() => setConfirmOpen(true)}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-2 font-body text-xs font-medium text-rose-800 transition-colors hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Delete lead
                      </button>
                    ) : (
                      <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                        <p className="font-body text-xs font-medium text-rose-900">
                          Type <span className="font-mono">DELETE</span> to
                          permanently remove this lead.
                        </p>
                        <input
                          type="text"
                          value={deleteText}
                          onChange={(e) => setDeleteText(e.target.value)}
                          placeholder="DELETE"
                          className="h-10 w-full rounded-lg border border-rose-200 bg-white px-3 font-mono text-xs text-twilight focus:border-rose-500 focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deleteText !== "DELETE" || deleting}
                            onClick={handleDelete}
                            className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-rose-700 px-3.5 font-body text-xs font-medium text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deleting ? "Deleting..." : "Confirm delete"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmOpen(false);
                              setDeleteText("");
                            }}
                            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-twilight/15 bg-white px-3.5 font-body text-xs font-medium text-twilight"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function DrawerSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-twilight/[0.08] pt-5 first:border-t-0 first:pt-0">
      <h3 className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
        {title}
      </h3>
      <dl className="mt-3 space-y-2">{children}</dl>
    </div>
  );
}

function DefRow({
  label,
  value,
  tabular,
  mono,
}: {
  label: string;
  value: string;
  tabular?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-xs">
      <dt className="shrink-0 font-body text-twilight/60">{label}</dt>
      <dd
        className={cn(
          "truncate text-right font-body text-twilight",
          tabular && "tabular-nums",
          mono && "font-mono text-[11px] text-twilight/70"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

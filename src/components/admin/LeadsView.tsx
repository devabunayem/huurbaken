"use client";

import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  MoreHorizontal,
  Phone,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { StatusChip } from "@/components/admin/StatusChip";
import { Skeleton } from "@/components/ui/Skeleton";
import type { LeadRecord, LeadStatus } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

export interface LeadsFilters {
  status: "" | LeadStatus;
  propertyType: string;
  locale: string;
  tenantStatus: string;
  minRent: string;
  sortBy: string;
  sortDir: "asc" | "desc";
  page: number;
}

interface LeadsViewProps {
  leads: LeadRecord[];
  total: number;
  pageSize: number;
  counts: { all: number; new: number; contacted: number; closed: number };
  filters: LeadsFilters;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onFiltersChange: (next: Partial<LeadsFilters>) => void;
  onClearFilters: () => void;
  onSelectLead: (id: string) => void;
  onStatusChange: (id: string, status: LeadStatus) => Promise<void>;
  onBulkStatus: (ids: string[], status: LeadStatus) => Promise<void>;
  onExportSelected: (ids: string[]) => void;
  onDeleteLead: (id: string) => Promise<void>;
}

export function LeadsView({
  leads,
  total,
  pageSize,
  counts,
  filters,
  loading,
  error,
  onRetry,
  onFiltersChange,
  onClearFilters,
  onSelectLead,
  onStatusChange,
  onBulkStatus,
  onExportSelected,
  onDeleteLead,
}: LeadsViewProps) {
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [statusPopoverId, setStatusPopoverId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);

  const selectedList = useMemo(
    () => Object.keys(selectedIds).filter((id) => selectedIds[id]),
    [selectedIds]
  );

  function toggleAllOnPage(checked: boolean) {
    if (!checked) {
      setSelectedIds({});
      return;
    }
    const next: Record<string, boolean> = {};
    leads.forEach((l) => {
      next[l.id] = true;
    });
    setSelectedIds(next);
  }

  async function handleInlineStatus(id: string, nextStatus: LeadStatus) {
    setStatusPopoverId(null);
    await onStatusChange(id, nextStatus);
    setFlashId(id);
    setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 900);
  }

  function toggleSort(col: string) {
    if (filters.sortBy === col) {
      onFiltersChange({
        sortDir: filters.sortDir === "asc" ? "desc" : "asc",
        page: 1,
      });
    } else {
      onFiltersChange({ sortBy: col, sortDir: "desc", page: 1 });
    }
  }

  const columns: ColumnDef<LeadRecord>[] = [
    {
      id: "select",
      header: () => (
        <input
          type="checkbox"
          aria-label="Select all leads on page"
          checked={leads.length > 0 && selectedList.length === leads.length}
          onChange={(e) => toggleAllOnPage(e.target.checked)}
          className="h-4 w-4 cursor-pointer rounded border-twilight/30 accent-teal"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          aria-label={`Select ${row.original.name}`}
          checked={Boolean(selectedIds[row.original.id])}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) =>
            setSelectedIds((prev) => ({
              ...prev,
              [row.original.id]: e.target.checked,
            }))
          }
          className="h-4 w-4 cursor-pointer rounded border-twilight/30 accent-teal"
        />
      ),
    },
    {
      accessorKey: "name",
      header: () => (
        <button
          type="button"
          onClick={() => toggleSort("name")}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-twilight/75 hover:text-twilight"
        >
          Name
          <ArrowUpDown className="h-3 w-3" strokeWidth={1.5} />
        </button>
      ),
      cell: ({ row }) => (
        <div className="min-w-[160px]">
          <p className="font-body text-[13px] font-semibold text-twilight">
            {row.original.name}
          </p>
          <p className="truncate font-body text-xs text-twilight/60">
            {row.original.email}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => (
        <div className="min-w-[170px]">
          <p className="truncate font-body text-[13px] text-twilight">
            {row.original.address}
          </p>
          <p className="font-body text-xs text-twilight/55">
            {row.original.postcode}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "property_type",
      header: () => (
        <button
          type="button"
          onClick={() => toggleSort("property_type")}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-twilight/75 hover:text-twilight"
        >
          Type
          <ArrowUpDown className="h-3 w-3" strokeWidth={1.5} />
        </button>
      ),
      cell: ({ row }) => (
        <span className="font-body text-[13px] capitalize text-twilight/85">
          {row.original.property_type}
        </span>
      ),
    },
    {
      accessorKey: "monthly_rent",
      header: () => (
        <div className="text-right">
          <button
            type="button"
            onClick={() => toggleSort("monthly_rent")}
            className="inline-flex cursor-pointer items-center gap-1 font-medium text-twilight/75 hover:text-twilight"
          >
            Monthly rent
            <ArrowUpDown className="h-3 w-3" strokeWidth={1.5} />
          </button>
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-right font-body text-[13px] tabular-nums text-twilight">
          {row.original.monthly_rent
            ? `€ ${Number(row.original.monthly_rent).toLocaleString("en-US")}`
            : "—"}
        </div>
      ),
    },
    {
      id: "estimate",
      header: "Estimate range",
      cell: ({ row }) => (
        <span className="whitespace-nowrap font-body text-[13px] tabular-nums text-twilight/85">
          {row.original.estimate_min && row.original.estimate_max
            ? `€ ${Math.round(Number(row.original.estimate_min) / 1000)}k – € ${Math.round(Number(row.original.estimate_max) / 1000)}k`
            : "—"}
        </span>
      ),
    },
    {
      accessorKey: "locale",
      header: "Lang",
      cell: ({ row }) => (
        <span className="inline-flex rounded border border-twilight/12 bg-[#F4FCFE] px-1.5 py-0.5 font-body text-[11px] font-medium uppercase text-twilight/80">
          {row.original.locale}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const isPopoverOpen = statusPopoverId === row.original.id;
        return (
          <div
            className="relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setStatusPopoverId(isPopoverOpen ? null : row.original.id)
              }
              className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <StatusChip status={row.original.status} />
            </button>

            {isPopoverOpen && (
              <div className="absolute left-0 top-full z-30 mt-1.5 w-36 rounded-xl border border-twilight/10 bg-white p-1.5 shadow-lg">
                {(["new", "contacted", "closed"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void handleInlineStatus(row.original.id, st)}
                    className="flex w-full cursor-pointer items-center rounded-lg px-2 py-1.5 hover:bg-[#F4FCFE]"
                  >
                    <StatusChip status={st} />
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: () => (
        <button
          type="button"
          onClick={() => toggleSort("created_at")}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-twilight/75 hover:text-twilight"
        >
          Created
          <ArrowUpDown className="h-3 w-3" strokeWidth={1.5} />
        </button>
      ),
      cell: ({ row }) => (
        <span
          title={format(new Date(row.original.created_at), "PPpp")}
          className="whitespace-nowrap font-body text-xs text-twilight/65"
        >
          {formatDistanceToNow(new Date(row.original.created_at), {
            addSuffix: true,
          })}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const isOpen = menuId === row.original.id;
        return (
          <div className="relative flex justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Row actions"
              onClick={() => setMenuId(isOpen ? null : row.original.id)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-twilight/60 transition-colors hover:bg-twilight/[0.06] hover:text-twilight"
            >
              <MoreHorizontal className="h-4 w-4" strokeWidth={1.5} />
            </button>

            {isOpen && (
              <div className="absolute right-0 top-full z-30 mt-1 w-40 rounded-xl border border-twilight/10 bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuId(null);
                    onSelectLead(row.original.id);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-body text-xs text-twilight hover:bg-[#F4FCFE]"
                >
                  Open details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuId(null);
                    navigator.clipboard.writeText(row.original.email);
                    toast.success("Email copied");
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-body text-xs text-twilight hover:bg-[#F4FCFE]"
                >
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Copy email
                </button>
                <a
                  href={`tel:${row.original.phone.replace(/\s+/g, "")}`}
                  onClick={() => setMenuId(null)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-body text-xs text-twilight hover:bg-[#F4FCFE]"
                >
                  <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Call
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMenuId(null);
                    void onDeleteLead(row.original.id);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-body text-xs text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Delete
                </button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: leads,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.propertyType) {
    activeChips.push({
      key: "propertyType",
      label: `Type: ${filters.propertyType}`,
      clear: () => onFiltersChange({ propertyType: "", page: 1 }),
    });
  }
  if (filters.locale) {
    activeChips.push({
      key: "locale",
      label: `Lang: ${filters.locale.toUpperCase()}`,
      clear: () => onFiltersChange({ locale: "", page: 1 }),
    });
  }
  if (filters.tenantStatus) {
    activeChips.push({
      key: "tenantStatus",
      label: `Tenant: ${filters.tenantStatus}`,
      clear: () => onFiltersChange({ tenantStatus: "", page: 1 }),
    });
  }
  if (filters.minRent) {
    activeChips.push({
      key: "minRent",
      label: `Min rent: €${filters.minRent}`,
      clear: () => onFiltersChange({ minRent: "", page: 1 }),
    });
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter leads by status"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-twilight/[0.08] bg-white p-1 shadow-xs"
        >
          {(
            [
              { id: "", label: "All", count: counts.all },
              { id: "new", label: "New", count: counts.new },
              { id: "contacted", label: "Contacted", count: counts.contacted },
              { id: "closed", label: "Closed", count: counts.closed },
            ] as const
          ).map((tab) => {
            const active = filters.status === tab.id;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFiltersChange({ status: tab.id, page: 1 })}
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3.5 font-body text-xs font-medium transition-colors",
                  active
                    ? "bg-twilight text-white"
                    : "text-twilight/70 hover:bg-[#F4FCFE] hover:text-twilight"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "tabular-nums",
                    active ? "text-cyan-100" : "text-twilight/50"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by property type"
            value={filters.propertyType}
            onChange={(e) =>
              onFiltersChange({ propertyType: e.target.value, page: 1 })
            }
            className="h-10 rounded-lg border border-twilight/12 bg-white px-3 font-body text-xs text-twilight focus:border-teal focus:outline-none"
          >
            <option value="">All types</option>
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="building">Building</option>
          </select>

          <select
            aria-label="Filter by language"
            value={filters.locale}
            onChange={(e) =>
              onFiltersChange({ locale: e.target.value, page: 1 })
            }
            className="h-10 rounded-lg border border-twilight/12 bg-white px-3 font-body text-xs text-twilight focus:border-teal focus:outline-none"
          >
            <option value="">All languages</option>
            <option value="nl">NL</option>
            <option value="en">EN</option>
          </select>

          <select
            aria-label="Filter by tenant status"
            value={filters.tenantStatus}
            onChange={(e) =>
              onFiltersChange({ tenantStatus: e.target.value, page: 1 })
            }
            className="h-10 rounded-lg border border-twilight/12 bg-white px-3 font-body text-xs text-twilight focus:border-teal focus:outline-none"
          >
            <option value="">Any tenancy</option>
            <option value="rented">Rented</option>
            <option value="empty">Empty</option>
          </select>

          <input
            type="number"
            min={0}
            placeholder="Min rent (€)"
            aria-label="Minimum monthly rent"
            value={filters.minRent}
            onChange={(e) =>
              onFiltersChange({ minRent: e.target.value, page: 1 })
            }
            className="h-10 w-28 rounded-lg border border-twilight/12 bg-white px-3 font-body text-xs text-twilight placeholder:text-twilight/45 focus:border-teal focus:outline-none"
          />
        </div>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-twilight/12 bg-white px-3 py-1 font-body text-xs text-twilight hover:border-teal"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3" strokeWidth={1.5} />
            </button>
          ))}
          <button
            type="button"
            onClick={onClearFilters}
            className="cursor-pointer px-2 font-body text-xs font-medium text-teal hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Bulk action bar */}
      {selectedList.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/25 bg-[#CAF0F8]/55 px-4 py-3">
          <span className="font-body text-xs font-medium text-twilight">
            {selectedList.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void onBulkStatus(selectedList, "contacted").then(() =>
                  setSelectedIds({})
                )
              }
              className="h-8 cursor-pointer rounded-lg border border-twilight/15 bg-white px-3 font-body text-xs font-medium text-twilight hover:bg-[#F4FCFE]"
            >
              Mark contacted
            </button>
            <button
              type="button"
              onClick={() =>
                void onBulkStatus(selectedList, "closed").then(() =>
                  setSelectedIds({})
                )
              }
              className="h-8 cursor-pointer rounded-lg border border-twilight/15 bg-white px-3 font-body text-xs font-medium text-twilight hover:bg-[#F4FCFE]"
            >
              Mark closed
            </button>
            <button
              type="button"
              onClick={() => onExportSelected(selectedList)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-teal px-3 font-body text-xs font-medium text-white hover:bg-teal/90"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              Export selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds({})}
              className="cursor-pointer px-2 font-body text-xs text-twilight/70 hover:text-twilight"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Loading / Error / Empty / Table */}
      {loading ? (
        <div className="space-y-3 rounded-2xl border border-twilight/[0.08] bg-white p-6">
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <Skeleton key={r} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-twilight/[0.08] bg-white p-8 text-center">
          <p className="font-body text-sm text-twilight">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-lg bg-teal px-4 font-body text-xs font-medium text-white"
          >
            Retry
          </button>
        </div>
      ) : leads.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-twilight/[0.08] bg-white px-6 py-16 text-center">
          <span className="mb-4 flex h-3 w-3 items-center justify-center rounded-full bg-surf/30">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" />
          </span>
          <p className="font-body text-sm text-twilight/75">
            No leads yet. The first one will show up here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table (>= 1024px) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-twilight/[0.08] bg-white shadow-[0_1px_2px_rgba(3,4,94,.04),0_8px_24px_rgba(3,4,94,.04)] lg:block">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-twilight/[0.08] bg-white">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-4 py-3.5 font-body text-xs font-medium text-twilight/70"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-twilight/[0.06]">
                {table.getRowModel().rows.map((row) => {
                  const isSelected = Boolean(selectedIds[row.original.id]);
                  const isFlashing = flashId === row.original.id;
                  return (
                    <tr
                      key={row.id}
                      tabIndex={0}
                      onClick={() => onSelectLead(row.original.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onSelectLead(row.original.id);
                        }
                      }}
                      className={cn(
                        "h-14 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal",
                        isFlashing
                          ? "bg-[#CAF0F8]"
                          : isSelected
                            ? "bg-[#CAF0F8]/55"
                            : "hover:bg-[#F4FCFE]"
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-2.5 align-middle">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Stacked Cards (< 1024px) */}
          <div className="space-y-3 lg:hidden">
            {leads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => onSelectLead(lead.id)}
                className="cursor-pointer rounded-2xl border border-twilight/[0.08] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-body text-sm font-semibold text-twilight">
                      {lead.name}
                    </p>
                    <p className="mt-0.5 font-body text-xs text-twilight/65">
                      {lead.address} · {lead.postcode}
                    </p>
                  </div>
                  <StatusChip status={lead.status} />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-twilight/[0.06] pt-3">
                  <div className="flex items-center gap-2 font-body text-xs text-twilight/75">
                    <span className="capitalize">{lead.property_type}</span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {lead.monthly_rent
                        ? `€ ${Number(lead.monthly_rent).toLocaleString("en-US")}/mo`
                        : "Empty"}
                    </span>
                  </div>
                  <a
                    href={`tel:${lead.phone.replace(/\s+/g, "")}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-twilight/12 px-3 font-body text-xs font-medium text-twilight"
                  >
                    <Phone className="h-3.5 w-3.5 text-teal" strokeWidth={1.5} />
                    Call
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-2">
            <p className="font-body text-xs tabular-nums text-twilight/65">
              Page {filters.page} of {totalPages} · {total} total
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() =>
                  onFiltersChange({ page: Math.max(1, filters.page - 1) })
                }
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-twilight/12 bg-white px-3 font-body text-xs font-medium text-twilight disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                Prev
              </button>
              <button
                type="button"
                disabled={filters.page >= totalPages}
                onClick={() =>
                  onFiltersChange({
                    page: Math.min(totalPages, filters.page + 1),
                  })
                }
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-twilight/12 bg-white px-3 font-body text-xs font-medium text-twilight disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

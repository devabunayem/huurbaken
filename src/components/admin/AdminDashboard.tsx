"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/AdminShell";
import { LeadDrawer } from "@/components/admin/LeadDrawer";
import { LeadsView, type LeadsFilters } from "@/components/admin/LeadsView";
import { OverviewView } from "@/components/admin/OverviewView";
import type {
  AdminView,
  DateRangeKey,
  LeadRecord,
  LeadStatus,
} from "@/lib/admin/types";

interface AdminDashboardProps {
  userEmail: string;
}

const DEFAULT_FILTERS: LeadsFilters = {
  status: "",
  propertyType: "",
  locale: "",
  tenantStatus: "",
  minRent: "",
  sortBy: "created_at",
  sortDir: "desc",
  page: 1,
};

export function AdminDashboard({ userEmail }: AdminDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawView = searchParams.get("view");
  const view: AdminView = rawView === "leads" ? "leads" : "overview";
  const rangeParam = searchParams.get("range");
  const range: DateRangeKey =
    rangeParam === "7d" || rangeParam === "30d" || rangeParam === "all"
      ? rangeParam
      : "30d";

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState<LeadsFilters>({
    status: (searchParams.get("status") as LeadsFilters["status"]) || "",
    propertyType: searchParams.get("propertyType") || "",
    locale: searchParams.get("locale") || "",
    tenantStatus: searchParams.get("tenantStatus") || "",
    minRent: searchParams.get("minRent") || "",
    sortBy: searchParams.get("sortBy") || "created_at",
    sortDir: searchParams.get("sortDir") === "asc" ? "asc" : "desc",
    page: Math.max(1, Number(searchParams.get("page") || "1")),
  });

  const [overviewLeads, setOverviewLeads] = useState<LeadRecord[]>([]);
  const [listLeads, setListLeads] = useState<LeadRecord[]>([]);
  const [listTotal, setListTotal] = useState(0);
  const [counts, setCounts] = useState({
    all: 0,
    new: 0,
    contacted: 0,
    closed: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [hasNewSinceRefresh, setHasNewSinceRefresh] = useState(false);

  const lastTotalRef = useRef<number | null>(null);

  const syncUrl = useCallback(
    (nextView: AdminView, nextRange: DateRangeKey, nextSearch: string, nextFilters: LeadsFilters) => {
      const params = new URLSearchParams();
      params.set("view", nextView);
      if (nextRange !== "30d") params.set("range", nextRange);
      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      if (nextFilters.status) params.set("status", nextFilters.status);
      if (nextFilters.propertyType) params.set("propertyType", nextFilters.propertyType);
      if (nextFilters.locale) params.set("locale", nextFilters.locale);
      if (nextFilters.tenantStatus) params.set("tenantStatus", nextFilters.tenantStatus);
      if (nextFilters.minRent) params.set("minRent", nextFilters.minRent);
      if (nextFilters.sortBy !== "created_at") params.set("sortBy", nextFilters.sortBy);
      if (nextFilters.sortDir !== "desc") params.set("sortDir", nextFilters.sortDir);
      if (nextFilters.page > 1) params.set("page", String(nextFilters.page));
      router.replace(`/admin?${params.toString()}`, { scroll: false });
    },
    [router]
  );

  const fetchData = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        if (view === "overview") {
          const res = await fetch(`/api/admin/leads?mode=overview&range=${range}`);
          if (!res.ok) throw new Error();
          const data = (await res.json()) as {
            leads: LeadRecord[];
            counts: typeof counts;
          };
          setOverviewLeads(data.leads);
          setCounts(data.counts);

          if (
            lastTotalRef.current !== null &&
            data.counts.all > lastTotalRef.current
          ) {
            toast.success("New lead received");
          }
          lastTotalRef.current = data.counts.all;
          setHasNewSinceRefresh(false);
        } else {
          const params = new URLSearchParams({
            mode: "list",
            page: String(filters.page),
            sortBy: filters.sortBy,
            sortDir: filters.sortDir,
            range,
          });
          if (search.trim()) params.set("search", search.trim());
          if (filters.status) params.set("status", filters.status);
          if (filters.propertyType) params.set("propertyType", filters.propertyType);
          if (filters.locale) params.set("locale", filters.locale);
          if (filters.tenantStatus) params.set("tenantStatus", filters.tenantStatus);
          if (filters.minRent) params.set("minRent", filters.minRent);

          const res = await fetch(`/api/admin/leads?${params.toString()}`);
          if (!res.ok) throw new Error();
          const data = (await res.json()) as {
            leads: LeadRecord[];
            total: number;
            counts: typeof counts;
          };
          setListLeads(data.leads);
          setListTotal(data.total);
          setCounts(data.counts);

          if (
            lastTotalRef.current !== null &&
            data.counts.all > lastTotalRef.current
          ) {
            toast.success("New lead received");
          }
          lastTotalRef.current = data.counts.all;
          setHasNewSinceRefresh(false);
        }
      } catch {
        setError("Could not load leads");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [view, range, search, filters]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchData(false);
    }, 120);
    return () => clearTimeout(timer);
  }, [fetchData]);

  // Lightweight background check every 45s for new leads badge
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/admin/leads?mode=list&page=1");
        if (!res.ok) return;
        const data = (await res.json()) as { counts: typeof counts };
        if (
          lastTotalRef.current !== null &&
          data.counts.all > lastTotalRef.current
        ) {
          setHasNewSinceRefresh(true);
        }
      } catch {
        // Ignore background poll failures
      }
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  function handleViewChange(nextView: AdminView) {
    syncUrl(nextView, range, search, filters);
  }

  function handleRangeChange(nextRange: DateRangeKey) {
    const nextFilters = { ...filters, page: 1 };
    setFilters(nextFilters);
    syncUrl(view, nextRange, search, nextFilters);
  }

  function handleSearchChange(val: string) {
    setSearch(val);
    const nextFilters = { ...filters, page: 1 };
    setFilters(nextFilters);
    const nextView = val.trim() ? "leads" : view;
    syncUrl(nextView, range, val, nextFilters);
  }

  function handleFiltersChange(partial: Partial<LeadsFilters>) {
    const next = { ...filters, ...partial };
    setFilters(next);
    syncUrl("leads", range, search, next);
  }

  function handleClearFilters() {
    setSearch("");
    setFilters(DEFAULT_FILTERS);
    syncUrl("leads", range, "", DEFAULT_FILTERS);
  }

  function buildExportUrl(selectedIds?: string[]) {
    const params = new URLSearchParams();
    if (selectedIds && selectedIds.length > 0) {
      params.set("ids", selectedIds.join(","));
    } else {
      params.set("range", range);
      if (search.trim()) params.set("search", search.trim());
      if (filters.status) params.set("status", filters.status);
      if (filters.propertyType) params.set("propertyType", filters.propertyType);
      if (filters.locale) params.set("locale", filters.locale);
      if (filters.tenantStatus) params.set("tenantStatus", filters.tenantStatus);
      if (filters.minRent) params.set("minRent", filters.minRent);
    }
    return `/api/admin/export?${params.toString()}`;
  }

  function handleExportCsv(selectedIds?: string[]) {
    window.location.href = buildExportUrl(selectedIds);
  }

  async function handleStatusChange(id: string, status: LeadStatus) {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      toast.error("Could not update status");
      return;
    }
    toast.success(`Marked as ${status}`);
    void fetchData(true);
  }

  async function handleBulkStatus(ids: string[], status: LeadStatus) {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, status }),
    });
    if (!res.ok) {
      toast.error("Bulk update failed");
      return;
    }
    toast.success(`Updated ${ids.length} leads`);
    void fetchData(true);
  }

  async function handleDeleteLead(id: string) {
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete lead");
      return;
    }
    toast.success("Lead deleted");
    void fetchData(true);
  }

  return (
    <>
      <AdminShell
        view={view}
        onViewChange={handleViewChange}
        userEmail={userEmail}
        newCount={counts.new}
        search={search}
        onSearchChange={handleSearchChange}
        range={range}
        onRangeChange={handleRangeChange}
        hasNewSinceRefresh={hasNewSinceRefresh}
        refreshing={refreshing}
        onRefresh={() => void fetchData(true)}
        onExportCsv={() => handleExportCsv()}
      >
        {view === "overview" ? (
          <OverviewView
            leads={overviewLeads}
            loading={loading}
            error={error}
            onRetry={() => void fetchData(false)}
            userEmail={userEmail}
            range={range}
            onExportCsv={() => handleExportCsv()}
            onSelectLead={(id) => setSelectedLeadId(id)}
            onMarkContacted={(id) => void handleStatusChange(id, "contacted")}
          />
        ) : (
          <LeadsView
            leads={listLeads}
            total={listTotal}
            pageSize={25}
            counts={counts}
            filters={filters}
            loading={loading}
            error={error}
            onRetry={() => void fetchData(false)}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
            onSelectLead={(id) => setSelectedLeadId(id)}
            onStatusChange={handleStatusChange}
            onBulkStatus={handleBulkStatus}
            onExportSelected={(ids) => handleExportCsv(ids)}
            onDeleteLead={handleDeleteLead}
          />
        )}
      </AdminShell>

      <LeadDrawer
        leadId={selectedLeadId}
        onClose={() => setSelectedLeadId(null)}
        onLeadUpdated={(updated) => {
          setOverviewLeads((prev) =>
            prev.map((l) => (l.id === updated.id ? updated : l))
          );
          setListLeads((prev) =>
            prev.map((l) => (l.id === updated.id ? updated : l))
          );
          void fetchData(true);
        }}
        onLeadDeleted={(deletedId) => {
          setOverviewLeads((prev) => prev.filter((l) => l.id !== deletedId));
          setListLeads((prev) => prev.filter((l) => l.id !== deletedId));
          void fetchData(true);
        }}
      />
    </>
  );
}

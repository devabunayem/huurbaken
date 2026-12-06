"use client";

import { useMemo } from "react";
import { m } from "framer-motion";
import { differenceInDays, format, subDays } from "date-fns";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Download,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CountUp } from "@/components/motion/CountUp";
import { Skeleton } from "@/components/ui/Skeleton";
import type { DateRangeKey, LeadRecord } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

interface OverviewViewProps {
  leads: LeadRecord[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  userEmail: string;
  range: DateRangeKey;
  onExportCsv: () => void;
  onSelectLead: (id: string) => void;
  onMarkContacted: (id: string) => void;
}

const CARD_BASE =
  "rounded-2xl border border-twilight/[0.08] bg-white p-6 shadow-[0_1px_2px_rgba(3,4,94,.04),0_8px_24px_rgba(3,4,94,.04)]";

const DONUT_COLORS = ["#03045E", "#0077B6", "#00B4D8", "#CAF0F8"];

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function extractCity(address: string): string {
  const parts = address.split(",");
  if (parts.length > 1) return parts[parts.length - 1].trim();
  const dotParts = address.split("·");
  if (dotParts.length > 1) return dotParts[dotParts.length - 1].trim();
  return "Other";
}

export function OverviewView({
  leads,
  loading,
  error,
  onRetry,
  userEmail,
  range,
  onExportCsv,
  onSelectLead,
  onMarkContacted,
}: OverviewViewProps) {
  const firstPart = userEmail.split("@")[0] || "Admin";
  const greeting = getTimeGreeting();

  const stats = useMemo(() => {
    const now = new Date();
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 45;
    const cutoff = range === "all" ? null : subDays(now, days);
    const prevCutoff = range === "all" ? null : subDays(now, days * 2);

    const periodLeads = cutoff
      ? leads.filter((l) => new Date(l.created_at) >= cutoff)
      : leads;
    const prevLeads =
      cutoff && prevCutoff
        ? leads.filter(
            (l) =>
              new Date(l.created_at) >= prevCutoff &&
              new Date(l.created_at) < cutoff
          )
        : [];

    const newInPeriod = periodLeads.filter((l) => l.status === "new").length;
    const prevNew = prevLeads.filter((l) => l.status === "new").length;
    const deltaPct =
      prevNew > 0 ? Math.round(((newInPeriod - prevNew) / prevNew) * 100) : 0;

    const allNewCount = leads.filter((l) => l.status === "new").length;
    const contactedPlusClosed = periodLeads.filter(
      (l) => l.status === "contacted" || l.status === "closed"
    ).length;
    const contactRate =
      periodLeads.length > 0
        ? Math.round((contactedPlusClosed / periodLeads.length) * 100)
        : 0;

    const portfolioValue = periodLeads.reduce((sum, l) => {
      if (l.estimate_min && l.estimate_max) {
        return sum + (Number(l.estimate_min) + Number(l.estimate_max)) / 2;
      }
      return sum;
    }, 0);

    // Leads over time buckets
    const chartBuckets: { date: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = subDays(now, i);
      const key = format(d, "yyyy-MM-dd");
      const label = format(d, "MMM d");
      const count = periodLeads.filter(
        (l) => format(new Date(l.created_at), "yyyy-MM-dd") === key
      ).length;
      chartBuckets.push({ date: label, count });
    }

    // Property type distribution
    const typeCounts = { house: 0, apartment: 0, building: 0 };
    periodLeads.forEach((l) => {
      if (l.property_type in typeCounts) {
        typeCounts[l.property_type] += 1;
      }
    });
    const totalForDonut = Math.max(1, periodLeads.length);
    const propertyDonut = [
      {
        name: "House",
        value: typeCounts.house,
        pct: Math.round((typeCounts.house / totalForDonut) * 100),
      },
      {
        name: "Apartment",
        value: typeCounts.apartment,
        pct: Math.round((typeCounts.apartment / totalForDonut) * 100),
      },
      {
        name: "Building",
        value: typeCounts.building,
        pct: Math.round((typeCounts.building / totalForDonut) * 100),
      },
    ];

    // Pipeline counts
    const pipeNew = periodLeads.filter((l) => l.status === "new").length;
    const pipeContacted = periodLeads.filter(
      (l) => l.status === "contacted"
    ).length;
    const pipeClosed = periodLeads.filter((l) => l.status === "closed").length;

    // Language split
    const nlCount = periodLeads.filter((l) => l.locale === "nl").length;
    const enCount = periodLeads.filter((l) => l.locale === "en").length;

    // Avg rent & Top 5 cities
    const rents = periodLeads
      .map((l) => Number(l.monthly_rent))
      .filter((r) => Number.isFinite(r) && r > 0);
    const avgRent =
      rents.length > 0
        ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length)
        : 0;

    const cityMap = new Map<string, number>();
    periodLeads.forEach((l) => {
      const city = extractCity(l.address);
      cityMap.set(city, (cityMap.get(city) || 0) + 1);
    });
    const topCities = Array.from(cityMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Oldest 5 leads still in New status
    const needsAttention = [...leads]
      .filter((l) => l.status === "new")
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      )
      .slice(0, 5);

    return {
      newInPeriod,
      deltaPct,
      allNewCount,
      totalInPeriod: periodLeads.length,
      contactRate,
      portfolioValue: Math.round(portfolioValue),
      chartBuckets,
      propertyDonut,
      pipeNew,
      pipeContacted,
      pipeClosed,
      nlCount,
      enCount,
      avgRent,
      topCities,
      needsAttention,
    };
  }, [leads, range]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-2xl lg:col-span-8" />
          <Skeleton className="h-80 rounded-2xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={CARD_BASE}>
        <p className="font-body text-sm text-twilight">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-lg bg-teal px-4 font-body text-xs font-medium text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* 1. Greeting Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-3xl font-normal tracking-tight text-twilight sm:text-4xl">
            {greeting}, {firstPart}
          </h1>
          <p className="mt-1 font-body text-sm text-twilight/70">
            {stats.allNewCount} new {stats.allNewCount === 1 ? "lead needs" : "leads need"} a call
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 self-start rounded-lg bg-teal px-4 font-body text-sm font-medium text-white transition-colors hover:bg-teal/90 sm:self-auto"
        >
          <Download className="h-4 w-4" strokeWidth={1.5} />
          Export CSV
        </button>
      </div>

      {/* 2. KPI Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: New leads + sparkline */}
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0 }}
          className={CARD_BASE}
        >
          <p className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
            New leads
          </p>
          <div className="mt-3 flex items-end justify-between gap-3">
            <span className="font-heading text-[44px] leading-none tabular-nums text-twilight">
              <CountUp value={stats.newInPeriod} />
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-xs font-medium tabular-nums",
                stats.deltaPct >= 0
                  ? "bg-[#E3F4EA] text-[#14532D]"
                  : "bg-twilight/[0.06] text-twilight/70"
              )}
            >
              {stats.deltaPct >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              {Math.abs(stats.deltaPct)}%
            </span>
          </div>
          <div className="mt-4 h-10 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartBuckets.slice(-14)}>
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0077B6"
                  strokeWidth={1.5}
                  fill="#CAF0F8"
                  fillOpacity={0.5}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </m.div>

        {/* KPI 2: Total leads */}
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className={CARD_BASE}
        >
          <p className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
            Total leads
          </p>
          <p className="mt-3 font-heading text-[44px] leading-none tabular-nums text-twilight">
            <CountUp value={stats.totalInPeriod} />
          </p>
          <p className="mt-4 font-body text-xs text-twilight/60">
            Selected period submissions
          </p>
        </m.div>

        {/* KPI 3: Contact rate */}
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          className={CARD_BASE}
        >
          <p className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
            Contact rate
          </p>
          <p className="mt-3 font-heading text-[44px] leading-none tabular-nums text-twilight">
            <CountUp value={stats.contactRate} suffix="%" />
          </p>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-twilight/10">
            <div
              className="h-full rounded-full bg-teal transition-all duration-500"
              style={{ width: `${stats.contactRate}%` }}
            />
          </div>
        </m.div>

        {/* KPI 4: Estimated portfolio value */}
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          className={CARD_BASE}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-body text-xs font-medium uppercase tracking-[0.08em] text-twilight/70">
              Portfolio value
            </p>
            <span className="font-body text-[11px] text-twilight/55">
              indicative
            </span>
          </div>
          <p className="mt-3 font-heading text-[36px] leading-none tabular-nums text-twilight sm:text-[40px]">
            € {stats.portfolioValue.toLocaleString("en-US")}
          </p>
          <p className="mt-4 font-body text-xs text-twilight/60">
            Sum of estimate midpoints
          </p>
        </m.div>
      </div>

      {/* 3. Charts Row (8 + 4 columns) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={cn(CARD_BASE, "lg:col-span-8")}>
          <h2 className="font-heading text-2xl font-normal text-twilight">
            Leads over time
          </h2>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartBuckets}>
                <defs>
                  <linearGradient id="hbAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#03045E" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#03045E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(3,4,94,0.08)"
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "rgba(3,4,94,0.6)" }}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "rgba(3,4,94,0.6)" }}
                  width={28}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid rgba(3,4,94,0.1)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0077B6"
                  strokeWidth={2}
                  fill="url(#hbAreaGrad)"
                  animationDuration={900}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={cn(CARD_BASE, "lg:col-span-4")}>
          <h2 className="font-heading text-2xl font-normal text-twilight">
            By property type
          </h2>
          <div className="mt-4 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.propertyDonut}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                  animationDuration={900}
                >
                  {stats.propertyDonut.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-2">
            {stats.propertyDonut.map((item, idx) => (
              <li
                key={item.name}
                className="flex items-center justify-between font-body text-xs"
              >
                <span className="flex items-center gap-2 text-twilight">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: DONUT_COLORS[idx] }}
                  />
                  {item.name}
                </span>
                <span className="tabular-nums text-twilight/70">
                  {item.value} ({item.pct}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Second Row (4 + 4 + 4 columns) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Pipeline */}
        <div className={cn(CARD_BASE, "lg:col-span-4")}>
          <h2 className="font-heading text-2xl font-normal text-twilight">
            Pipeline
          </h2>
          <div className="mt-5 space-y-4">
            {[
              { label: "New", count: stats.pipeNew, color: "bg-[#00B4D8]" },
              {
                label: "Contacted",
                count: stats.pipeContacted,
                color: "bg-[#E0A030]",
              },
              { label: "Closed", count: stats.pipeClosed, color: "bg-[#2F9E63]" },
            ].map((stage) => {
              const pct =
                stats.totalInPeriod > 0
                  ? Math.round((stage.count / stats.totalInPeriod) * 100)
                  : 0;
              return (
                <div key={stage.label}>
                  <div className="flex justify-between font-body text-xs">
                    <span className="text-twilight">{stage.label}</span>
                    <span className="tabular-nums text-twilight/70">
                      {stage.count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-twilight/[0.06]">
                    <div
                      className={cn("h-full rounded-full", stage.color)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div className={cn(CARD_BASE, "lg:col-span-4")}>
          <h2 className="font-heading text-2xl font-normal text-twilight">
            Language
          </h2>
          <div className="mt-6">
            <div className="flex justify-between font-body text-sm">
              <span className="font-medium text-twilight">
                NL{" "}
                <span className="tabular-nums text-twilight/65">
                  ({stats.nlCount})
                </span>
              </span>
              <span className="font-medium text-twilight">
                EN{" "}
                <span className="tabular-nums text-twilight/65">
                  ({stats.enCount})
                </span>
              </span>
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-cyan-100">
              <div
                className="h-full bg-twilight"
                style={{
                  width: `${
                    stats.totalInPeriod > 0
                      ? (stats.nlCount / stats.totalInPeriod) * 100
                      : 50
                  }%`,
                }}
              />
              <div
                className="h-full bg-teal"
                style={{
                  width: `${
                    stats.totalInPeriod > 0
                      ? (stats.enCount / stats.totalInPeriod) * 100
                      : 50
                  }%`,
                }}
              />
            </div>
            <p className="mt-6 font-body text-xs uppercase tracking-[0.08em] text-twilight/70">
              Average monthly rent
            </p>
            <p className="mt-1.5 font-heading text-3xl tabular-nums text-twilight">
              € {stats.avgRent.toLocaleString("en-US")}
            </p>
          </div>
        </div>

        {/* Top cities */}
        <div className={cn(CARD_BASE, "lg:col-span-4")}>
          <h2 className="font-heading text-2xl font-normal text-twilight">
            Top cities
          </h2>
          <div className="mt-5 space-y-3">
            {stats.topCities.length === 0 ? (
              <p className="font-body text-xs text-twilight/60">No data yet.</p>
            ) : (
              stats.topCities.map(([city, count]) => {
                const max = stats.topCities[0][1] || 1;
                return (
                  <div key={city}>
                    <div className="flex justify-between font-body text-xs">
                      <span className="truncate text-twilight">{city}</span>
                      <span className="tabular-nums text-twilight/70">
                        {count}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-twilight/[0.06]">
                      <div
                        className="h-full rounded-full bg-teal"
                        style={{ width: `${(count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 5. Needs attention */}
      <div className={CARD_BASE}>
        <h2 className="font-heading text-2xl font-normal text-twilight">
          Needs attention
        </h2>
        {stats.needsAttention.length === 0 ? (
          <div className="mt-5 flex items-center gap-3 py-4 font-body text-sm text-twilight/70">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2F9E63]" />
            All caught up. No new leads waiting for a call.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-twilight/[0.08]">
            {stats.needsAttention.map((lead) => {
              const daysWaiting = differenceInDays(
                new Date(),
                new Date(lead.created_at)
              );
              const isOverdue = daysWaiting > 2;
              return (
                <li
                  key={lead.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => onSelectLead(lead.id)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-body text-sm font-semibold text-twilight">
                        {lead.name}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-body text-[11px] font-medium tabular-nums",
                          isOverdue
                            ? "bg-[#FFF1D6] text-[#7A4B00]"
                            : "bg-twilight/[0.06] text-twilight/70"
                        )}
                      >
                        {daysWaiting === 0
                          ? "Today"
                          : `${daysWaiting} ${daysWaiting === 1 ? "day" : "days"} waiting`}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-body text-xs text-twilight/65">
                      {lead.address} · {lead.postcode}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onMarkContacted(lead.id)}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-lg border border-twilight/15 bg-white px-3 font-body text-xs font-medium text-twilight transition-colors hover:border-teal hover:bg-[#F4FCFE] sm:self-auto"
                  >
                    <Check className="h-3.5 w-3.5 text-teal" strokeWidth={1.5} />
                    Mark contacted
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </m.div>
  );
}

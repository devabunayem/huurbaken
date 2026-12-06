"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { m, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import {
  Download,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { AdminView, DateRangeKey } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  view: AdminView;
  onViewChange: (view: AdminView) => void;
  userEmail: string;
  newCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  range: DateRangeKey;
  onRangeChange: (range: DateRangeKey) => void;
  hasNewSinceRefresh: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onExportCsv: () => void;
  children: ReactNode;
}

const STORAGE_KEY = "hb_admin_sidebar_collapsed";

export function AdminShell({
  view,
  onViewChange,
  userEmail,
  newCount,
  search,
  onSearchChange,
  range,
  onRangeChange,
  hasNewSinceRefresh,
  refreshing,
  onRefresh,
  onExportCsv,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === "true") setCollapsed(true);
      } catch {
        // Ignore storage errors
      }
    });
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  // "/" shortcut focuses search field
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const pageTitle = view === "overview" ? "Overview" : "Leads";
  const todayLabel = format(new Date(), "EEEE, MMM d");

  const navItems: Array<{
    id: AdminView;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "leads", label: "Leads", icon: Inbox, badge: newCount },
  ];

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isRail = !isMobileDrawer && collapsed;
    return (
      <div className="flex h-full flex-col justify-between bg-twilight text-white">
        <div>
          {/* Brand header */}
          <div
            className={cn(
              "flex h-16 items-center border-b border-white/10 px-4",
              isRail ? "justify-center" : "justify-between"
            )}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/12 p-1.5">
                <Image
                  src="/brand/favicon.svg"
                  alt="Huurbaken"
                  width={20}
                  height={20}
                  className="h-full w-full brightness-0 invert"
                />
              </span>
              {!isRail && (
                <span className="font-heading text-2xl tracking-tight text-white">
                  Huurbaken
                </span>
              )}
            </div>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            ) : (
              !isRail && (
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  aria-label="Collapse sidebar"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )
            )}
          </div>

          {isRail && !isMobileDrawer && (
            <div className="flex justify-center pt-3">
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label="Expand sidebar"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-white/65 transition-colors hover:bg-white/10 hover:text-white"
              >
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Primary Nav */}
          <nav aria-label="Admin navigation" className="mt-5 space-y-1 px-2.5">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onViewChange(id);
                    if (isMobileDrawer) setMobileOpen(false);
                  }}
                  title={isRail ? label : undefined}
                  className={cn(
                    "relative flex h-11 w-full cursor-pointer items-center rounded-lg px-3 font-body text-sm font-medium transition-colors",
                    isRail ? "justify-center" : "justify-between",
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-surf"
                    />
                  )}
                  <span className="flex items-center gap-3">
                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
                    {!isRail && <span>{label}</span>}
                  </span>
                  {!isRail && badge !== undefined && badge > 0 && (
                    <span className="rounded-full bg-surf/20 px-2 py-0.5 font-body text-xs font-medium tabular-nums text-cyan-100">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom actions */}
        <div className="space-y-2 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onExportCsv}
            title={isRail ? "Export CSV" : undefined}
            className={cn(
              "flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 font-body text-sm text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white",
              isRail && "justify-center px-0"
            )}
          >
            <Download className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            {!isRail && <span>Export CSV</span>}
          </button>

          {!isRail && (
            <p className="truncate px-3 pt-1 font-body text-xs text-white/55">
              {userEmail}
            </p>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title={isRail ? "Sign out" : undefined}
            className={cn(
              "flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 font-body text-sm text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-50",
              isRail && "justify-center px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            {!isRail && <span>{signingOut ? "Signing out..." : "Sign out"}</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F4FCFE] text-twilight">
      {/* Desktop collapsible sidebar */}
      <m.aside
        animate={{ width: collapsed ? 72 : 248 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="hidden shrink-0 lg:block"
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </m.aside>

      {/* Mobile sidebar sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-twilight/30 backdrop-blur-[1px]"
            />
            <m.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-[264px]"
            >
              {sidebarContent(true)}
            </m.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (64px) */}
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-twilight/[0.08] bg-white px-4 py-2.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-twilight/10 text-twilight lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <div>
              <span className="font-heading text-2xl leading-none text-twilight">
                {pageTitle}
              </span>
              <span className="ml-3 hidden font-body text-xs text-twilight/55 sm:inline">
                {todayLabel}
              </span>
            </div>
          </div>

          {/* Center search field */}
          <div className="order-3 w-full md:order-2 md:max-w-xs lg:max-w-sm">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-twilight/45"
                strokeWidth={1.5}
              />
              <input
                ref={searchInputRef}
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search name, address, email"
                aria-label="Search leads"
                className="h-10 w-full rounded-lg border border-twilight/12 bg-[#F4FCFE]/60 pl-9 pr-8 font-body text-sm text-twilight placeholder:text-twilight/45 transition-colors focus:border-teal focus:bg-white focus:outline-none"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-twilight/15 bg-white px-1.5 py-0.5 font-mono text-[10px] text-twilight/55 sm:inline-block">
                /
              </kbd>
            </div>
          </div>

          {/* Right controls: date range + refresh */}
          <div className="order-2 flex items-center gap-2.5 md:order-3">
            <div
              role="group"
              aria-label="Date range"
              className="inline-flex rounded-lg border border-twilight/12 bg-[#F4FCFE] p-0.5"
            >
              {(
                [
                  { id: "7d", label: "7 days" },
                  { id: "30d", label: "30 days" },
                  { id: "all", label: "All time" },
                ] as const
              ).map(({ id, label }) => {
                const active = range === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onRangeChange(id)}
                    className={cn(
                      "cursor-pointer rounded-md px-2.5 py-1.5 font-body text-xs font-medium transition-colors",
                      active
                        ? "bg-white text-twilight shadow-xs"
                        : "text-twilight/65 hover:text-twilight"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onRefresh}
              aria-label="Refresh leads"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-twilight/12 bg-white text-twilight/75 transition-colors hover:border-twilight/25 hover:text-twilight"
            >
              <RefreshCw
                className={cn("h-4 w-4", refreshing && "animate-spin")}
                strokeWidth={1.5}
              />
              {hasNewSinceRefresh && (
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-8">
          <div className="space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

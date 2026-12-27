"use client";

import dynamic from "next/dynamic";
import { useState, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import {
  Building2,
  Compass,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  MAP_CITY_HUBS,
  type MapCityHub,
  type MapPropertyFilter,
} from "@/data/mapCities";
import { MOTION, useMotionProfile } from "@/lib/motion";

const HuurbakenMap3D = dynamic(
  () => import("@/components/map/HuurbakenMap3D").then((mod) => mod.HuurbakenMap3D),
  { ssr: false }
);

const FILTERS: MapPropertyFilter[] = ["all", "house", "apartment", "building"];

export function MapPageClient() {
  const t = useTranslations("mapPage");
  const { shouldReduceMotion } = useMotionProfile();

  const [selectedCityId, setSelectedCityId] = useState<MapCityHub["id"] | null>("amsterdam");
  const [propertyFilter, setPropertyFilter] = useState<MapPropertyFilter>("all");
  const [autoTour, setAutoTour] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [webGLError, setWebGLError] = useState(false);

  const selectedCity =
    MAP_CITY_HUBS.find((c) => c.id === selectedCityId) ?? null;

  const handleSelectCity = useCallback((cityId: MapCityHub["id"]) => {
    setSelectedCityId(cityId);
  }, []);

  const handleResetView = useCallback(() => {
    setAutoTour(false);
    setSelectedCityId(null);
  }, []);

  return (
    <section
      data-surface="dark"
      className="dark-surface relative min-h-[100dvh] w-full overflow-hidden bg-[#02052E] text-white"
    >
      {/* 3D WebGL Canvas or Resilient Fallback */}
      {!webGLError ? (
        <div className="absolute inset-0 h-full w-full">
          <HuurbakenMap3D
            selectedCityId={selectedCityId}
            propertyFilter={propertyFilter}
            autoTour={autoTour}
            reducedMotion={Boolean(shouldReduceMotion)}
            onSelectCity={handleSelectCity}
            onLoaded={() => setIsLoaded(true)}
            onWebGLError={() => setWebGLError(true)}
          />
        </div>
      ) : (
        <div className="relative z-10 mx-auto max-w-[1120px] px-6 pt-32 pb-20">
          <div className="rounded-2xl border border-white/15 bg-twilight/80 p-8 backdrop-blur-md">
            <p className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-surf">
              {t("eyebrow")}
            </p>
            <h1 className="mt-2 font-heading text-4xl text-white">{t("title")}</h1>
            <p className="mt-3 max-w-2xl font-body text-sm text-white/80">
              {t("fallbackNotice")}
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MAP_CITY_HUBS.map((city) => (
                <div
                  key={city.id}
                  className="rounded-xl border border-white/12 bg-white/5 p-5"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-2xl text-white">
                      {t(`cities.${city.id}.name`)}
                    </h2>
                    <span className="h-2.5 w-2.5 rounded-full bg-surf" />
                  </div>
                  <p className="mt-1 font-body text-xs text-white/70">
                    {t(`cities.${city.id}.region`)}
                  </p>
                  <p className="mt-3 font-body text-sm text-white/90">
                    {t(`cities.${city.id}.deal`)}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-cyan-100">
                    <span>
                      {city.acquiredCount} {t("stats.properties")}
                    </span>
                    <span>{city.portfolioLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Loading Overlay until GLB scenes mount */}
      {!webGLError && !isLoaded && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#02052E]/90 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-full border border-white/15 bg-twilight/90 px-5 py-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-surf opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-surf" />
            </span>
            <span className="font-body text-xs font-medium tracking-wide text-white/90">
              {t("loading")}
            </span>
          </div>
        </div>
      )}

      {/* Floating Cinematic HUD */}
      {!webGLError && (
        <div className="pointer-events-none relative z-10 flex min-h-[100dvh] flex-col justify-between px-4 pt-24 pb-6 md:px-8 md:pt-28 md:pb-8">
          {/* Top HUD Row: Title + Property Filters + Camera Controls */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="pointer-events-auto max-w-md rounded-2xl border border-white/12 bg-[#03045E]/72 p-4 backdrop-blur-md">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-surf">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("eyebrow")}</span>
              </div>
              <h1 className="mt-1 font-heading text-2xl leading-tight text-white md:text-3xl">
                {t("title")}
              </h1>
              <p className="mt-1.5 font-body text-xs leading-relaxed text-white/75 md:text-[13px]">
                {t("subtitle")}
              </p>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-white/12 bg-[#03045E]/72 p-2 backdrop-blur-md">
              {FILTERS.map((filterKey) => {
                const active = propertyFilter === filterKey;
                return (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setPropertyFilter(filterKey)}
                    className={`rounded-xl px-3 py-1.5 font-body text-xs font-medium transition-colors ${
                      active
                        ? "bg-teal text-white shadow-sm"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {t(`filters.${filterKey}`)}
                  </button>
                );
              })}

              <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />

              {!shouldReduceMotion && (
                <button
                  type="button"
                  onClick={() => setAutoTour((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-body text-xs font-medium transition-colors ${
                    autoTour
                      ? "bg-surf text-twilight"
                      : "bg-white/8 text-white/85 hover:bg-white/15"
                  }`}
                >
                  {autoTour ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{autoTour ? t("controls.pauseTour") : t("controls.autoTour")}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/8 px-3 py-1.5 font-body text-xs font-medium text-white/85 transition-colors hover:bg-white/15"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("controls.resetView")}</span>
              </button>
            </div>
          </div>

          {/* Bottom HUD Row: Selected City Detail Card + City Dock */}
          <div className="mt-auto flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            {/* Selected City Case Card */}
            <AnimatePresence mode="wait">
              {selectedCity ? (
                <m.div
                  key={selectedCity.id}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  transition={{ duration: 0.28, ease: MOTION.ease }}
                  className="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/14 bg-[#03045E]/82 p-5 shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-surf">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t(`cities.${selectedCity.id}.region`)}</span>
                      </div>
                      <h2 className="mt-1 font-heading text-3xl leading-none text-white">
                        {t(`cities.${selectedCity.id}.name`)}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-body text-[11px] font-medium text-cyan-100">
                      <span className="h-2 w-2 rounded-full bg-surf" />
                      {t("badgeActive")}
                    </span>
                  </div>

                  {/* Dummy Portfolio Metrics */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                    <div>
                      <p className="font-heading text-xl text-white tabular-nums">
                        {selectedCity.acquiredCount}+
                      </p>
                      <p className="font-body text-[10px] uppercase tracking-wider text-white/65">
                        {t("stats.properties")}
                      </p>
                    </div>
                    <div>
                      <p className="font-heading text-xl text-white tabular-nums">
                        {selectedCity.avgClosingDays}d
                      </p>
                      <p className="font-body text-[10px] uppercase tracking-wider text-white/65">
                        {t("stats.closing")}
                      </p>
                    </div>
                    <div>
                      <p className="font-heading text-xl text-surf tabular-nums">
                        {selectedCity.portfolioLabel}
                      </p>
                      <p className="font-body text-[10px] uppercase tracking-wider text-white/65">
                        {t("stats.volume")}
                      </p>
                    </div>
                  </div>

                  {/* Featured Case Deal */}
                  <div className="mt-4 flex items-start gap-2.5 text-xs text-white/85">
                    <Building2
                      className="mt-0.5 h-4 w-4 shrink-0 text-surf"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed">
                      {t(`cities.${selectedCity.id}.deal`)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <span className="font-body text-[11px] text-white/55">
                      {t("indicativeNote")}
                    </span>
                    <Link
                      href="/sell"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal px-4 py-2 font-body text-xs font-semibold text-white transition-colors hover:bg-surf hover:text-twilight"
                    >
                      <span>{t("ctaCity", { city: t(`cities.${selectedCity.id}.name`) })}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </m.div>
              ) : (
                <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#03045E]/72 px-4 py-3 text-xs text-white/80 backdrop-blur-md">
                  <Compass className="h-4 w-4 text-surf" aria-hidden="true" />
                  <span>{t("overviewHint")}</span>
                </div>
              )}
            </AnimatePresence>

            {/* City Quick-Jump Dock */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-white/12 bg-[#03045E]/78 p-2 backdrop-blur-md">
              {MAP_CITY_HUBS.map((city) => {
                const isSelected = selectedCityId === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setAutoTour(false);
                      setSelectedCityId(city.id);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-body text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-white text-twilight shadow-sm"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected ? "bg-teal" : "bg-surf"
                      }`}
                    />
                    <span>{t(`cities.${city.id}.name`)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

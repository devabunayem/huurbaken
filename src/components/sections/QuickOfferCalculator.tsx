"use client";

import { useState } from "react";
import { ArrowRight, Building2, Home, Landmark, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Link } from "@/i18n/navigation";
import {
  computeIndicativeEstimate,
  type EstimatePropertyType,
} from "@/lib/estimate";
import { cn } from "@/lib/utils";

const PROPERTY_TYPES: { key: EstimatePropertyType; Icon: typeof Home }[] = [
  { key: "house", Icon: Home },
  { key: "apartment", Icon: Building2 },
  { key: "building", Icon: Landmark },
];

const QUICK_RENTS = [1500, 2800, 5500];

export function QuickOfferCalculator() {
  const t = useTranslations("calculator");
  const locale = useLocale() === "nl" ? "nl-NL" : "en-NL";

  const [propertyType, setPropertyType] = useState<EstimatePropertyType>("house");
  const [monthlyRent, setMonthlyRent] = useState<number>(2200);

  const estimate = computeIndicativeEstimate(propertyType, true, monthlyRent);
  const midpoint = estimate ? (estimate.min + estimate.max) / 2 : 0;
  // Typical ~1.8% Dutch broker fee avoided in a direct sale
  const brokerSavings = Math.round((midpoint * 0.018) / 100) * 100;

  const formatEur = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="bg-[#F4FCFE] py-[72px] md:py-[96px]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <Reveal>
          <div className="grid gap-8 rounded-[20px] border border-twilight/10 bg-white p-6 shadow-[0_1px_2px_rgba(3,4,94,0.04),0_12px_32px_rgba(3,4,94,0.05)] md:grid-cols-12 md:p-10 lg:gap-12">
            {/* Left controls */}
            <div className="flex flex-col justify-between md:col-span-7">
              <div>
                <Eyebrow>{t("eyebrow")}</Eyebrow>
                <h2
                  id="calculator-heading"
                  className="mt-3 font-heading text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] tracking-tight text-twilight"
                >
                  {t("title")}
                </h2>
                <p className="mt-3 max-w-xl font-body text-[15px] leading-[1.6] text-twilight/75">
                  {t("subtitle")}
                </p>

                {/* Property type pills */}
                <div className="mt-7">
                  <p className="font-body text-[12px] font-semibold uppercase tracking-[0.08em] text-twilight/70">
                    {t("propertyTypeLabel")}
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                    {PROPERTY_TYPES.map(({ key, Icon }) => {
                      const active = propertyType === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setPropertyType(key)}
                          className={cn(
                            "flex items-center justify-center gap-2 rounded-xl border px-3 py-3 font-body text-xs font-medium transition-all sm:text-sm",
                            active
                              ? "border-twilight bg-twilight text-white shadow-sm"
                              : "border-twilight/12 bg-white text-twilight hover:border-teal/40 hover:bg-cyan-50"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t(`types.${key}`)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Monthly rent slider */}
                <div className="mt-7">
                  <div className="flex items-baseline justify-between gap-4">
                    <label
                      htmlFor="quick-rent-slider"
                      className="font-body text-[12px] font-semibold uppercase tracking-[0.08em] text-twilight/70"
                    >
                      {t("monthlyRentLabel")}
                    </label>
                    <span className="font-heading text-3xl text-twilight tabular-nums">
                      {formatEur(monthlyRent)}
                      <span className="font-body text-xs font-normal text-twilight/60">
                        {" "}
                        / {t("perMonth")}
                      </span>
                    </span>
                  </div>

                  <input
                    id="quick-rent-slider"
                    type="range"
                    min={750}
                    max={12000}
                    step={50}
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Number(e.target.value))}
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-cyan-100 accent-teal"
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-twilight/60">
                    <span className="tabular-nums">{formatEur(750)}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_RENTS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setMonthlyRent(preset)}
                          className={cn(
                            "rounded-lg border px-2.5 py-1 font-body text-[11px] font-medium tabular-nums transition-colors",
                            monthlyRent === preset
                              ? "border-teal bg-cyan-100/70 text-twilight"
                              : "border-twilight/10 bg-white text-twilight/70 hover:border-teal/40"
                          )}
                        >
                          {formatEur(preset)}
                        </button>
                      ))}
                    </div>
                    <span className="tabular-nums">{formatEur(12000)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right twilight result card */}
            <div className="flex flex-col justify-between rounded-2xl bg-twilight p-6 text-white md:col-span-5 md:p-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-cyan-100">
                  <span className="h-2 w-2 rounded-full bg-surf" />
                  <span>{t("resultBadge")}</span>
                </div>

                <p className="mt-5 font-body text-xs uppercase tracking-[0.08em] text-white/70">
                  {t("estimateLabel")}
                </p>
                {estimate && (
                  <p className="mt-2 font-heading text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.08] text-white tabular-nums">
                    {formatEur(estimate.min)} – {formatEur(estimate.max)}
                  </p>
                )}

                <div className="mt-5 space-y-2.5 border-t border-white/12 pt-5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-white/75">{t("brokerFeeLabel")}</span>
                    <span className="font-semibold text-surf tabular-nums">
                      €0 ({t("saved", { amount: formatEur(brokerSavings) })})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-white/75">{t("tenantLabel")}</span>
                    <span className="font-medium text-cyan-100">
                      {t("tenantValue")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href={{
                    pathname: "/sell",
                    query: { type: propertyType, rent: String(monthlyRent) },
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-5 py-3.5 font-body text-sm font-semibold text-white transition-colors hover:bg-surf hover:text-twilight"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{t("cta")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <p className="mt-3 text-center font-body text-[11px] leading-relaxed text-white/60">
                  {t("disclaimer")}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

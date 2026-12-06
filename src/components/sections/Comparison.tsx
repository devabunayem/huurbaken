"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MOTION, useMotionProfile } from "@/lib/motion";

type CellValue = "check" | "cross" | "text";

interface ComparisonRow {
  key: "row1" | "row2" | "row3" | "row4" | "row5" | "row6";
  huurbaken: CellValue;
  agent: CellValue;
}

const rows: ComparisonRow[] = [
  { key: "row1", huurbaken: "check", agent: "cross" },
  { key: "row2", huurbaken: "text", agent: "text" },
  { key: "row3", huurbaken: "check", agent: "cross" },
  { key: "row4", huurbaken: "check", agent: "cross" },
  { key: "row5", huurbaken: "check", agent: "check" },
  { key: "row6", huurbaken: "check", agent: "check" },
];

function AnimatedCheck({
  delay,
  label,
  shouldReduceMotion,
  isHighlight = false,
}: {
  delay: number;
  label: string;
  shouldReduceMotion: boolean;
  isHighlight?: boolean;
}) {
  return (
    <m.span
      initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: MOTION.viewport.margin }}
      transition={
        shouldReduceMotion
          ? { duration: 0.2 }
          : { ...MOTION.spring, delay }
      }
      className="inline-flex items-center justify-center"
      aria-label={label}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-[18px] w-[18px] transition-colors duration-300 ${
          isHighlight
            ? "text-surf"
            : "text-teal group-hover/cmp:text-surf"
        }`}
        aria-hidden="true"
      >
        <m.path
          d="M20 6 9 17l-5-5"
          initial={shouldReduceMotion ? undefined : { pathLength: 0 }}
          whileInView={shouldReduceMotion ? undefined : { pathLength: 1 }}
          viewport={{ once: true, margin: MOTION.viewport.margin }}
          transition={{
            duration: shouldReduceMotion ? 0.2 : 0.45,
            delay: shouldReduceMotion ? 0 : delay + 0.05,
            ease: MOTION.ease,
          }}
        />
      </svg>
    </m.span>
  );
}

export function Comparison() {
  const t = useTranslations("comparison");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  function renderValue(
    type: CellValue,
    rowKey: string,
    rowIdx: number,
    col: "huurbaken" | "agent"
  ) {
    if (type === "check") {
      // Stagger down Huurbaken column first, then Agent column
      const delay =
        col === "huurbaken" ? 0.2 + rowIdx * 0.1 : 0.7 + rowIdx * 0.1;
      return (
        <AnimatedCheck
          delay={delay}
          label={t("yesLabel")}
          shouldReduceMotion={shouldReduceMotion}
          isHighlight={col === "huurbaken"}
        />
      );
    }
    if (type === "cross") {
      return (
        <m.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: MOTION.viewport.margin }}
          transition={{
            duration: scaleDuration(MOTION.duration.fast),
            delay: shouldReduceMotion ? 0 : 0.15 + rowIdx * 0.08,
          }}
          className="inline-flex items-center justify-center"
          aria-label={t("noLabel")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px] text-twilight/40 transition-colors duration-300 group-hover/cmp:text-white/75"
            aria-hidden="true"
          >
            <m.path
              d="M18 6 6 18"
              initial={shouldReduceMotion ? undefined : { pathLength: 0 }}
              whileInView={shouldReduceMotion ? undefined : { pathLength: 1 }}
              viewport={{ once: true, margin: MOTION.viewport.margin }}
              transition={{
                duration: shouldReduceMotion ? 0.2 : 0.35,
                delay: shouldReduceMotion ? 0 : 0.15 + rowIdx * 0.08,
                ease: MOTION.ease,
              }}
            />
            <m.path
              d="m6 6 12 12"
              initial={shouldReduceMotion ? undefined : { pathLength: 0 }}
              whileInView={shouldReduceMotion ? undefined : { pathLength: 1 }}
              viewport={{ once: true, margin: MOTION.viewport.margin }}
              transition={{
                duration: shouldReduceMotion ? 0.2 : 0.35,
                delay: shouldReduceMotion ? 0 : 0.25 + rowIdx * 0.08,
                ease: MOTION.ease,
              }}
            />
          </svg>
        </m.span>
      );
    }
    return (
      <span
        className={`font-body text-[13px] font-medium transition-colors duration-300 sm:text-[14px] ${
          col === "huurbaken"
            ? "text-white"
            : "text-twilight group-hover/cmp:text-white"
        }`}
      >
        {t(`rows.${rowKey}.${col}`)}
      </span>
    );
  }

  return (
    <section
      aria-labelledby="comparison-heading"
      className="bg-cyan-50 pt-[calc(clamp(80px,10vw,140px)+40px)] pb-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div>
          <Reveal>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
          </Reveal>
          <SplitReveal
            as="h2"
            id="comparison-heading"
            text={t("title")}
            className="mt-3 max-w-[560px] font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight"
          />
          <Reveal delay={0.12}>
            <p className="mt-4 max-w-[480px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        <div className="mt-14 overflow-x-auto pb-2">
          <div
            role="table"
            aria-labelledby="comparison-heading"
            className="relative min-w-[560px] py-3"
          >
            {/* Highlight box draws in from top, then shadow fades in */}
            <m.div
              aria-hidden="true"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { clipPath: "inset(0 0 100% 0)" }
              }
              whileInView={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { clipPath: "inset(0 0 0% 0)" }
              }
              viewport={{ once: true, margin: MOTION.viewport.margin }}
              transition={{
                duration: scaleDuration(1),
                ease: MOTION.ease,
              }}
              className="pointer-events-none absolute inset-y-0 left-[41.1765%] w-[29.4118%] rounded-[14px] border-[1.5px] border-twilight bg-twilight"
            >
              <m.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: MOTION.viewport.margin }}
                transition={{
                  duration: scaleDuration(0.4),
                  delay: shouldReduceMotion ? 0 : 0.85,
                }}
                className="h-full w-full rounded-[14px] shadow-[0_12px_36px_rgba(3,4,94,0.22)]"
              />
            </m.div>

            {/* Header row */}
            <Reveal
              className="relative z-10 grid h-[96px] grid-cols-[1.4fr_1fr_1fr] items-end border-b border-twilight/10"
            >
              <div
                role="columnheader"
                className="pb-5 pr-4 font-heading text-[22px] leading-tight text-twilight"
              >
                {t("columns.feature")}
              </div>
              <div
                role="columnheader"
                className="flex h-full flex-col justify-end border-b border-white/15 px-3 pb-5 text-center"
              >
                <div className="font-heading text-[22px] leading-tight text-white">
                  {t("columns.huurbaken")}
                </div>
                <div className="mt-1 font-body text-[12px] text-white/75">
                  {t("columns.huurbakenSub")}
                </div>
              </div>
              <div role="columnheader" className="px-3 pb-5 text-center">
                <div className="font-heading text-[22px] leading-tight text-twilight">
                  {t("columns.agent")}
                </div>
                <div className="mt-1 font-body text-[12px] text-twilight/70">
                  {t("columns.agentSub")}
                </div>
              </div>
            </Reveal>

            {/* Data rows */}
            {rows.map((row, idx) => (
              <Reveal
                key={row.key}
                delay={idx * 0.08}
                className={`group/cmp relative z-10 grid h-[52px] grid-cols-[1.4fr_1fr_1fr] items-center rounded-[10px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:scale-[1.015] hover:bg-twilight hover:shadow-[0_10px_28px_rgba(3,4,94,0.18)] ${
                  idx < rows.length - 1 ? "border-b border-twilight/10 hover:border-transparent" : ""
                }`}
              >
                <div
                  role="rowheader"
                  className="pl-3 pr-4 font-body text-[13px] font-medium text-twilight transition-colors duration-300 group-hover/cmp:text-white sm:text-[14px]"
                >
                  {t(`rows.${row.key}.label`)}
                </div>
                <div
                  role="cell"
                  className={`flex h-full items-center justify-center px-3 ${
                    idx < rows.length - 1 ? "border-b border-white/15" : ""
                  }`}
                >
                  {renderValue(row.huurbaken, row.key, idx, "huurbaken")}
                </div>
                <div role="cell" className="flex items-center justify-center px-3">
                  {renderValue(row.agent, row.key, idx, "agent")}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

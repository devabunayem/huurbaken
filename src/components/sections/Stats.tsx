"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { MOTION, useMotionProfile } from "@/lib/motion";

const rowsConfig = [
  { key: "row1", type: "count", target: 142, suffix: "+" },
  { key: "row2", type: "count", target: 3, suffix: "" },
  { key: "row3", type: "count", target: 100, suffix: "%" },
  { key: "row4", type: "staticZero", target: 0, suffix: "" },
] as const;

export function Stats() {
  const t = useTranslations("stats");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  return (
    <section
      aria-labelledby="stats-heading"
      className="bg-cyan-50 py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <h2 id="stats-heading" className="sr-only">
          {t("heading")}
        </h2>

        <div>
          {rowsConfig.map((row, idx) => {
            const rowDelay = shouldReduceMotion ? 0 : idx * 0.12;
            return (
              <div key={row.key} className="relative">
                <m.div
                  aria-hidden="true"
                  initial={shouldReduceMotion ? { opacity: 0 } : { scaleX: 0 }}
                  whileInView={shouldReduceMotion ? { opacity: 1 } : { scaleX: 1 }}
                  viewport={{ once: true, margin: MOTION.viewport.margin }}
                  transition={{
                    duration: scaleDuration(1),
                    delay: rowDelay,
                    ease: MOTION.ease,
                  }}
                  className="h-px w-full origin-left bg-twilight/12"
                />

                <div className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12 md:items-center md:gap-8">
                  <div className="md:col-span-5">
                    {row.type === "staticZero" ? (
                      <m.span
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.9 }
                        }
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, margin: MOTION.viewport.margin }}
                        transition={{
                          duration: scaleDuration(MOTION.duration.base),
                          delay: rowDelay,
                          ease: MOTION.ease,
                        }}
                        className="inline-block font-heading text-[clamp(3.5rem,7vw,6rem)] leading-none text-twilight tabular-nums"
                      >
                        {t(`rows.${row.key}.value`)}
                      </m.span>
                    ) : (
                      <CountUp
                        value={row.target}
                        suffix={row.suffix}
                        className="font-heading text-[clamp(3.5rem,7vw,6rem)] leading-none text-twilight"
                      />
                    )}
                  </div>
                  <div className="md:col-span-6 md:col-start-7">
                    <Reveal delay={rowDelay + 0.15}>
                      <p className="font-body text-[14px] font-bold text-twilight">
                        {t(`rows.${row.key}.title`)}
                      </p>
                      <p className="mt-1 font-body text-[13px] leading-[1.6] text-twilight/75">
                        {t(`rows.${row.key}.description`)}
                      </p>
                    </Reveal>
                  </div>
                </div>
              </div>
            );
          })}

          <m.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 0 } : { scaleX: 0 }}
            whileInView={shouldReduceMotion ? { opacity: 1 } : { scaleX: 1 }}
            viewport={{ once: true, margin: MOTION.viewport.margin }}
            transition={{
              duration: scaleDuration(1),
              delay: shouldReduceMotion ? 0 : 0.36,
              ease: MOTION.ease,
            }}
            className="h-px w-full origin-left bg-twilight/12"
          />
        </div>
      </div>
    </section>
  );
}

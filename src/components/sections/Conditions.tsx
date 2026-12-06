"use client";

import Image from "next/image";
import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MOTION, useMotionProfile } from "@/lib/motion";

const conditionItems = [
  { key: "item1", iconSrc: "/images/icons/search.webp" },
  { key: "item2", iconSrc: "/images/icons/block.webp" },
  { key: "item3", iconSrc: "/images/icons/analytics.webp" },
  { key: "item4", iconSrc: "/images/icons/calendar.webp" },
] as const;

export function Conditions() {
  const t = useTranslations("conditions");
  const { shouldReduceMotion, smallY } = useMotionProfile();

  return (
    <section
      aria-labelledby="conditions-heading"
      className="relative z-10 bg-white py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        {/* Centered header */}
        <div className="mx-auto max-w-[680px] text-center">
          <Reveal>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
          </Reveal>
          <SplitReveal
            as="h2"
            id="conditions-heading"
            text={t("title")}
            className="mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight"
          />
          <Reveal delay={0.12}>
            <p className="mx-auto mt-4 max-w-[520px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        {/* Centered 2x2 grid with centered icon-top + text-below items */}
        <div className="mx-auto mt-16 grid max-w-[920px] grid-cols-1 gap-x-14 gap-y-14 md:grid-cols-2">
          {conditionItems.map(({ key, iconSrc }, idx) => (
            <article key={key} className="group/cond">
              <Reveal y={smallY} delay={idx * MOTION.stagger.items}>
                <div className="flex flex-col items-center text-center">
                  <m.div
                    initial={
                      shouldReduceMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }
                    }
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, margin: MOTION.viewport.margin }}
                    transition={
                      shouldReduceMotion ? { duration: 0.2 } : MOTION.spring
                    }
                    className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-twilight/10 transition-transform duration-300 group-hover/cond:scale-105"
                  >
                    <Image
                      src={iconSrc}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                      aria-hidden="true"
                    />
                  </m.div>

                  <h3 className="mt-5 font-heading text-[clamp(1.45rem,2.4vw,1.95rem)] leading-[1.15] text-twilight">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-2 max-w-[380px] font-body text-[14px] leading-[1.6] text-twilight/75">
                    {t(`items.${key}.description`)}
                  </p>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

const conditionItems = [
  { key: "item1", iconSrc: "/images/icons/search.webp" },
  { key: "item2", iconSrc: "/images/icons/block.webp" },
  { key: "item3", iconSrc: "/images/icons/analytics.webp" },
  { key: "item4", iconSrc: "/images/icons/calendar.webp" },
] as const;

export function Conditions() {
  const t = useTranslations("conditions");
  const { shouldReduceMotion, smallY } = useMotionProfile();
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;

    function updateClosest() {
      const centerY = window.innerHeight * 0.48;
      let closestIdx = 0;
      let closestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height / 2;
        const dist = Math.abs(elCenter - centerY);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIndex(closestIdx);
    }

    updateClosest();
    window.addEventListener("scroll", updateClosest, { passive: true });
    window.addEventListener("resize", updateClosest, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateClosest);
      window.removeEventListener("resize", updateClosest);
    };
  }, [shouldReduceMotion]);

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

        {/* Centered vertical list of horizontal icon-left + text-right rows */}
        <div className="mx-auto mt-14 flex max-w-[640px] flex-col gap-10">
          {conditionItems.map(({ key, iconSrc }, idx) => {
            const isFocused = shouldReduceMotion || activeIndex === idx;
            return (
              <article
                key={key}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className={cn(
                  "group/cond transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isFocused ? "opacity-100" : "opacity-45"
                )}
              >
                <Reveal y={smallY} delay={idx * MOTION.stagger.items}>
                  <div className="flex items-start gap-5">
                    <m.div
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }
                      }
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: MOTION.viewport.margin }}
                      transition={
                        shouldReduceMotion ? { duration: 0.2 } : MOTION.spring
                      }
                      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-twilight/10 transition-transform duration-300 group-hover/cond:scale-105"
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

                    <div className="min-w-0">
                      <h3 className="font-heading text-[clamp(1.4rem,2.4vw,1.9rem)] leading-[1.15] text-twilight">
                        {t(`items.${key}.title`)}
                      </h3>
                      <p className="mt-1.5 font-body text-[14px] leading-[1.6] text-twilight/75">
                        {t(`items.${key}.description`)}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

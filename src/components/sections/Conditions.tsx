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
  const { shouldReduceMotion, largeY } = useMotionProfile();
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [onDark, setOnDark] = useState(false);

  useEffect(() => {
    function handleBackdrop(event: Event) {
      const custom = event as CustomEvent<{ active?: boolean }>;
      setOnDark(Boolean(custom.detail?.active));
    }
    window.addEventListener("huurbaken:deep-backdrop", handleBackdrop);
    return () => window.removeEventListener("huurbaken:deep-backdrop", handleBackdrop);
  }, []);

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
      className="relative z-10 py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:sticky md:top-[120px] md:col-span-5 md:self-start">
            <Reveal>
              <Eyebrow
                className={cn(
                  "transition-colors duration-500",
                  onDark && "text-surf"
                )}
              >
                {t("eyebrow")}
              </Eyebrow>
            </Reveal>
            <SplitReveal
              as="h2"
              id="conditions-heading"
              text={t("title")}
              className={cn(
                "mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight transition-colors duration-500",
                onDark ? "text-white" : "text-twilight"
              )}
            />
            <Reveal delay={0.12}>
              <p
                className={cn(
                  "mt-4 font-body text-[15px] leading-[1.6] transition-colors duration-500 sm:text-[16px]",
                  onDark ? "text-cyan-100/85" : "text-twilight/75"
                )}
              >
                {t("body")}
              </p>
            </Reveal>
          </div>

          <div className="flex flex-col gap-14 md:col-span-6 md:col-start-7">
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
                    isFocused ? "opacity-100" : "opacity-40"
                  )}
                >
                  <Reveal y={largeY} delay={idx * MOTION.stagger.items}>
                    <m.div
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }
                      }
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: MOTION.viewport.margin }}
                      transition={
                        shouldReduceMotion ? { duration: 0.2 } : MOTION.spring
                      }
                      className={cn(
                        "flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 transition-all duration-300 group-hover/cond:scale-105",
                        onDark ? "ring-white/25" : "ring-twilight/10"
                      )}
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
                    <h3
                      className={cn(
                        "mt-4 font-heading text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.1] transition-colors duration-500",
                        onDark ? "text-white" : "text-twilight"
                      )}
                    >
                      {t(`items.${key}.title`)}
                    </h3>
                    <p
                      className={cn(
                        "mt-2.5 max-w-[460px] font-body text-[14px] leading-[1.6] transition-colors duration-500",
                        onDark ? "text-cyan-100/85" : "text-twilight/75"
                      )}
                    >
                      {t(`items.${key}.description`)}
                    </p>
                  </Reveal>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

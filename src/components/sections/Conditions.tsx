"use client";

import { useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

const conditionKeys = ["item1", "item2", "item3", "item4"] as const;

function ConditionIcon({
  itemKey,
  shouldReduceMotion,
}: {
  itemKey: (typeof conditionKeys)[number];
  shouldReduceMotion: boolean;
}) {
  const transition = {
    duration: shouldReduceMotion ? 0.2 : 0.8,
    ease: MOTION.ease,
  };
  const drawProps = shouldReduceMotion
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true, margin: MOTION.viewport.margin },
        transition,
      };

  const idlePulse = shouldReduceMotion
    ? {}
    : {
        animate: { opacity: [0.55, 1, 0.55], scale: [0.96, 1.04, 0.96] },
        transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const },
      };

  return (
    <m.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      animate={
        shouldReduceMotion
          ? undefined
          : { y: [0, -1.5, 0], rotate: [0, 1.5, 0, -1.5, 0] }
      }
      transition={
        shouldReduceMotion
          ? undefined
          : { duration: 5, repeat: Infinity, ease: "easeInOut" }
      }
      className="h-5 w-5 transition-transform duration-300 group-hover/cond:scale-110"
      aria-hidden="true"
    >
      {itemKey === "item1" && (
        <>
          <m.path
            d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"
            {...drawProps}
          />
          <m.path d="M14 2v4a2 2 0 0 0 2 2h4" {...drawProps} />
          <m.path d="M10 9H8" {...drawProps} {...idlePulse} />
          <m.path d="M16 13H8" {...drawProps} {...idlePulse} />
          <m.path d="M16 17H8" {...drawProps} {...idlePulse} />
        </>
      )}
      {itemKey === "item2" && (
        <>
          <m.circle cx="12" cy="12" r="10" {...drawProps} />
          <m.path d="m4.9 4.9 14.2 14.2" {...drawProps} {...idlePulse} />
        </>
      )}
      {itemKey === "item3" && (
        <>
          <m.rect width="20" height="12" x="2" y="6" rx="2" {...drawProps} />
          <m.circle cx="12" cy="12" r="2" {...drawProps} {...idlePulse} />
          <m.path d="M6 12h.01M18 12h.01" {...drawProps} />
        </>
      )}
      {itemKey === "item4" && (
        <>
          <m.path d="M8 2v4" {...drawProps} />
          <m.path d="M16 2v4" {...drawProps} />
          <m.rect width="18" height="18" x="3" y="4" rx="2" {...drawProps} />
          <m.path d="M3 10h18" {...drawProps} {...idlePulse} />
        </>
      )}
    </m.svg>
  );
}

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
            {conditionKeys.map((key, idx) => {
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
                        "flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-500",
                        onDark
                          ? "bg-white/15 text-surf group-hover/cond:bg-surf group-hover/cond:text-twilight"
                          : "bg-cyan-100 text-teal group-hover/cond:bg-teal group-hover/cond:text-white"
                      )}
                    >
                      <ConditionIcon
                        itemKey={key}
                        shouldReduceMotion={shouldReduceMotion}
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

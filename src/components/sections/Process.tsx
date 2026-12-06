"use client";

import { useEffect, useRef, useState } from "react";
import { m, useScroll } from "framer-motion";
import { useTranslations } from "next-intl";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

const stepKeys = [
  { key: "step1", num: 1 },
  { key: "step2", num: 2 },
  { key: "step3", num: 3 },
  { key: "step4", num: 4 },
] as const;

export function Process() {
  const t = useTranslations("process");
  const { shouldReduceMotion } = useMotionProfile();
  const listRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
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

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 65%", "end 65%"],
  });

  useEffect(() => {
    if (shouldReduceMotion) return;

    function updateClosest() {
      const centerY = window.innerHeight * 0.48;
      let closestIdx = 0;
      let closestDist = Infinity;

      stepRefs.current.forEach((el, idx) => {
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
      id="how-it-works"
      aria-labelledby="process-heading"
      className="relative z-10 scroll-mt-20 py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start md:gap-8">
          <div className="md:col-span-5">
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
              id="process-heading"
              text={t("title")}
              className={cn(
                "mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight transition-colors duration-500",
                onDark ? "text-white" : "text-twilight"
              )}
            />
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <Reveal delay={0.15}>
              <p
                className={cn(
                  "font-body text-[15px] leading-[1.6] transition-colors duration-500 sm:text-[16px] md:pt-7",
                  onDark ? "text-cyan-100/85" : "text-twilight/75"
                )}
              >
                {t("body")}
              </p>
            </Reveal>
          </div>
        </div>

        <div ref={listRef} className="relative mt-20 flex flex-col gap-16 pl-5 md:pl-0">
          {/* 1px vertical progress line beside step numbers */}
          <div
            aria-hidden="true"
            className={cn(
              "absolute bottom-2 left-0 top-2 w-px transition-colors duration-500 md:left-12",
              onDark ? "bg-white/20" : "bg-twilight/15"
            )}
          >
            <m.div
              style={{ scaleY: shouldReduceMotion ? 1 : scrollYProgress }}
              className={cn(
                "h-full w-full origin-top transition-colors duration-500",
                onDark ? "bg-surf" : "bg-teal"
              )}
            />
          </div>

          {stepKeys.map(({ key, num }, idx) => {
            const isFocused = shouldReduceMotion || activeIndex === idx;
            return (
              <div
                key={key}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                className={cn(
                  "grid grid-cols-1 gap-3 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:grid-cols-12 md:items-baseline md:gap-8",
                  isFocused ? "opacity-100" : "opacity-35"
                )}
              >
                <div className="md:col-span-5 md:pl-16">
                  <CountUp
                    value={num}
                    padZero={2}
                    duration={0.6}
                    className={cn(
                      "font-heading text-[24px] transition-colors duration-500",
                      onDark ? "text-white" : "text-twilight"
                    )}
                  />
                </div>
                <div className="md:col-span-6 md:col-start-7">
                  <SplitReveal
                    as="h3"
                    text={t(`steps.${key}.title`)}
                    className={cn(
                      "font-heading text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.15] transition-colors duration-500",
                      onDark ? "text-white" : "text-twilight"
                    )}
                  />
                  <Reveal delay={0.1}>
                    <p
                      className={cn(
                        "mt-2 font-body text-[14px] leading-[1.6] transition-colors duration-500",
                        onDark ? "text-cyan-100/85" : "text-twilight/75"
                      )}
                    >
                      {t(`steps.${key}.description`)}
                    </p>
                  </Reveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

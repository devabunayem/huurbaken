"use client";

import { useEffect, useRef } from "react";
import { m, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

const referenceConfig = [
  { key: "item1", align: "md:self-start", xOffset: -48 },
  { key: "item2", align: "md:self-end", xOffset: 48 },
  { key: "item3", align: "md:self-start", xOffset: -48 },
] as const;

interface ReferencesProps {
  images: (string | undefined)[];
}

export function References({ images }: ReferencesProps) {
  const t = useTranslations("references");
  const { isMobile, shouldReduceMotion } = useMotionProfile();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.3,
  });

  // Smoothly fade the full-screen deep twilight backdrop in as References enters
  // and back out to white as the section leaves the viewport.
  const backdropOpacity = useTransform(
    smoothProgress,
    [0.08, 0.22, 0.78, 0.92],
    [0, 1, 1, 0]
  );

  useMotionValueEvent(backdropOpacity, "change", (latest) => {
    window.dispatchEvent(
      new CustomEvent("huurbaken:deep-backdrop", {
        detail: { active: latest > 0.4 },
      })
    );
  });

  useEffect(() => {
    return () => {
      window.dispatchEvent(
        new CustomEvent("huurbaken:deep-backdrop", {
          detail: { active: false },
        })
      );
    };
  }, []);

  return (
    <section
      id="references"
      ref={sectionRef}
      aria-labelledby="references-heading"
      className={cn(
        "relative scroll-mt-20 py-[clamp(80px,10vw,140px)]",
        shouldReduceMotion ? "bg-twilight" : "bg-transparent"
      )}
    >
      {!shouldReduceMotion && (
        <m.div
          aria-hidden="true"
          style={{ opacity: backdropOpacity }}
          className="pointer-events-none fixed inset-0 z-0 bg-twilight"
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="text-center">
          <Reveal>
            <Eyebrow className="text-surf">{t("eyebrow")}</Eyebrow>
          </Reveal>
          <SplitReveal
            as="h2"
            id="references-heading"
            text={t("title")}
            className="mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-white"
          />
          <Reveal delay={0.12}>
            <p className="mx-auto mt-4 max-w-[460px] font-body text-[15px] leading-[1.6] text-cyan-100/85 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        <div className="mt-14 flex flex-col gap-8 md:gap-10">
          {referenceConfig.map(({ key, align, xOffset }, idx) => (
            <Reveal
              key={key}
              as="article"
              y={0}
              x={shouldReduceMotion ? 0 : isMobile ? (xOffset > 0 ? 16 : -16) : xOffset}
              className={cn(
                "group w-full overflow-hidden rounded-[16px] border border-twilight/[0.08] bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(3,4,94,0.08)] md:w-[56%]",
                align
              )}
            >
              <ImageReveal parallax className="w-full">
                <ImagePlaceholder
                  src={images[idx]}
                  alt={t(`items.${key}.alt`)}
                  aspect="aspect-[16/10]"
                  className="w-full transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  sizes="(max-width: 768px) 100vw, 672px"
                />
              </ImageReveal>
              <div className="p-6">
                <Reveal delay={0.2}>
                  <h3 className="font-heading text-[24px] leading-[1.2] text-twilight">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-2 font-body text-[13px] leading-[1.6] text-twilight/75">
                    {t(`items.${key}.description`)}
                  </p>
                </Reveal>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15} className="mt-12 flex justify-center">
          <ButtonLink href="/contact" variant="secondary" className="border-white/25 bg-white text-twilight hover:bg-cyan-100">
            <TextRoll label={t("cta")} />
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { RotatingBadge } from "@/components/motion/RotatingBadge";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { Link } from "@/i18n/navigation";
import { MOTION, useMotionProfile } from "@/lib/motion";

interface FinalCtaProps {
  imageSrc?: string;
}

export function FinalCta({ imageSrc }: FinalCtaProps) {
  const t = useTranslations("finalCta");
  const bandRef = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion, isMobile } = useMotionProfile();

  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ["start end", "center center"],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(0% 8% 0% 8% round 24px)", "inset(0% 0% 0% 0% round 0px)"]
  );
  const innerScale = useTransform(scrollYProgress, [0, 1], [1.15, 1]);

  const enableScrollExpand = !shouldReduceMotion && !isMobile;

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="border-t border-twilight/[0.08] bg-white pt-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[640px] px-6 text-center md:px-10">
        <Reveal>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
        </Reveal>
        <SplitReveal
          as="h2"
          id="final-cta-heading"
          text={t("title")}
          className="mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight"
        />
        <Reveal delay={0.12}>
          <p className="mx-auto mt-4 font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
            {t("body")}
          </p>
        </Reveal>

        <Reveal delay={0.2} className="mt-7 flex justify-center">
          <Magnetic>
            <Link
              href="/sell"
              className="group relative inline-flex h-[44px] items-center justify-center overflow-hidden rounded-lg bg-twilight px-5 font-body text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 hover:shadow-[0_8px_20px_rgba(3,4,94,0.18)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
            >
              {!shouldReduceMotion && (
                <m.span
                  aria-hidden="true"
                  initial={{ x: "-120%" }}
                  whileInView={{ x: "140%" }}
                  viewport={{ once: true, margin: MOTION.viewport.margin }}
                  transition={{ duration: 0.9, delay: 0.35, ease: MOTION.ease }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
              )}
              <TextRoll label={t("cta")} />
            </Link>
          </Magnetic>
        </Reveal>
      </div>

      <div ref={bandRef} className="relative mt-20 w-full">
        <div className="absolute -top-12 right-6 z-20 md:-top-16 md:right-12">
          <RotatingBadge
            text={t("badgeText")}
            ariaLabel={t("badgeLabel")}
          />
        </div>

        <m.div
          style={enableScrollExpand ? { clipPath } : undefined}
          className="w-full overflow-hidden"
        >
          <m.div
            style={enableScrollExpand ? { scale: innerScale } : undefined}
            className="w-full"
          >
            <ImagePlaceholder
              src={imageSrc}
              alt=""
              objectPosition="center 60%"
              className="h-[clamp(260px,32vw,460px)] w-full rounded-none"
              sizes="100vw"
            />
          </m.div>
        </m.div>
      </div>
    </section>
  );
}

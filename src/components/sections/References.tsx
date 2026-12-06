"use client";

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

  return (
    <section
      id="references"
      aria-labelledby="references-heading"
      className="relative scroll-mt-20 overflow-hidden bg-white"
    >
      {/* Top ocean wave transition: White -> Light Sky (#CAF0F8) -> Surf (#00B4D8) -> Deep Twilight (#03045E) */}
      <div aria-hidden="true" className="relative w-full leading-none">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-[72px] w-full sm:h-[110px] md:h-[140px]"
        >
          <defs>
            <linearGradient id="ref-wave-top-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CAF0F8" />
              <stop offset="100%" stopColor="#00B4D8" />
            </linearGradient>
            <linearGradient id="ref-wave-top-deep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0077B6" />
              <stop offset="100%" stopColor="#03045E" />
            </linearGradient>
          </defs>
          {/* Back soft cyan wave */}
          <path
            d="M0,48 C240,110 480,10 720,54 C960,98 1200,24 1440,68 L1440,160 L0,160 Z"
            fill="url(#ref-wave-top-mid)"
            opacity="0.75"
          />
          {/* Mid surf-to-teal wave */}
          <path
            d="M0,84 C320,24 620,124 960,72 C1180,38 1340,86 1440,94 L1440,160 L0,160 Z"
            fill="#00B4D8"
            opacity="0.65"
          />
          {/* Front deep ocean wave */}
          <path
            d="M0,112 C280,152 580,68 920,108 C1160,136 1320,92 1440,118 L1440,160 L0,160 Z"
            fill="url(#ref-wave-top-deep)"
          />
        </svg>
      </div>

      {/* Main ocean gradient body behind Recently bought + 3 cards + View all */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #03045E 0%, #0077B6 55%, #03045E 100%)",
        }}
        className="relative py-[clamp(48px,7vw,96px)]"
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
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
              <p className="mx-auto mt-4 max-w-[460px] font-body text-[15px] leading-[1.6] text-cyan-100/90 sm:text-[16px]">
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
                x={
                  shouldReduceMotion
                    ? 0
                    : isMobile
                      ? xOffset > 0
                        ? 16
                        : -16
                      : xOffset
                }
                className={cn(
                  "group w-full overflow-hidden rounded-[16px] border border-white/15 bg-white shadow-[0_18px_40px_rgba(3,4,94,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(3,4,94,0.38)] md:w-[56%]",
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
            <ButtonLink
              href="/contact"
              variant="secondary"
              className="border-white/25 bg-white text-twilight hover:bg-cyan-100"
            >
              <TextRoll label={t("cta")} />
            </ButtonLink>
          </Reveal>
        </div>
      </div>

      {/* Bottom ocean wave transition: Deep Twilight (#03045E) -> Surf (#00B4D8) -> Light Sky (#CAF0F8) -> White (#FFFFFF) */}
      <div aria-hidden="true" className="relative w-full bg-[#03045E] leading-none">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-[72px] w-full sm:h-[110px] md:h-[140px]"
        >
          <path
            d="M0,36 C280,96 580,12 920,64 C1160,100 1340,42 1440,60 L1440,160 L0,160 Z"
            fill="#00B4D8"
            opacity="0.55"
          />
          <path
            d="M0,74 C360,20 680,128 1020,76 C1220,44 1360,88 1440,96 L1440,160 L0,160 Z"
            fill="#CAF0F8"
            opacity="0.85"
          />
          <path
            d="M0,106 C300,152 620,76 980,114 C1200,138 1340,98 1440,118 L1440,160 L0,160 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    </section>
  );
}

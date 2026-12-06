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
      style={{
        background: [
          "radial-gradient(ellipse 75% 28% at 18% 30%, rgba(0, 180, 216, 0.24) 0%, transparent 70%)",
          "radial-gradient(ellipse 70% 30% at 85% 58%, rgba(0, 119, 182, 0.38) 0%, transparent 70%)",
          "radial-gradient(ellipse 80% 25% at 32% 80%, rgba(0, 180, 216, 0.18) 0%, transparent 70%)",
          "linear-gradient(180deg, #CAF0F8 0%, #00B4D8 9%, #0077B6 16%, #03045E 24%, #03045E 76%, #0077B6 84%, #00B4D8 91%, #CAF0F8 100%)",
        ].join(", "),
      }}
      className="relative scroll-mt-20 overflow-hidden pt-[clamp(170px,19vw,260px)] pb-[clamp(170px,19vw,260px)]"
    >
      {/* Top white stepped-ridge overlay with soft Gaussian blur so the mesh gradient rises in a zig-zag/stepped contour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[220px] sm:h-[260px] md:h-[300px]"
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <filter id="ref-ridge-blur-top" x="-10%" y="-20%" width="120%" height="150%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>
          {/* Solid top edge anchor so top 0px is 100% pure #FFFFFF */}
          <rect x="-40" y="-40" width="1520" height="56" fill="#FFFFFF" />
          {/* Blurred rising stepped-ridge silhouette matching sketch */}
          <path
            d="M-60,-20 L1500,-20 L1500,52 L1440,56 L1120,148 L1120,76 L640,162 L640,104 L280,192 Q255,148 228,170 L-60,236 Z"
            fill="#FFFFFF"
            filter="url(#ref-ridge-blur-top)"
          />
        </svg>
      </div>

      {/* Main content */}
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

      {/* Bottom white stepped-ridge overlay with soft Gaussian blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[220px] sm:h-[260px] md:h-[300px]"
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <filter id="ref-ridge-blur-bot" x="-10%" y="-30%" width="120%" height="150%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>
          <path
            d="M-60,280 L1500,280 L1500,24 L1120,118 L1120,56 L640,148 L640,92 L280,182 Q255,138 228,160 L-60,224 Z"
            fill="#FFFFFF"
            filter="url(#ref-ridge-blur-bot)"
          />
          {/* Solid bottom edge anchor so bottom 0px is 100% pure #FFFFFF */}
          <rect x="-40" y="242" width="1520" height="58" fill="#FFFFFF" />
        </svg>
      </div>
    </section>
  );
}

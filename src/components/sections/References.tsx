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
          "radial-gradient(ellipse 75% 28% at 18% 30%, rgba(0, 180, 216, 0.22) 0%, transparent 70%)",
          "radial-gradient(ellipse 70% 30% at 85% 58%, rgba(0, 119, 182, 0.36) 0%, transparent 70%)",
          "radial-gradient(ellipse 80% 25% at 32% 80%, rgba(0, 180, 216, 0.16) 0%, transparent 70%)",
          "linear-gradient(180deg, #FFFFFF 0%, #CAF0F8 5%, #00B4D8 10%, #0077B6 15%, #03045E 21%, #03045E 79%, #0077B6 85%, #00B4D8 90%, #CAF0F8 95%, #FFFFFF 100%)",
        ].join(", "),
      }}
      className="relative scroll-mt-20 overflow-hidden pt-[clamp(140px,16vw,230px)] pb-[clamp(140px,16vw,230px)]"
    >
      {/* Top organic blurred wave mesh (fades to transparent at top & bottom edges = zero hard seams) */}
      <div
        aria-hidden="true"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 74%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 74%, transparent 100%)",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[240px] sm:h-[290px] md:h-[340px]"
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <filter id="ref-mesh-top" x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <linearGradient id="ref-wave-a" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CAF0F8" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#00B4D8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0077B6" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="ref-wave-b" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00B4D8" stopOpacity="0.3" />
              <stop offset="55%" stopColor="#0077B6" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#03045E" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <path
            d="M-80,50 C260,150 560,0 880,76 C1160,142 1340,36 1520,84 L1520,260 L-80,260 Z"
            fill="url(#ref-wave-a)"
            filter="url(#ref-mesh-top)"
          />
          <path
            d="M-80,108 C300,32 640,174 980,98 C1220,44 1390,114 1520,126 L1520,260 L-80,260 Z"
            fill="url(#ref-wave-b)"
            filter="url(#ref-mesh-top)"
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

      {/* Bottom organic blurred wave mesh (fades to transparent at top & bottom edges = zero hard seams) */}
      <div
        aria-hidden="true"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 26%, black 78%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 26%, black 78%, transparent 100%)",
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] sm:h-[290px] md:h-[340px]"
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <filter id="ref-mesh-bot" x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <linearGradient id="ref-wave-c" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0077B6" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#00B4D8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#CAF0F8" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="ref-wave-d" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#03045E" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#00B4D8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#CAF0F8" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <path
            d="M-80,0 L1520,0 L1520,176 C1200,118 900,224 560,154 C280,96 80,192 -80,150 Z"
            fill="url(#ref-wave-c)"
            filter="url(#ref-mesh-bot)"
          />
          <path
            d="M-80,0 L1520,0 L1520,118 C1180,186 840,74 500,136 C260,180 60,104 -80,92 Z"
            fill="url(#ref-wave-d)"
            filter="url(#ref-mesh-bot)"
          />
        </svg>
      </div>
    </section>
  );
}

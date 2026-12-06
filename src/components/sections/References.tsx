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
      {/* Top wave mesh gradient: White -> #CAF0F8 -> #00B4D8 -> #0077B6 -> #03045E */}
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 18%, #CAF0F8 62%, #00B4D8 100%)",
        }}
        className="relative w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="block h-[110px] w-full sm:h-[150px] md:h-[200px]"
        >
          <defs>
            <filter id="ref-mesh-blur-top" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <linearGradient id="ref-top-g1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CAF0F8" stopOpacity="0" />
              <stop offset="45%" stopColor="#00B4D8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0077B6" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="ref-top-g2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00B4D8" stopOpacity="0.15" />
              <stop offset="55%" stopColor="#0077B6" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#03045E" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="ref-top-g3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0077B6" stopOpacity="0.82" />
              <stop offset="65%" stopColor="#03045E" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#03045E" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Soft blurred mesh waves */}
          <path
            d="M-60,40 C260,130 540,-10 860,62 C1140,124 1320,30 1500,72 L1500,240 L-60,240 Z"
            fill="url(#ref-top-g1)"
            filter="url(#ref-mesh-blur-top)"
          />
          <path
            d="M-60,88 C300,22 640,148 980,82 C1220,36 1380,96 1500,104 L1500,240 L-60,240 Z"
            fill="url(#ref-top-g2)"
            filter="url(#ref-mesh-blur-top)"
          />
          <path
            d="M-60,126 C280,174 600,82 940,128 C1180,160 1340,108 1500,134 L1500,240 L-60,240 Z"
            fill="url(#ref-top-g3)"
            filter="url(#ref-mesh-blur-top)"
          />
          {/* Seamless bottom anchor into #03045E */}
          <rect x="0" y="188" width="1440" height="32" fill="url(#ref-top-g3)" />
        </svg>
      </div>

      {/* Main ocean mesh gradient body behind Recently bought + 3 cards + View all */}
      <div
        style={{
          background: [
            "radial-gradient(ellipse 75% 45% at 15% 25%, rgba(0, 180, 216, 0.24) 0%, transparent 70%)",
            "radial-gradient(ellipse 70% 50% at 85% 60%, rgba(0, 119, 182, 0.42) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 45% at 35% 88%, rgba(0, 180, 216, 0.18) 0%, transparent 70%)",
            "linear-gradient(180deg, #03045E 0%, #03156E 50%, #03045E 100%)",
          ].join(", "),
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

      {/* Bottom wave mesh gradient: #03045E -> #0077B6 -> #00B4D8 -> #CAF0F8 -> White */}
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, #03045E 0%, #0077B6 38%, #CAF0F8 76%, #FFFFFF 100%)",
        }}
        className="relative w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="block h-[110px] w-full sm:h-[150px] md:h-[200px]"
        >
          <defs>
            <filter id="ref-mesh-blur-bot" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <linearGradient id="ref-bot-g1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0077B6" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#00B4D8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#CAF0F8" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="ref-bot-g2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00B4D8" stopOpacity="0.2" />
              <stop offset="55%" stopColor="#CAF0F8" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="ref-bot-g3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CAF0F8" stopOpacity="0.7" />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
          </defs>

          <path
            d="M-60,36 C280,108 580,8 920,66 C1180,110 1350,42 1500,64 L1500,240 L-60,240 Z"
            fill="url(#ref-bot-g1)"
            filter="url(#ref-mesh-blur-bot)"
          />
          <path
            d="M-60,86 C340,24 680,138 1020,84 C1240,50 1380,96 1500,108 L1500,240 L-60,240 Z"
            fill="url(#ref-bot-g2)"
            filter="url(#ref-mesh-blur-bot)"
          />
          <path
            d="M-60,130 C300,178 640,86 980,132 C1210,162 1350,112 1500,138 L1500,240 L-60,240 Z"
            fill="url(#ref-bot-g3)"
            filter="url(#ref-mesh-blur-bot)"
          />
          <rect x="0" y="188" width="1440" height="32" fill="#FFFFFF" />
        </svg>
      </div>
    </section>
  );
}

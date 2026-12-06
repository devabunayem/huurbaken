"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Skeleton } from "@/components/ui/Skeleton";
import { Link } from "@/i18n/navigation";

const WorldMap = dynamic(
  () => import("@/components/ui/map").then((mod) => mod.WorldMap),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="aspect-[2/1] w-full rounded-2xl" />
    ),
  }
);

interface FinalCtaProps {
  imageSrc?: string;
}

export function FinalCta({ imageSrc: _imageSrc }: FinalCtaProps) {
  void _imageSrc;
  const t = useTranslations("finalCta");

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative z-10 border-t border-twilight/[0.08] bg-white py-[clamp(72px,9vw,120px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="mx-auto max-w-[680px] text-center">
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
            <p className="mx-auto mt-4 max-w-[540px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.18} className="mt-12">
          <WorldMap />
        </Reveal>

        <Reveal delay={0.22} className="mt-10 flex flex-col items-center text-center">
          <Magnetic>
            <Link
              href="/sell"
              className="group relative inline-flex h-[48px] items-center justify-center overflow-hidden rounded-lg bg-twilight px-7 font-body text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 hover:shadow-[0_10px_24px_rgba(3,4,94,0.18)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
            >
              <TextRoll label={t("cta")} />
            </Link>
          </Magnetic>
          <p className="mt-3 font-body text-xs text-twilight/75">
            {t("ctaNote")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

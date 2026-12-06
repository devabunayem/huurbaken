"use client";

import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import HowItWorks, { type Step } from "@/components/ui/how-it-works";

const stepThemes = [
  { key: "step1", colorTheme: "teal" },
  { key: "step2", colorTheme: "twilight" },
  { key: "step3", colorTheme: "surf" },
  { key: "step4", colorTheme: "mist" },
] as const;

export function Process() {
  const t = useTranslations("process");

  const steps: Step[] = stepThemes.map(({ key, colorTheme }) => ({
    title: t(`steps.${key}.title`),
    description: t(`steps.${key}.description`),
    colorTheme,
  }));

  return (
    <section
      id="how-it-works"
      aria-labelledby="process-heading"
      className="relative z-10 scroll-mt-20 bg-white py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="mx-auto max-w-[680px] text-center">
          <Reveal>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
          </Reveal>
          <SplitReveal
            as="h2"
            id="process-heading"
            text={t("title")}
            className="mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight"
          />
          <Reveal delay={0.12}>
            <p className="mx-auto mt-4 max-w-[540px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        <div className="mt-12 md:mt-16">
          <HowItWorks features={steps} />
        </div>
      </div>
    </section>
  );
}

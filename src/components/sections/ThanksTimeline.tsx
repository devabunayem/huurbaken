"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { ButtonLink } from "@/components/ui/Button";
import { MOTION, useMotionProfile } from "@/lib/motion";

const stepKeys = ["step1", "step2", "step3"] as const;

export function ThanksTimeline() {
  const t = useTranslations("thanksPage");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  return (
    <div className="mx-auto max-w-2xl px-6 py-20 md:px-10">
      <div className="flex flex-col items-center text-center">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="h-16 w-16 text-teal"
          aria-hidden="true"
        >
          <m.circle
            cx="32"
            cy="32"
            r="28"
            stroke="currentColor"
            strokeWidth="2.5"
            initial={shouldReduceMotion ? undefined : { pathLength: 0 }}
            animate={shouldReduceMotion ? undefined : { pathLength: 1 }}
            transition={{ duration: scaleDuration(0.7), ease: MOTION.ease }}
          />
          <m.path
            d="M20 33l8 8 16-16"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={shouldReduceMotion ? undefined : { pathLength: 0 }}
            animate={shouldReduceMotion ? undefined : { pathLength: 1 }}
            transition={{
              duration: scaleDuration(0.45),
              delay: shouldReduceMotion ? 0 : 0.45,
              ease: MOTION.ease,
            }}
          />
        </svg>

        <SplitReveal
          as="h1"
          immediate
          delay={0.25}
          text={t("title")}
          className="mt-6 font-heading text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.08] text-twilight"
        />

        <Reveal immediate delay={0.4}>
          <p className="mt-4 max-w-md font-body text-[15px] leading-[1.6] text-twilight/75">
            {t("subtitle")}
          </p>
        </Reveal>
      </div>

      <div className="mt-14 rounded-2xl border border-twilight/10 bg-white p-6 sm:p-8">
        <h2 className="font-heading text-2xl text-twilight">{t("nextTitle")}</h2>

        <div className="relative mt-6 space-y-6 pl-7">
          <m.div
            aria-hidden="true"
            initial={shouldReduceMotion ? undefined : { scaleY: 0 }}
            animate={shouldReduceMotion ? undefined : { scaleY: 1 }}
            transition={{
              duration: scaleDuration(0.9),
              delay: shouldReduceMotion ? 0 : 0.4,
              ease: MOTION.ease,
            }}
            className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-twilight/20"
          />

          {stepKeys.map((key, idx) => (
            <Reveal
              key={key}
              immediate
              delay={0.45 + idx * 0.25}
              className="relative flex items-start gap-3"
            >
              <span className="absolute -left-7 top-1.5 flex h-3.5 w-3.5 items-center justify-center">
                {idx === 0 && !shouldReduceMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-surf/70" />
                )}
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    idx === 0 ? "bg-teal" : "bg-twilight/40"
                  }`}
                />
              </span>
              <p className="font-body text-[14px] leading-[1.6] text-twilight">
                {t(key)}
              </p>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <ButtonLink href="/" variant="secondary">
          <TextRoll label={t("backHome")} />
        </ButtonLink>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface StepColors {
  bg: string;
  text: string;
  border: string;
  pin?: string;
}

export interface Step {
  title: string;
  description: string;
  colorTheme?: "teal" | "twilight" | "surf" | "mist";
  colors?: StepColors;
}

export interface StepPosition {
  className?: string;
  rotate?: string;
}

export interface HowItWorksProps {
  features?: Step[];
  className?: string;
  stepPositions?: StepPosition[];
}

interface CardProps {
  number: string;
  title: string;
  description: string;
  colorTheme?: "teal" | "twilight" | "surf" | "mist";
  className?: string;
  rotate?: string;
  colors?: StepColors;
}

const Pin = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M16 3a1 1 0 0 1 .117 1.993l-.117 .007v4.764l1.894 3.789a1 1 0 0 1 .1 .331l.006 .116v2a1 1 0 0 1 -.883 .993l-.117 .007h-4v4a1 1 0 0 1 -1.993 .117l-.007 -.117v-4h-4a1 1 0 0 1 -.993 -.883l-.007 -.117v-2a1 1 0 0 1 .06 -.34l.046 -.107l1.894 -3.791v-4.762a1 1 0 0 1 -.117 -1.993l.117 -.007h8z" />
  </svg>
);

const THEME_STYLES: Record<NonNullable<CardProps["colorTheme"]>, Required<StepColors>> = {
  teal: {
    bg: "bg-[#F0FAFD]",
    text: "text-teal",
    border: "border-cyan-100",
    pin: "text-teal",
  },
  twilight: {
    bg: "bg-[#F3F6FC]",
    text: "text-twilight",
    border: "border-twilight/10",
    pin: "text-twilight",
  },
  surf: {
    bg: "bg-[#E8F7FB]",
    text: "text-[#006494]",
    border: "border-surf/30",
    pin: "text-surf",
  },
  mist: {
    bg: "bg-[#F6F9FC]",
    text: "text-teal",
    border: "border-twilight/10",
    pin: "text-twilight",
  },
};

const Card = ({
  number,
  title,
  description,
  colorTheme = "teal",
  className,
  rotate,
  colors: customColors,
}: CardProps) => {
  const theme = THEME_STYLES[colorTheme];
  const bgColor = customColors?.bg || theme.bg;
  const textColor = customColors?.text || theme.text;
  const borderColor = customColors?.border || theme.border;
  const pinColor = customColors?.pin || theme.pin;

  return (
    <div
      className={cn(
        "relative w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-30 hover:scale-[1.03] md:w-[300px]",
        rotate,
        className
      )}
    >
      <div className="rounded-[24px] border border-twilight/10 bg-white p-2.5 shadow-[0_16px_38px_-14px_rgba(3,4,94,0.14)]">
        <Pin className={cn("z-20 mx-auto mb-5 h-7 w-7", pinColor)} />
        <div
          className={cn(
            "relative flex h-full flex-col overflow-hidden rounded-[16px] border p-5",
            bgColor,
            borderColor
          )}
        >
          <span
            className={cn(
              "mb-4 font-heading text-[2.4rem] italic leading-none tracking-tight",
              textColor
            )}
          >
            {number}
          </span>
          <h3 className="mb-2.5 font-heading text-[1.6rem] leading-[1.12] tracking-tight text-twilight">
            {title}
          </h3>
          <p className="font-body text-[14px] leading-[1.6] text-twilight/75">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

const DEFAULT_CARD_POSITIONS: StepPosition[] = [
  { className: "md:absolute md:top-0 md:left-[10%]", rotate: "md:rotate-[4deg]" },
  {
    className: "md:absolute md:top-[120px] md:right-[10%]",
    rotate: "md:-rotate-[4deg]",
  },
  { className: "md:absolute md:top-[420px] md:left-[10%]", rotate: "md:rotate-[4deg]" },
  {
    className: "md:absolute md:top-[530px] md:right-[10%]",
    rotate: "md:-rotate-[4deg]",
  },
];

const DEFAULT_THEMES: NonNullable<Step["colorTheme"]>[] = [
  "teal",
  "twilight",
  "surf",
  "mist",
];

export default function HowItWorks({
  features,
  className,
  stepPositions,
}: HowItWorksProps) {
  const { shouldReduceMotion } = useMotionProfile();

  const defaultFeatures: Step[] = [
    {
      title: "Tell us about your property",
      description:
        "Share the address, current rent, and lease details. A 15-minute call is usually all we need to see if it's a fit.",
      colorTheme: "teal",
    },
    {
      title: "Get a written offer in 3 working days",
      description:
        "We review your lease, rental income, and maintenance history, then send you a clear written offer with full transparency.",
      colorTheme: "twilight",
    },
    {
      title: "Quick walkthrough & final offer",
      description:
        "With your tenant's permission, we visit the property together. Everything is agreed in writing before you sign.",
      colorTheme: "surf",
    },
    {
      title: "Smooth handover at the notary",
      description:
        "You choose the closing date. You keep the rent right up to transfer day, and we seamlessly take over the lease.",
      colorTheme: "mist",
    },
  ];

  const data = (features && features.length > 0 ? features : defaultFeatures).slice(0, 4);
  const positions = stepPositions || DEFAULT_CARD_POSITIONS;

  let height = 860;
  if (data.length === 1) height = 380;
  else if (data.length === 2) height = 470;
  else if (data.length === 3) height = 760;

  return (
    <LazyMotion features={domAnimation}>
      <div className={cn("relative bg-white py-10 md:py-14", className)}>
        {/* Subtle ruled-paper backdrop blended into white */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage: "linear-gradient(#03045E 1px, transparent 1px)",
            backgroundSize: "100% 32px",
            marginTop: "4px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-transparent to-white"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent md:w-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent md:w-40"
        />

        <div className="relative z-10 mx-auto max-w-[1000px]">
          <div
            className="relative mx-auto flex h-auto w-full flex-col space-y-8 md:block md:h-[var(--md-height)] md:space-y-0"
            style={{ "--md-height": `${height}px` } as React.CSSProperties}
          >
            {data.length > 1 && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-0 hidden h-full w-full md:block"
                viewBox={`0 0 1000 ${height}`}
                preserveAspectRatio="none"
              >
                {(() => {
                  const pathD = data.reduce((acc, _, index) => {
                    if (index >= data.length - 1) return acc;
                    if (index === 0)
                      return "M 290 150 C 500 150, 540 270, 710 270";
                    if (index === 1)
                      return acc + " C 840 270, 500 350, 290 460";
                    if (index === 2)
                      return acc + " C 290 590, 540 690, 720 690";
                    return acc;
                  }, "");
                  return (
                    <m.path
                      d={pathD}
                      stroke="rgba(0, 119, 182, 0.35)"
                      strokeWidth="2"
                      strokeDasharray="8 6"
                      fill="none"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      initial={{ strokeDashoffset: 0 }}
                      animate={
                        shouldReduceMotion ? undefined : { strokeDashoffset: -140 }
                      }
                      transition={
                        shouldReduceMotion
                          ? undefined
                          : {
                              duration: 3,
                              repeat: Infinity,
                              ease: "linear",
                            }
                      }
                    />
                  );
                })()}
              </svg>
            )}

            {data.map((step, index) => {
              const position = positions[index % positions.length];
              const theme =
                step.colorTheme || DEFAULT_THEMES[index % DEFAULT_THEMES.length];

              return (
                <Card
                  key={step.title}
                  number={`0${index + 1}`}
                  title={step.title}
                  description={step.description}
                  colorTheme={theme}
                  colors={step.colors}
                  rotate={position.rotate}
                  className={position.className}
                />
              );
            })}
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}

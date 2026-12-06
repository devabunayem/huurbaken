"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollVelocity } from "@/components/motion/ScrollVelocity";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Link } from "@/i18n/navigation";
import { IMAGE_LQIP } from "@/lib/image-lqip";
import { MOTION } from "@/lib/motion";

interface HeroProps {
  hasHeroImage: boolean;
}

interface ViewportSize {
  width: number;
  height: number;
}

export function Hero({ hasHeroImage }: HeroProps) {
  const t = useTranslations("hero");
  const outerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [viewport, setViewport] = useState<ViewportSize | null>(null);
  const [textHidden, setTextHidden] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [showVelocity, setShowVelocity] = useState(false);

  useEffect(() => {
    function updateViewport() {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  });

  useMotionValueEvent(p, "change", (latest) => {
    setTextHidden(latest > 0.35);
    setShowVelocity(latest > 0.78);
    const pinnedNow = latest > 0.001 && latest < 0.999;
    setIsPinned(pinnedNow);

    if (shouldReduceMotion) return;
    const rect = outerRef.current?.getBoundingClientRect();
    const isOverDarkHero = latest > 0.8 && (rect ? rect.bottom > 64 : true);
    window.dispatchEvent(
      new CustomEvent("huurbaken:header-theme", {
        detail: { onDark: isOverDarkHero, pinned: pinnedNow },
      })
    );
  });

  useEffect(() => {
    return () => {
      window.dispatchEvent(
        new CustomEvent("huurbaken:header-theme", {
          detail: { onDark: false, pinned: false },
        })
      );
    };
  }, []);

  const vw = viewport?.width ?? 1280;
  const vh = viewport?.height ?? 800;
  const isMobile = vw < 768;

  const startWidth = isMobile ? vw * 0.92 : Math.min(1100, vw * 0.9);
  const startHeight = isMobile
    ? Math.min(startWidth * 1.25, vh * 0.56)
    : Math.min(startWidth / 2, vh * 0.52);
  const startY = isMobile
    ? Math.max(vh * 0.71, 560)
    : Math.max(vh * 0.71, 568);

  const textOpacity = useTransform(p, [0, 0.35], [1, 0]);
  const textScale = useTransform(p, [0, 0.35], [1, 0.92]);
  const textY = useTransform(p, [0, 0.35], [0, -40]);
  const textFilter = useTransform(p, [0, 0.35], ["blur(0px)", "blur(6px)"]);
  const scrollHintOpacity = useTransform(p, [0, 0.05], [1, 0]);

  // Clouds scroll motion: fade out between p=0.35 and p=0.6
  const cloud1ScrollX = useTransform(p, [0, 0.4], ["0vw", isMobile ? "-9vw" : "-18vw"]);
  const cloud2ScrollX = useTransform(p, [0, 0.4], ["0vw", isMobile ? "12vw" : "24vw"]);
  const cloudScrollOpacity = useTransform(p, [0.35, 0.6], [1, 0]);

  // Synchronize y and height over [0, 0.8] so the bottom stays anchored at/below the viewport
  // and the card expands smoothly from bottom to top without ever leaving a gap below.
  const cardY = useTransform(p, [0, 0.8], [startY, 0]);
  const cardWidth = useTransform(p, [0.1, 0.8], [startWidth, vw]);
  const cardHeight = useTransform(p, [0, 0.8], [startHeight, vh]);
  const cardRadius = useTransform(p, [0.15, 0.8], [28, 0]);
  const innerImageScale = useTransform(p, [0, 1], [1.12, 1]);
  const overlayOpacity = useTransform(p, [0.6, 0.9], [0, 1]);

  const revealEyebrowOpacity = useTransform(p, [0.76, 0.86], [0, 1]);
  const revealEyebrowY = useTransform(p, [0.76, 0.86], [24, 0]);

  const chip1Opacity = useTransform(p, [0.79, 0.89], [0, 1]);
  const chip1Y = useTransform(p, [0.79, 0.89], [24, 0]);

  const chip2Opacity = useTransform(p, [0.82, 0.92], [0, 1]);
  const chip2Y = useTransform(p, [0.82, 0.92], [24, 0]);

  const chip3Opacity = useTransform(p, [0.85, 0.95], [0, 1]);
  const chip3Y = useTransform(p, [0.85, 0.95], [24, 0]);

  const velocityOpacity = useTransform(p, [0.78, 0.92], [0, 1]);
  const velocityY = useTransform(p, [0.78, 0.92], [20, 0]);

  const chips = [
    { label: t("reveal.chip1"), opacity: chip1Opacity, y: chip1Y },
    { label: t("reveal.chip2"), opacity: chip2Opacity, y: chip2Y },
    { label: t("reveal.chip3"), opacity: chip3Opacity, y: chip3Y },
  ];

  const h1Segments = [
    { text: t("h1a") },
    {
      text: t("h1b"),
      italic: true,
      className: "text-teal",
      delayOffset: 0.2,
      lineBreakBefore: true,
    },
  ];

  const skyGradientStyle = {
    background: "linear-gradient(180deg, #CAF0F8 0%, #00B4D8 65%, #FFFFFF 100%)",
  };

  if (shouldReduceMotion) {
    return (
      <section
        id="hero"
        style={skyGradientStyle}
        className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[10%] left-[-6vw] z-[5] w-[70vw] opacity-90 md:left-[-2vw] md:w-[38vw]"
        >
          <Image
            src="/images/clouds/cloud-1.png"
            alt=""
            width={2400}
            height={1000}
            sizes="(max-width: 768px) 70vw, 38vw"
            className="h-auto w-full"
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 text-center sm:px-6">
          <p className="font-body text-[12px] font-medium tracking-[0.02em] text-twilight/70">
            {t("eyebrow")}
          </p>
          <h1 className="mt-4 max-w-[900px] font-heading text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.05] tracking-tight text-twilight">
            {t("h1a")}
            <br />
            <em className="italic text-teal">{t("h1b")}</em>
          </h1>
          <p className="mt-5 max-w-[560px] font-body text-[16px] leading-[1.6] text-twilight/75 sm:text-[17px]">
            {t("body")}
          </p>

          <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/sell"
              className="inline-flex h-[44px] w-full items-center justify-center rounded-lg bg-twilight px-5 font-body text-[15px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-twilight/90 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:w-auto"
            >
              {t("cta1")}
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex h-[44px] w-full items-center justify-center rounded-lg border border-twilight/15 bg-cyan-100 px-5 font-body text-[15px] font-medium text-twilight transition-all hover:-translate-y-0.5 hover:bg-cyan-100/80 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:w-auto"
            >
              {t("cta2")}
            </a>
          </div>

          <div className="relative mt-12 aspect-[4/5] w-[92vw] overflow-hidden rounded-[28px] md:aspect-[2/1] md:w-[min(1100px,90vw)]">
            {hasHeroImage ? (
              <>
                <Image
                  src="/images/hero-v2.webp"
                  alt={t("imageAlt")}
                  fill
                  priority
                  sizes="100vw"
                  quality={80}
                  placeholder="blur"
                  blurDataURL={IMAGE_LQIP["/images/hero.webp"]}
                  className="hidden object-cover object-[center_40%] md:block"
                />
                <Image
                  src="/images/hero-mobile-v2.webp"
                  alt={t("imageAlt")}
                  fill
                  priority
                  sizes="100vw"
                  quality={80}
                  placeholder="blur"
                  blurDataURL={IMAGE_LQIP["/images/hero-mobile.webp"]}
                  className="block object-cover object-[center_40%] md:hidden"
                />
              </>
            ) : (
              <div
                aria-label={t("imageAlt")}
                className="h-full w-full bg-gradient-to-br from-twilight via-teal to-surf"
              />
            )}
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <p className="font-body text-[13px] font-medium tracking-[0.02em] text-twilight/75">
              {t("reveal.eyebrow")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {chips.map((chip) => (
                <span
                  key={chip.label}
                  className="rounded-full border border-twilight/15 bg-cyan-100 px-4 py-2 font-body text-sm font-medium text-twilight"
                >
                  {chip.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero"
      ref={outerRef}
      style={skyGradientStyle}
      className="relative -mt-16 h-[250vh] md:h-[300vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Cloud 1: back layer (z-5, behind headline), left side */}
        <m.div
          aria-hidden="true"
          style={{
            x: cloud1ScrollX,
            opacity: cloudScrollOpacity,
            willChange: isPinned ? "transform, opacity" : "auto",
          }}
          className="pointer-events-none absolute top-[10%] left-[-6vw] z-[5] w-[70vw] md:top-[12%] md:left-[-3vw] md:w-[38vw]"
        >
          <m.div
            initial={{ x: isMobile ? "-15vw" : "-30vw", opacity: 0 }}
            animate={{ x: 0, opacity: 0.95 }}
            transition={{ duration: 2.4, ease: MOTION.ease }}
          >
            <m.div
              animate={{
                x: isMobile ? [-9, 9] : [-18, 18],
                y: isMobile ? [-3, 3] : [-6, 6],
              }}
              transition={{
                duration: 18,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
            >
              <Image
                src="/images/clouds/cloud-1.png"
                alt=""
                width={2400}
                height={1000}
                sizes="(max-width: 768px) 70vw, 38vw"
                className="h-auto w-full select-none"
              />
            </m.div>
          </m.div>
        </m.div>

        {/* Text layer (z-10, goes behind the rising image layer) */}
        <m.div
          style={{
            opacity: textOpacity,
            scale: textScale,
            y: textY,
            filter: textFilter,
            willChange: isPinned ? "transform, opacity, filter" : "auto",
          }}
          className={`relative z-10 mx-auto flex h-[71svh] max-w-6xl flex-col items-center justify-center px-4 pt-[72px] text-center sm:px-6 ${
            textHidden ? "pointer-events-none" : ""
          }`}
        >
          <Reveal immediate delay={0.1}>
            <p className="font-body text-[12px] font-medium tracking-[0.02em] text-twilight/70">
              {t("eyebrow")}
            </p>
          </Reveal>

          <SplitReveal
            as="h1"
            immediate
            delay={0.15}
            segments={h1Segments}
            className="mt-3.5 max-w-[900px] font-heading text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.05] tracking-tight text-twilight"
          />

          <Reveal immediate delay={0.35}>
            <p className="mt-4 max-w-[560px] font-body text-[16px] leading-[1.6] text-twilight/75 sm:text-[17px]">
              {t("body")}
            </p>
          </Reveal>

          <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Reveal immediate delay={0.42} className="w-full sm:w-auto">
              <Magnetic className="w-full sm:w-auto">
                <Link
                  href="/sell"
                  className="group inline-flex h-[44px] w-full items-center justify-center rounded-lg bg-twilight px-5 font-body text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 hover:shadow-[0_8px_20px_rgba(3,4,94,0.18)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:w-auto"
                >
                  <TextRoll label={t("cta1")} />
                </Link>
              </Magnetic>
            </Reveal>

            <Reveal immediate delay={0.5} className="w-full sm:w-auto">
              <a
                href="#how-it-works"
                className="group inline-flex h-[44px] w-full items-center justify-center rounded-lg border border-twilight/15 bg-cyan-100 px-5 font-body text-[15px] font-medium text-twilight transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-100/80 hover:shadow-[0_6px_16px_rgba(3,4,94,0.08)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:w-auto"
              >
                <TextRoll label={t("cta2")} />
              </a>
            </Reveal>
          </div>

          <m.div
            style={{ opacity: scrollHintOpacity }}
            aria-hidden="true"
            className="hidden flex-col items-center md:absolute md:bottom-3 md:flex"
          >
            <div className="relative h-8 w-px overflow-hidden bg-twilight/20">
              <m.span
                animate={{ y: [-4, 32] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: MOTION.easeInOut,
                }}
                className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-teal"
              />
            </div>
          </m.div>
        </m.div>

        {/* Image layer (z-20, rises above text and expands to full screen) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex justify-center">
          <m.div
            style={
              viewport
                ? {
                    y: cardY,
                    width: cardWidth,
                    height: cardHeight,
                    borderRadius: cardRadius,
                    willChange: isPinned
                      ? "transform, width, height, border-radius"
                      : "auto",
                  }
                : undefined
            }
            initial={{ opacity: 0, y: startY + 80 }}
            animate={{ opacity: 1, y: startY }}
            transition={{
              opacity: { duration: MOTION.duration.hero, ease: MOTION.ease },
              y: { duration: MOTION.duration.hero, ease: MOTION.ease },
            }}
            className={`pointer-events-auto relative h-[56svh] w-[92vw] overflow-hidden rounded-[28px] md:h-[52svh] md:w-[min(1100px,90vw)] ${
              viewport ? "" : "translate-y-[71svh] md:translate-y-[71svh]"
            }`}
          >
            <m.div
              style={{
                scale: innerImageScale,
                willChange: isPinned ? "transform" : "auto",
              }}
              className="relative h-full w-full"
            >
              {hasHeroImage ? (
                <>
                  <Image
                    src="/images/hero-v2.webp"
                    alt={t("imageAlt")}
                    fill
                    priority
                    sizes="100vw"
                    quality={80}
                    placeholder="blur"
                    blurDataURL={IMAGE_LQIP["/images/hero.webp"]}
                    className="hidden object-cover object-[center_40%] md:block"
                  />
                  <Image
                    src="/images/hero-mobile-v2.webp"
                    alt={t("imageAlt")}
                    fill
                    priority
                    sizes="100vw"
                    quality={80}
                    placeholder="blur"
                    blurDataURL={IMAGE_LQIP["/images/hero-mobile.webp"]}
                    className="block object-cover object-[center_40%] md:hidden"
                  />
                </>
              ) : (
                <div
                  role="img"
                  aria-label={t("imageAlt")}
                  className="h-full w-full bg-gradient-to-br from-twilight via-teal to-surf"
                />
              )}
            </m.div>

            {/* Bottom-to-top twilight gradient overlay for text legibility */}
            <m.div
              style={{ opacity: overlayOpacity }}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              <div
                className="h-full w-full"
                style={{
                  background:
                    "linear-gradient(to top, rgba(3, 4, 94, 0.55) 0%, rgba(3, 4, 94, 0.2) 48%, rgba(3, 4, 94, 0) 100%)",
                }}
              />
            </m.div>

            {/* Reveal layer on top of full-frame image */}
            <div
              data-surface="dark"
              className="dark-surface pointer-events-none absolute inset-x-0 bottom-32 z-10 mx-auto flex max-w-4xl flex-col items-center gap-3 px-4 text-center sm:bottom-44 sm:gap-4 sm:px-6"
            >
              <m.p
                style={{
                  opacity: revealEyebrowOpacity,
                  y: revealEyebrowY,
                }}
                className="font-body text-[13px] font-medium tracking-[0.02em] text-white/90 sm:text-[14px]"
              >
                {t("reveal.eyebrow")}
              </m.p>

              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {chips.map((chip) => (
                  <m.span
                    key={chip.label}
                    style={{
                      opacity: chip.opacity,
                      y: chip.y,
                    }}
                    className="rounded-full border border-white/25 bg-white/15 px-4 py-2 font-body text-xs font-medium text-white backdrop-blur-md sm:text-sm"
                  >
                    {chip.label}
                  </m.span>
                ))}
              </div>
            </div>

            {/* ScrollVelocity marquee anchored to the bottom of the full-screen hero photo */}
            <m.div
              style={{
                opacity: velocityOpacity,
                y: velocityY,
              }}
              className={`dark-surface absolute inset-x-0 bottom-3 z-20 pb-1 sm:bottom-5 ${
                showVelocity ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <ScrollVelocity
                texts={[
                  `${t("reveal.chip1")} • ${t("reveal.chip2")} • ${t("reveal.chip3")}`,
                  t("reveal.eyebrow"),
                ]}
                velocity={55}
                skewWithVelocity={8}
                scaleWithVelocity={0.08}
                outlineAlternate
                fadeEdges
                pauseOnHover
                draggable
                gap={24}
                color="#FFFFFF"
              />
            </m.div>
          </m.div>
        </div>

        {/* Cloud 2: front layer (z-25, overlapping top-right edge of image card) */}
        <m.div
          aria-hidden="true"
          style={{
            x: cloud2ScrollX,
            opacity: cloudScrollOpacity,
            willChange: isPinned ? "transform, opacity" : "auto",
          }}
          className="pointer-events-none absolute top-[62svh] right-[-6vw] z-[25] w-[48vw] blur-[0.5px] md:top-[61svh] md:right-[1vw] md:w-[26vw]"
        >
          <m.div
            initial={{ x: isMobile ? "15vw" : "30vw", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 2.4, ease: MOTION.ease }}
          >
            <m.div
              animate={{
                x: isMobile ? [-7, 7] : [-14, 14],
                y: isMobile ? [-2.5, 2.5] : [-5, 5],
              }}
              transition={{
                duration: 14,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
            >
              <Image
                src="/images/clouds/cloud-2.png"
                alt=""
                width={1600}
                height={800}
                sizes="(max-width: 768px) 48vw, 26vw"
                className="h-auto w-full select-none"
              />
            </m.div>
          </m.div>
        </m.div>
      </div>
    </section>
  );
}

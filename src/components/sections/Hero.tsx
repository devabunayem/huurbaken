"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useTranslations } from "next-intl";
import { CountUp } from "@/components/motion/CountUp";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Link } from "@/i18n/navigation";
import type { HeroArtworkConfig, HeroLayerAsset } from "@/lib/hero-artwork";
import { IMAGE_LQIP } from "@/lib/image-lqip";
import { MOTION } from "@/lib/motion";

interface HeroProps {
  artwork: HeroArtworkConfig;
}

interface ViewportSize {
  width: number;
  height: number;
}

function ScrubWord({
  word,
  progress,
  start,
  end,
}: {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.12, 1]);
  const y = useTransform(progress, [start, end], [12, 0]);

  return (
    <m.span aria-hidden="true" style={{ opacity, y }} className="inline-block">
      {word}
    </m.span>
  );
}

function HeroLayerItem({
  layer,
  progress,
  pointerX,
  isMobile,
  isPinned,
}: {
  layer: HeroLayerAsset;
  progress: MotionValue<number>;
  pointerX: MotionValue<number>;
  isMobile: boolean;
  isPinned: boolean;
}) {
  const y = useTransform(progress, [0, 1], ["0%", `${-layer.depth * 6}%`]);
  const endScale =
    layer.id === "sky" ? 1.06 : 1 + layer.depth * 0.03;
  const startScale = layer.id === "sky" ? 1.02 : 1;
  const scale = useTransform(progress, [0, 1], [startScale, endScale]);
  const x = useTransform(
    pointerX,
    [-1, 1],
    isMobile ? [0, 0] : [-layer.depth * 10, layer.depth * 10]
  );

  const lqipDesktop = IMAGE_LQIP[layer.src];
  const lqipMobile = layer.mobileSrc ? IMAGE_LQIP[layer.mobileSrc] : undefined;

  const content = (
    <m.div
      style={{
        x,
        y,
        scale,
        willChange: isPinned ? "transform" : "auto",
        ...(layer.isGlow ? { mixBlendMode: "screen" as const } : {}),
      }}
      className="absolute inset-0 h-full w-full"
    >
      {layer.mobileSrc ? (
        <>
          <Image
            src={layer.src}
            alt=""
            fill
            priority={layer.preload}
            sizes="100vw"
            quality={80}
            placeholder={lqipDesktop ? "blur" : "empty"}
            blurDataURL={lqipDesktop}
            className="hidden object-cover object-[center_40%] md:block"
          />
          <Image
            src={layer.mobileSrc}
            alt=""
            fill
            priority={layer.preload}
            sizes="100vw"
            quality={80}
            placeholder={lqipMobile ? "blur" : "empty"}
            blurDataURL={lqipMobile}
            className="block object-cover object-[center_40%] md:hidden"
          />
        </>
      ) : (
        <Image
          src={layer.src}
          alt=""
          fill
          priority={layer.preload}
          sizes="100vw"
          quality={80}
          placeholder={lqipDesktop ? "blur" : "empty"}
          blurDataURL={lqipDesktop}
          className="object-cover object-[center_40%]"
        />
      )}
    </m.div>
  );

  if (layer.isGlow) {
    return (
      <m.div
        aria-hidden="true"
        animate={{ opacity: [0.75, 1] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute inset-0"
      >
        {content}
      </m.div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {content}
    </div>
  );
}

export function Hero({ artwork }: HeroProps) {
  const t = useTranslations("hero");
  const outerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [viewport, setViewport] = useState<ViewportSize | null>(null);
  const [textHidden, setTextHidden] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [showFullCta, setShowFullCta] = useState(false);
  const [statTriggered, setStatTriggered] = useState(false);

  const rawPointerX = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, {
    stiffness: 90,
    damping: 22,
    mass: 0.4,
  });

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

  useEffect(() => {
    if (shouldReduceMotion || artwork.mode !== "layered") return;
    const coarseMq = window.matchMedia("(pointer: coarse)");

    function onPointerMove(e: PointerEvent) {
      if (coarseMq.matches || window.innerWidth < 768) {
        rawPointerX.set(0);
        return;
      }
      const norm = (e.clientX / window.innerWidth) * 2 - 1;
      rawPointerX.set(Math.max(-1, Math.min(1, norm)));
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [shouldReduceMotion, artwork.mode, rawPointerX]);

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
    setShowFullCta(latest > 0.94);
    if (latest > 0.88 && !statTriggered) {
      setStatTriggered(true);
    }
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

  // Initial load-intro text fade out (p: 0 -> 0.35)
  const textOpacity = useTransform(p, [0, 0.35], [1, 0]);
  const textScale = useTransform(p, [0, 0.35], [1, 0.92]);
  const textY = useTransform(p, [0, 0.35], [0, -40]);
  const textFilter = useTransform(p, [0, 0.35], ["blur(0px)", "blur(6px)"]);
  const scrollHintOpacity = useTransform(p, [0, 0.05], [1, 0]);

  // Clouds scroll motion
  const cloud1ScrollX = useTransform(p, [0, 0.4], ["0vw", isMobile ? "-9vw" : "-18vw"]);
  const cloud2ScrollX = useTransform(p, [0, 0.4], ["0vw", isMobile ? "12vw" : "24vw"]);
  const cloudScrollOpacity = useTransform(p, [0.35, 0.6], [1, 0]);

  // Card bottom-to-top expansion (p: 0 -> 0.8)
  const cardY = useTransform(p, [0, 0.8], [startY, 0]);
  const cardWidth = useTransform(p, [0.1, 0.8], [startWidth, vw]);
  const cardHeight = useTransform(p, [0, 0.8], [startHeight, vh]);
  const cardRadius = useTransform(p, [0.15, 0.8], [28, 0]);
  const innerImageScale = useTransform(p, [0, 1], [1.12, 1]);
  const overlayOpacity = useTransform(p, [0.6, 0.9], [0, 1]);

  // Full-frame composition animations (p: 0.78 -> 1.0)
  const fullEyebrowOpacity = useTransform(p, [0.76, 0.85], [0, 1]);
  const fullEyebrowY = useTransform(p, [0.76, 0.85], [12, 0]);

  const chip1Opacity = useTransform(p, [0.91, 0.96], [0, 1]);
  const chip1Y = useTransform(p, [0.91, 0.96], [16, 0]);
  const chip2Opacity = useTransform(p, [0.93, 0.975], [0, 1]);
  const chip2Y = useTransform(p, [0.93, 0.975], [16, 0]);
  const chip3Opacity = useTransform(p, [0.95, 0.99], [0, 1]);
  const chip3Y = useTransform(p, [0.95, 0.99], [16, 0]);

  const statOpacity = useTransform(p, [0.88, 0.96], [0, 1]);
  const statY = useTransform(p, [0.88, 0.96], [16, 0]);

  const ctaOpacity = useTransform(p, [0.94, 0.99], [0, 1]);
  const ctaY = useTransform(p, [0.94, 0.99], [16, 0]);

  const chips = [
    { label: t("reveal.chip1"), opacity: chip1Opacity, y: chip1Y },
    { label: t("reveal.chip2"), opacity: chip2Opacity, y: chip2Y },
    { label: t("reveal.chip3"), opacity: chip3Opacity, y: chip3Y },
  ];

  const line1Text = t("reveal.statementLine1");
  const line2Text = t("reveal.statementLine2");
  const line1Words = line1Text.trim().split(/\s+/).filter(Boolean);
  const line2Words = line2Text.trim().split(/\s+/).filter(Boolean);
  const totalWords = line1Words.length + line2Words.length;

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

  function renderArtwork() {
    if (artwork.mode === "layered") {
      return (
        <div
          role="img"
          aria-label={t("imageAlt")}
          className="relative h-full w-full overflow-hidden"
        >
          {artwork.layers.map((layer) => (
            <HeroLayerItem
              key={layer.id}
              layer={layer}
              progress={p}
              pointerX={smoothPointerX}
              isMobile={isMobile}
              isPinned={isPinned}
            />
          ))}
        </div>
      );
    }

    if (artwork.mode === "single" && artwork.singleSrc) {
      const desktopLqip = IMAGE_LQIP[artwork.singleSrc];
      const mobileSrc = artwork.singleMobileSrc ?? artwork.singleSrc;
      const mobileLqip = IMAGE_LQIP[mobileSrc];

      return (
        <m.div
          style={{
            scale: shouldReduceMotion ? 1 : innerImageScale,
            willChange: isPinned ? "transform" : "auto",
          }}
          className="relative h-full w-full"
        >
          <Image
            src={artwork.singleSrc}
            alt={t("imageAlt")}
            fill
            priority
            sizes="100vw"
            quality={80}
            placeholder={desktopLqip ? "blur" : "empty"}
            blurDataURL={desktopLqip}
            className="hidden object-cover object-[center_40%] md:block"
          />
          <Image
            src={mobileSrc}
            alt={t("imageAlt")}
            fill
            priority
            sizes="100vw"
            quality={80}
            placeholder={mobileLqip ? "blur" : "empty"}
            blurDataURL={mobileLqip}
            className="block object-cover object-[center_40%] md:hidden"
          />
        </m.div>
      );
    }

    return (
      <div
        role="img"
        aria-label={t("imageAlt")}
        className="h-full w-full bg-gradient-to-br from-twilight via-teal to-surf"
      />
    );
  }

  // Reduced-motion fallback: static text, rounded image, and static full-frame block below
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

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-6 text-center md:px-10">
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
              className="inline-flex h-[44px] w-full items-center justify-center rounded-lg bg-twilight px-5 font-body text-[15px] font-medium text-white transition-all hover:bg-twilight/90 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:w-auto"
            >
              {t("cta1")}
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex h-[44px] w-full items-center justify-center rounded-lg border border-twilight/15 bg-cyan-100 px-5 font-body text-[15px] font-medium text-twilight transition-all hover:bg-cyan-100/80 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:w-auto"
            >
              {t("cta2")}
            </a>
          </div>

          <div className="relative mt-12 aspect-[4/5] w-[92vw] overflow-hidden rounded-[28px] md:aspect-[2/1] md:w-[min(1100px,90vw)]">
            {renderArtwork()}
          </div>

          {/* Static full-frame composition block under image for reduced motion */}
          <div
            data-surface="dark"
            className="dark-surface mt-8 w-full max-w-[1100px] rounded-[24px] bg-twilight p-6 text-left text-white md:p-10"
          >
            <div className="flex items-center gap-3 font-body text-[12px] uppercase tracking-[0.14em] text-white/80">
              <span className="h-px w-6 bg-white/80" aria-hidden="true" />
              <span>{t("reveal.eyebrow")}</span>
            </div>

            <div className="mt-8 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <h2 className="font-heading text-[clamp(2.4rem,11vw,3.6rem)] font-normal leading-[0.98] tracking-[-0.025em] md:text-[clamp(2.75rem,6vw,5.5rem)]">
                  <span className="block max-w-[11ch] text-white">
                    {line1Text}
                  </span>
                  <span className="block max-w-[11ch] italic text-cyan-100">
                    {line2Text}
                  </span>
                </h2>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {chips.map((chip) => (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.28] bg-white/[0.12] px-4 py-2.5 font-body text-[14px] font-medium text-white backdrop-blur-[16px]"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-surf"
                        aria-hidden="true"
                      />
                      {chip.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start gap-4 md:items-end">
                <div className="hidden md:block md:text-right">
                  <div className="font-heading text-[64px] leading-none text-white">
                    {t("reveal.statValue")}
                  </div>
                  <p className="mt-1 font-body text-[13px] text-white/75">
                    {t("reveal.statLabel")}
                  </p>
                </div>
                <Link
                  href="/sell"
                  className="inline-flex h-[44px] w-full items-center justify-center rounded-lg bg-white px-5 font-body text-[15px] font-medium text-twilight transition-colors hover:bg-cyan-100 md:w-auto"
                >
                  {t("reveal.cta")}
                </Link>
              </div>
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
      className="relative -mt-16 h-[320vh] md:h-[380vh]"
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

        {/* Initial Text layer (z-10, goes behind the rising image layer) */}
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

        {/* Image layer (z-20, rises above text and expands bottom-to-top to full screen) */}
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
            {renderArtwork()}

            {/* Twilight gradient + soft vignette overlay for AA legibility */}
            <m.div
              style={{ opacity: overlayOpacity }}
              className="pointer-events-none absolute inset-0 z-10"
              aria-hidden="true"
            >
              <div
                className="h-full w-full"
                style={{
                  background:
                    "linear-gradient(to top, rgba(3,4,94,0.78) 0%, rgba(3,4,94,0.45) 45%, rgba(3,4,94,0.15) 100%)",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(3,4,94,0) 55%, rgba(3,4,94,0.35) 100%)",
                }}
              />
            </m.div>

            {/* Full-frame text composition (p: 0.78 -> 1.0) */}
            <div
              data-surface="dark"
              className="dark-surface pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-[24px] pt-24 md:p-[6vw] md:pt-[calc(64px+4vw)]"
            >
              {/* 1. Top-left eyebrow */}
              <m.div
                style={{ opacity: fullEyebrowOpacity, y: fullEyebrowY }}
                className="flex items-center gap-3 font-body text-[12px] uppercase tracking-[0.14em] text-white/80"
              >
                <span className="h-px w-6 bg-white/80" aria-hidden="true" />
                <span>{t("reveal.eyebrow")}</span>
              </m.div>

              {/* Bottom row: Left statement + chips, Right stat + CTA */}
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end md:gap-8">
                {/* 2 & 3. Bottom-left statement + 3 glass chips */}
                <div className="max-w-full">
                  <h2
                    aria-label={`${line1Text} ${line2Text}`}
                    className="font-heading text-[clamp(2.4rem,11vw,3.6rem)] font-normal leading-[0.98] tracking-[-0.025em] md:text-[clamp(2.75rem,8vw,7.5rem)]"
                  >
                    <span className="block max-w-[11ch] text-white">
                      {line1Words.map((word, idx) => {
                        const start = 0.78 + (idx / totalWords) * 0.14;
                        const end = start + 0.04;
                        return (
                          <span key={`l1-${idx}`}>
                            <ScrubWord
                              word={word}
                              progress={p}
                              start={start}
                              end={Math.min(0.95, end)}
                            />
                            {idx < line1Words.length - 1 ? " " : ""}
                          </span>
                        );
                      })}
                    </span>
                    <span className="mt-1 block max-w-[11ch] italic text-cyan-100">
                      {line2Words.map((word, idx) => {
                        const globalIdx = line1Words.length + idx;
                        const start = 0.78 + (globalIdx / totalWords) * 0.14;
                        const end = start + 0.04;
                        return (
                          <span key={`l2-${idx}`}>
                            <ScrubWord
                              word={word}
                              progress={p}
                              start={start}
                              end={Math.min(0.95, end)}
                            />
                            {idx < line2Words.length - 1 ? " " : ""}
                          </span>
                        );
                      })}
                    </span>
                  </h2>

                  {/* 3 glass chips */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5 md:mt-7">
                    {chips.map((chip) => (
                      <m.span
                        key={chip.label}
                        style={{ opacity: chip.opacity, y: chip.y }}
                        className="inline-flex items-center gap-2 rounded-full border border-white/[0.28] bg-white/[0.12] px-4 py-2.5 font-body text-[13px] font-medium text-white backdrop-blur-[16px] md:text-[14px]"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-surf"
                          aria-hidden="true"
                        />
                        {chip.label}
                      </m.span>
                    ))}
                  </div>
                </div>

                {/* 4 & 5. Bottom-right stat (desktop only) + white CTA */}
                <div className="flex w-full flex-col items-start gap-4 md:w-auto md:shrink-0 md:items-end">
                  <m.div
                    style={{ opacity: statOpacity, y: statY }}
                    className="hidden md:block md:text-right"
                  >
                    <div className="font-heading text-[64px] leading-none text-white">
                      {statTriggered ? (
                        <CountUp value={142} suffix="+" duration={1.4} />
                      ) : (
                        t("reveal.statValue")
                      )}
                    </div>
                    <p className="mt-1 font-body text-[13px] text-white/75">
                      {t("reveal.statLabel")}
                    </p>
                  </m.div>

                  <m.div
                    style={{ opacity: ctaOpacity, y: ctaY }}
                    className={`w-full md:w-auto ${
                      showFullCta ? "pointer-events-auto" : "pointer-events-none"
                    }`}
                  >
                    <Magnetic className="w-full md:w-auto">
                      <Link
                        href="/sell"
                        tabIndex={showFullCta ? 0 : -1}
                        className="group inline-flex h-[44px] w-full items-center justify-center rounded-lg bg-white px-5 font-body text-[15px] font-medium text-twilight transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-100 hover:shadow-[0_8px_20px_rgba(0,0,0,0.22)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-surf focus-visible:ring-offset-2 focus-visible:ring-offset-twilight md:w-auto"
                      >
                        <TextRoll label={t("reveal.cta")} />
                      </Link>
                    </Magnetic>
                  </m.div>
                </div>
              </div>
            </div>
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

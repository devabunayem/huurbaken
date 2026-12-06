"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface FaqItem {
  q: string;
  a: string;
}

export function Faq() {
  const t = useTranslations("faq");
  const items = t.raw("items") as FaqItem[];
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    function syncHash() {
      const match = window.location.hash.match(/^#faq-([1-7])$/);
      if (!match) return;
      const idx = Number(match[1]) - 1;
      if (idx >= 0 && idx < items.length) {
        setOpenIndex(idx);
        const el = document.getElementById(`faq-${idx + 1}`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [items.length]);

  function handleToggle(idx: number) {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    const count = items.length;
    let nextIdx: number | null = null;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      nextIdx = (idx + 1) % count;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      nextIdx = (idx - 1 + count) % count;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIdx = count - 1;
    }

    if (nextIdx !== null) {
      buttonRefs.current[nextIdx]?.focus();
    }
  }

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-t border-twilight/[0.08] bg-cyan-50 py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          {/* Left sticky column */}
          <div className="md:sticky md:top-[120px] md:col-span-5 md:self-start">
            <Reveal>
              <Eyebrow>{t("eyebrow")}</Eyebrow>
            </Reveal>
            <SplitReveal
              as="h2"
              id="faq-heading"
              text={t("title")}
              className="mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight"
            />
            <Reveal delay={0.12}>
              <p className="mt-4 font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
                {t("intro")}
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-6">
              <ButtonLink href="/contact" variant="secondary">
                <TextRoll label={t("cta")} />
              </ButtonLink>
            </Reveal>
          </div>

          {/* Right accordion list */}
          <div className="md:col-span-6 md:col-start-7">
            {items.map((item, idx) => {
              const isOpen = openIndex === idx;
              const numLabel = String(idx + 1).padStart(2, "0");
              const rowDelay = shouldReduceMotion ? 0 : idx * 0.08;
              const words = item.a.trim().split(/\s+/).filter(Boolean);
              const animateWords = !shouldReduceMotion && words.length < 60;
              const btnId = `faq-btn-${idx + 1}`;
              const panelId = `faq-panel-${idx + 1}`;

              return (
                <div
                  key={item.q}
                  id={`faq-${idx + 1}`}
                  className="group/row relative scroll-mt-24"
                >
                  {/* Top 1px divider drawing left -> right */}
                  <m.div
                    aria-hidden="true"
                    initial={shouldReduceMotion ? { opacity: 0 } : { scaleX: 0 }}
                    whileInView={shouldReduceMotion ? { opacity: 1 } : { scaleX: 1 }}
                    viewport={{ once: true, margin: MOTION.viewport.margin }}
                    transition={{
                      duration: scaleDuration(1),
                      delay: rowDelay,
                      ease: MOTION.ease,
                    }}
                    className="h-px w-full origin-left bg-twilight/12"
                  />

                  {/* Row hover cyan-100 sweep behind content */}
                  {!shouldReduceMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-cyan-100/70 transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover/row:scale-x-100"
                    />
                  )}

                  {/* 2px teal left indicator when open */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 left-0 w-[2px] origin-top bg-teal transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isOpen ? "scale-y-100" : "scale-y-0"
                    )}
                  />

                  <div className="relative z-10">
                    <h3>
                      <button
                        ref={(el) => {
                          buttonRefs.current[idx] = el;
                        }}
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => handleToggle(idx)}
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 py-7 pl-3 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
                      >
                        <span className="flex items-baseline gap-4">
                          <m.span
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true, margin: MOTION.viewport.margin }}
                            transition={{
                              duration: scaleDuration(0.4),
                              delay: rowDelay,
                            }}
                            className="w-5 shrink-0 font-body text-[12px] tabular-nums text-twilight/50"
                          >
                            {numLabel}
                          </m.span>

                          <span className="inline-block overflow-hidden transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover/row:translate-x-2">
                            <m.span
                              initial={
                                shouldReduceMotion ? { opacity: 0 } : { y: "100%" }
                              }
                              whileInView={
                                shouldReduceMotion ? { opacity: 1 } : { y: "0%" }
                              }
                              viewport={{
                                once: true,
                                margin: MOTION.viewport.margin,
                              }}
                              transition={{
                                duration: scaleDuration(0.75),
                                delay: rowDelay,
                                ease: MOTION.ease,
                              }}
                              className="inline-block font-heading text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.15] text-twilight"
                            >
                              {item.q}
                            </m.span>
                          </span>
                        </span>

                        {/* 36px circle icon button (plus -> minus) */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-twilight/20 transition-colors duration-300 md:group-hover/row:border-twilight md:group-hover/row:bg-twilight md:group-hover/row:text-white",
                            isOpen
                              ? "border-twilight bg-twilight text-white"
                              : "bg-transparent text-twilight"
                          )}
                        >
                          <span className="h-[1.5px] w-3.5 bg-current" />
                          <span
                            className={cn(
                              "absolute h-3.5 w-[1.5px] bg-current transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                              isOpen ? "rotate-90 scale-y-0" : "rotate-0 scale-y-100"
                            )}
                          />
                        </span>
                      </button>
                    </h3>

                    {/* Answer panel: grid-template-rows 0fr -> 1fr */}
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      inert={isOpen ? undefined : true}
                      className={cn(
                        "grid pl-12 pr-4",
                        shouldReduceMotion
                          ? "transition-opacity duration-150"
                          : isOpen
                            ? "transition-[grid-template-rows] duration-[500ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
                            : "transition-[grid-template-rows] duration-[350ms] ease-[cubic-bezier(0.65,0,0.35,1)]",
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-[520px] pb-7 font-body text-[15px] leading-[1.6] text-twilight/75">
                          {animateWords
                            ? words.map((word, wIdx) => (
                                <span
                                  key={`${idx}-${wIdx}`}
                                  style={{
                                    transitionDelay: isOpen ? `${wIdx * 12}ms` : "0ms",
                                  }}
                                  className={cn(
                                    "inline-block transition-[opacity,filter] duration-300",
                                    isOpen
                                      ? "opacity-100 blur-0"
                                      : "opacity-0 blur-[2px]"
                                  )}
                                >
                                  {word}
                                  {wIdx < words.length - 1 ? "\u00A0" : ""}
                                </span>
                              ))
                            : item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <m.div
              aria-hidden="true"
              initial={shouldReduceMotion ? { opacity: 0 } : { scaleX: 0 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { scaleX: 1 }}
              viewport={{ once: true, margin: MOTION.viewport.margin }}
              transition={{
                duration: scaleDuration(1),
                delay: shouldReduceMotion ? 0 : 0.48,
                ease: MOTION.ease,
              }}
              className="h-px w-full origin-left bg-twilight/12"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

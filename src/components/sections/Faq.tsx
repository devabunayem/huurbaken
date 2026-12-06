"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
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
  const { shouldReduceMotion, smallY } = useMotionProfile();

  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    function syncHash() {
      const match = window.location.hash.match(/^#faq-([1-7])$/);
      if (!match) return;
      const idx = Number(match[1]) - 1;
      if (idx >= 0 && idx < items.length) {
        setPinnedIndex(idx);
        const el = document.getElementById(`faq-${idx + 1}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [items.length]);

  function handleToggle(idx: number) {
    setPinnedIndex((prev) => (prev === idx ? null : idx));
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
      className="relative z-10 scroll-mt-20 border-t border-twilight/[0.08] bg-white py-[clamp(80px,10vw,140px)]"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        {/* Centered minimal header */}
        <div className="mx-auto max-w-[640px] text-center">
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
            <p className="mx-auto mt-4 max-w-[520px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("intro")}
            </p>
          </Reveal>
        </div>

        {/* Centered minimal hover-to-expand FAQ cards */}
        <div className="mx-auto mt-14 flex max-w-[720px] flex-col gap-3">
          {items.map((item, idx) => {
            const isOpen = pinnedIndex === idx || hoveredIndex === idx;
            const btnId = `faq-btn-${idx + 1}`;
            const panelId = `faq-panel-${idx + 1}`;

            return (
              <Reveal key={item.q} y={smallY} delay={idx * MOTION.stagger.items}>
                <div
                  id={`faq-${idx + 1}`}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() =>
                    setHoveredIndex((prev) => (prev === idx ? null : prev))
                  }
                  className={cn(
                    "scroll-mt-24 rounded-2xl border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isOpen
                      ? "scale-[1.02] border-teal/30 bg-[#F7FCFE] px-6 py-5 shadow-[0_16px_38px_-14px_rgba(3,4,94,0.12)] sm:px-7 sm:py-6"
                      : "border-twilight/10 bg-white px-6 py-4 shadow-[0_2px_10px_-4px_rgba(3,4,94,0.04)] hover:border-twilight/20 sm:px-7"
                  )}
                >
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
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left focus-visible:outline-none"
                    >
                      <span className="font-heading text-[clamp(1.25rem,2vw,1.5rem)] leading-[1.25] text-twilight">
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isOpen
                            ? "rotate-45 border-teal/30 bg-teal text-white"
                            : "border-twilight/15 text-twilight/60"
                        )}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          className="h-3.5 w-3.5"
                        >
                          <path d="M8 3.5v9M3.5 8h9" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={cn(
                      "grid transition-all ease-[cubic-bezier(0.22,1,0.36,1)]",
                      shouldReduceMotion ? "duration-0" : "duration-300",
                      isOpen
                        ? "grid-rows-[1fr] pt-3 opacity-100"
                        : "grid-rows-[0fr] pt-0 opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="font-body text-[15px] leading-[1.65] text-twilight/75">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.2} className="mt-10 flex justify-center">
          <ButtonLink href="/contact" variant="secondary">
            <TextRoll label={t("cta")} />
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}

"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { Reveal } from "@/components/motion/Reveal";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { MOTION, useMotionProfile } from "@/lib/motion";

const itemKeys = ["item1", "item2", "item3"] as const;

interface TestimonialsProps {
  images: (string | undefined)[];
  avatars?: (string | undefined)[];
}

export function Testimonials({ images, avatars = [] }: TestimonialsProps) {
  const t = useTranslations("testimonials");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();
  const [index, setIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const count = itemKeys.length;
  const currentKey = itemKeys[index];
  const name = t(`items.${currentKey}.name`);

  function handlePrev() {
    setHasInteracted(true);
    setIndex((prev) => (prev - 1 + count) % count);
  }

  function handleNext() {
    setHasInteracted(true);
    setIndex((prev) => (prev + 1) % count);
  }

  function handleDot(i: number) {
    if (i === index) return;
    setHasInteracted(true);
    setIndex(i);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  }

  return (
    <section
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="bg-white py-[clamp(80px,10vw,140px)] focus-visible:outline-none"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <h2 id="testimonials-heading" className="sr-only">
          {t("heading")}
        </h2>

        <div className="grid w-full grid-cols-1 overflow-hidden rounded-[20px] md:h-[clamp(320px,36vw,480px)] md:grid-cols-2">
          <ImageReveal className="h-full w-full">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={currentKey}
                initial={
                  hasInteracted && !shouldReduceMotion
                    ? { clipPath: "inset(0 100% 0 0)" }
                    : { opacity: 0 }
                }
                animate={
                  hasInteracted && !shouldReduceMotion
                    ? { clipPath: "inset(0 0% 0 0)" }
                    : { opacity: 1 }
                }
                exit={{ opacity: 0 }}
                transition={{
                  duration: scaleDuration(hasInteracted ? 0.7 : 0.25),
                  ease: MOTION.ease,
                }}
                className="h-full w-full"
              >
                <m.div
                  initial={
                    hasInteracted && !shouldReduceMotion ? { scale: 1.1 } : false
                  }
                  animate={{ scale: 1 }}
                  transition={{ duration: scaleDuration(0.8), ease: MOTION.ease }}
                  className="h-full w-full"
                >
                  <ImagePlaceholder
                    src={images[index]}
                    alt={t(`items.${currentKey}.alt`, { name })}
                    aspect="aspect-[4/3] md:aspect-auto"
                    objectPosition="center 30%"
                    className="h-full w-full"
                    sizes="(max-width: 768px) 100vw, 600px"
                  />
                </m.div>
              </m.div>
            </AnimatePresence>
          </ImageReveal>

          <Reveal className="flex flex-col justify-center bg-cyan-100 p-10 md:p-14">
            <div aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={currentKey}
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: -24,
                          transition: {
                            duration: scaleDuration(0.25),
                            ease: MOTION.ease,
                          },
                        }
                  }
                  transition={{
                    duration: scaleDuration(0.45),
                    ease: MOTION.ease,
                  }}
                >
                  <blockquote className="font-body text-[clamp(1rem,1.5vw,1.25rem)] font-semibold leading-[1.5] text-twilight">
                    “{t(`items.${currentKey}.quote`)}”
                  </blockquote>

                  <m.div
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: scaleDuration(0.35),
                      delay: shouldReduceMotion ? 0 : 0.1,
                      ease: MOTION.ease,
                    }}
                    className="mt-6 flex items-center gap-3"
                  >
                    <div
                      aria-hidden="true"
                      className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cyan-50 font-body text-[14px] font-semibold text-twilight"
                    >
                      {avatars[index] ? (
                        <Image
                          src={avatars[index]}
                          alt=""
                          width={36}
                          height={36}
                          className="h-9 w-9 object-cover"
                        />
                      ) : (
                        name.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="font-body text-[14px] font-semibold text-twilight">
                        {name}
                      </p>
                      <p className="font-body text-[12px] text-twilight/70">
                        {t(`items.${currentKey}.role`)}
                      </p>
                    </div>
                  </m.div>
                </m.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div
            role="tablist"
            aria-label={t("dotsLabel")}
            className="flex items-center gap-1"
          >
            {itemKeys.map((key, i) => {
              const isActive = i === index;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={t("goToSlide", { number: i + 1 })}
                  onClick={() => handleDot(i)}
                  className="flex h-11 cursor-pointer items-center justify-center px-1 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? "w-6 bg-twilight" : "w-2 bg-twilight/25"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={t("prevLabel")}
              className="group relative inline-flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-twilight/20 text-twilight transition-colors hover:bg-cyan-50 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:h-9 sm:w-9"
            >
              <span className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-8">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </span>
              <span
                aria-hidden="true"
                className="absolute inline-flex translate-x-8 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={t("nextLabel")}
              className="group relative inline-flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-twilight/20 text-twilight transition-colors hover:bg-cyan-50 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 sm:h-9 sm:w-9"
            >
              <span className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-8">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <span
                aria-hidden="true"
                className="absolute inline-flex -translate-x-8 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
              >
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { Fragment } from "react";
import { m } from "framer-motion";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface SplitSegment {
  text: string;
  italic?: boolean;
  className?: string;
  delayOffset?: number;
  lineBreakBefore?: boolean;
}

interface SplitRevealProps {
  text?: string;
  segments?: SplitSegment[];
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  delay?: number;
  immediate?: boolean;
  blur?: boolean;
}

export function SplitReveal({
  text,
  segments,
  as = "h2",
  id,
  className,
  delay = 0,
  immediate = false,
  blur = false,
}: SplitRevealProps) {
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();
  const resolvedSegments: SplitSegment[] = segments ?? [{ text: text ?? "" }];
  const fullLabel = resolvedSegments.map((s) => s.text).join(" ").trim();

  const Tag = as;
  const wordDuration = scaleDuration(blur ? 1.05 : MOTION.duration.slow);

  let runningWordIndex = 0;

  return (
    <Tag id={id} aria-label={fullLabel} className={className}>
      {resolvedSegments.map((segment, segIdx) => {
        const words = segment.text.trim().split(/\s+/).filter(Boolean);
        const segDelay = segment.delayOffset ?? 0;

        const content = words.map((word, wordIdx) => {
          const currentIndex = runningWordIndex++;
          const wordDelay =
            delay + segDelay + currentIndex * (blur ? 0.065 : MOTION.stagger.words);

          if (shouldReduceMotion) {
            return (
              <Fragment key={`${segIdx}-${wordIdx}`}>
                <span aria-hidden="true" className="inline-block">
                  {word}
                </span>
                {wordIdx < words.length - 1 ? " " : ""}
              </Fragment>
            );
          }

          return (
            <Fragment key={`${segIdx}-${wordIdx}`}>
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block align-bottom",
                  !blur && "overflow-hidden"
                )}
              >
                <m.span
                  className="inline-block"
                  initial={
                    blur
                      ? { y: "28%", opacity: 0, filter: "blur(16px)" }
                      : { y: "110%" }
                  }
                  {...(immediate
                    ? {
                        animate: blur
                          ? { y: "0%", opacity: 1, filter: "blur(0px)" }
                          : { y: "0%" },
                      }
                    : {
                        whileInView: blur
                          ? { y: "0%", opacity: 1, filter: "blur(0px)" }
                          : { y: "0%" },
                        viewport: { once: true, margin: MOTION.viewport.margin },
                      })}
                  transition={{
                    duration: wordDuration,
                    delay: wordDelay,
                    ease: MOTION.ease,
                  }}
                >
                  {word}
                </m.span>
              </span>
              {wordIdx < words.length - 1 ? " " : ""}
            </Fragment>
          );
        });

        return (
          <Fragment key={segIdx}>
            {segment.lineBreakBefore && <br />}
            {segment.italic ? (
              <em className={cn("italic", segment.className)}>{content}</em>
            ) : segment.className ? (
              <span className={segment.className}>{content}</span>
            ) : (
              content
            )}
          </Fragment>
        );
      })}
    </Tag>
  );
}

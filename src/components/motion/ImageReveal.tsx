"use client";

import { useRef, type ReactNode } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface ImageRevealProps {
  children: ReactNode;
  parallax?: boolean;
  delay?: number;
  className?: string;
}

export function ImageReveal({
  children,
  parallax = false,
  delay = 0,
  className,
}: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion, isMobile, scaleDuration } = useMotionProfile();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const enableParallax = parallax && !isMobile && !shouldReduceMotion;

  return (
    <m.div
      ref={ref}
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { clipPath: "inset(100% 0 0 0)" }
      }
      whileInView={
        shouldReduceMotion
          ? { opacity: 1 }
          : { clipPath: "inset(0% 0 0 0)" }
      }
      viewport={{ once: true, margin: MOTION.viewport.margin }}
      transition={{
        duration: scaleDuration(1.1),
        delay: shouldReduceMotion ? 0 : delay,
        ease: MOTION.ease,
      }}
      className={cn("overflow-hidden", className)}
    >
      <m.div
        style={enableParallax ? { y: parallaxY } : undefined}
        initial={shouldReduceMotion ? undefined : { scale: 1.2 }}
        whileInView={shouldReduceMotion ? undefined : { scale: 1 }}
        viewport={{ once: true, margin: MOTION.viewport.margin }}
        transition={{
          duration: scaleDuration(1.4),
          delay: shouldReduceMotion ? 0 : delay,
          ease: MOTION.ease,
        }}
        className="h-full w-full"
      >
        {children}
      </m.div>
    </m.div>
  );
}

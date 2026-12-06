"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export const MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  easeInOut: [0.65, 0, 0.35, 1] as const,
  duration: {
    fast: 0.25,
    base: 0.6,
    slow: 0.9,
    hero: 1.2,
  },
  distance: {
    small: 24,
    large: 48,
    mobile: 16,
  },
  stagger: {
    items: 0.07,
    words: 0.04,
  },
  viewport: {
    once: true,
    margin: "0px 0px -12% 0px",
  } as const,
  spring: {
    type: "spring" as const,
    stiffness: 380,
    damping: 22,
  },
} as const;

export function useMotionProfile() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const scaleDuration = (d: number) => {
    if (shouldReduceMotion) return 0.2;
    return isMobile ? Number((d * 0.85).toFixed(3)) : d;
  };

  return {
    shouldReduceMotion,
    isMobile,
    smallY: shouldReduceMotion ? 0 : isMobile ? MOTION.distance.mobile : MOTION.distance.small,
    largeY: shouldReduceMotion ? 0 : isMobile ? MOTION.distance.mobile : MOTION.distance.large,
    scaleDuration,
  };
}

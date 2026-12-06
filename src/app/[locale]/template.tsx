"use client";

import type { ReactNode } from "react";
import { m } from "framer-motion";
import { MOTION, useMotionProfile } from "@/lib/motion";

export default function LocaleTemplate({ children }: { children: ReactNode }) {
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  return (
    <m.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: scaleDuration(0.5),
        ease: MOTION.ease,
      }}
    >
      {children}
    </m.div>
  );
}

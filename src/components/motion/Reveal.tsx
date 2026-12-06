"use client";

import type { ReactNode } from "react";
import { m } from "framer-motion";
import { MOTION, useMotionProfile } from "@/lib/motion";

type RevealElement = "div" | "p" | "span" | "article" | "section" | "li";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  as?: RevealElement;
  once?: boolean;
  immediate?: boolean;
  className?: string;
  role?: string;
  blur?: boolean;
}

const tagMap = {
  div: m.div,
  p: m.p,
  span: m.span,
  article: m.article,
  section: m.section,
  li: m.li,
};

export function Reveal({
  children,
  delay = 0,
  y,
  x = 0,
  as = "div",
  once = true,
  immediate = false,
  className,
  role,
  blur = false,
}: RevealProps) {
  const { shouldReduceMotion, smallY, scaleDuration } = useMotionProfile();
  const Component = tagMap[as];
  const offsetY = y !== undefined ? (shouldReduceMotion ? 0 : y) : smallY;
  const offsetX = shouldReduceMotion ? 0 : x;

  const target = {
    opacity: 1,
    y: 0,
    x: 0,
    ...(blur && !shouldReduceMotion ? { filter: "blur(0px)" } : {}),
  };
  const initial = {
    opacity: 0,
    y: offsetY,
    x: offsetX,
    ...(blur && !shouldReduceMotion ? { filter: "blur(8px)" } : {}),
  };
  const transition = {
    duration: scaleDuration(MOTION.duration.base),
    delay: shouldReduceMotion ? 0 : delay,
    ease: MOTION.ease,
  };

  if (immediate) {
    return (
      <Component
        role={role}
        initial={initial}
        animate={target}
        transition={transition}
        className={className}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      role={role}
      initial={initial}
      whileInView={target}
      viewport={{ once, margin: MOTION.viewport.margin }}
      transition={transition}
      className={className}
    >
      {children}
    </Component>
  );
}

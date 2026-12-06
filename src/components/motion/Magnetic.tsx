"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { m, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagneticProps {
  children: ReactNode;
  className?: string;
}

export function Magnetic({ children, className }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.4 });

  useEffect(() => {
    if (shouldReduceMotion) return;

    const coarseMq = window.matchMedia("(pointer: coarse)");
    const narrowMq = window.matchMedia("(max-width: 767px)");

    function handlePointerMove(e: PointerEvent) {
      if (coarseMq.matches || narrowMq.matches) {
        rawX.set(0);
        rawY.set(0);
        return;
      }

      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy);

      const radius = Math.max(rect.width, rect.height) / 2 + 80;
      if (dist < radius) {
        const pull = 1 - dist / radius;
        rawX.set(Math.max(-8, Math.min(8, (dx / radius) * 14 * pull)));
        rawY.set(Math.max(-8, Math.min(8, (dy / radius) * 14 * pull)));
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [shouldReduceMotion, rawX, rawY]);

  if (shouldReduceMotion) {
    return <div className={cn("inline-block", className)}>{children}</div>;
  }

  return (
    <m.div ref={ref} style={{ x, y }} className={cn("inline-block", className)}>
      {children}
    </m.div>
  );
}

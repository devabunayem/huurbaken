"use client";

import { useEffect } from "react";
import { cancelFrame, frame, useReducedMotion } from "framer-motion";
import type Lenis from "lenis";

export function SmoothScroll() {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768
    ) {
      return;
    }

    let lenisInstance: Lenis | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let cancelled = false;

    const update = (data: { timestamp: number }) => {
      lenisInstance?.raf(data.timestamp);
    };

    function handleAnchorClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || !lenisInstance) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;

      const pathPart = href.slice(0, hashIndex);
      const hashPart = href.slice(hashIndex);
      if (
        pathPart !== "" &&
        pathPart !== window.location.pathname &&
        pathPart !== "/"
      ) {
        return;
      }

      const el = document.querySelector(hashPart);
      if (el instanceof HTMLElement) {
        event.preventDefault();
        lenisInstance.scrollTo(el, { offset: -80 });
      }
    }

    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;
      lenisInstance = new LenisCtor({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        autoResize: true,
      });
      frame.update(update, true);
      document.addEventListener("click", handleAnchorClick);

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => {
          lenisInstance?.resize();
        });
        resizeObserver.observe(document.body);
      }
    });

    return () => {
      cancelled = true;
      cancelFrame(update);
      resizeObserver?.disconnect();
      document.removeEventListener("click", handleAnchorClick);
      lenisInstance?.destroy();
      lenisInstance = null;
    };
  }, [shouldReduceMotion]);

  return null;
}

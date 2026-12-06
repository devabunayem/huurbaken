"use client";

import { useEffect } from "react";
import { useReducedMotion } from "framer-motion";

export function SmoothScroll() {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    function handleAnchorClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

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
        const top = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
      }
    }

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
    };
  }, [shouldReduceMotion]);

  return null;
}

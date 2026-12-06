"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface LazySectionProps {
  children: ReactNode;
  minHeight?: number;
  anchorPrefix?: string;
}

export function LazySection({
  children,
  minHeight = 420,
  anchorPrefix,
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;

    if (anchorPrefix && window.location.hash.startsWith(`#${anchorPrefix}`)) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    function handleHashChange() {
      if (anchorPrefix && window.location.hash.startsWith(`#${anchorPrefix}`)) {
        setVisible(true);
      }
    }
    window.addEventListener("hashchange", handleHashChange);

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("hashchange", handleHashChange);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [visible, anchorPrefix]);

  return (
    <div
      ref={ref}
      id={!visible ? anchorPrefix : undefined}
      style={{ minHeight }}
    >
      {visible ? children : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { m, useScroll } from "framer-motion";
import { cn } from "@/lib/utils";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const [onDark, setOnDark] = useState(false);

  useEffect(() => {
    function handleTheme(event: Event) {
      const custom = event as CustomEvent<{ onDark: boolean }>;
      setOnDark(Boolean(custom.detail?.onDark));
    }
    window.addEventListener("huurbaken:header-theme", handleTheme);
    return () => window.removeEventListener("huurbaken:header-theme", handleTheme);
  }, []);

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left transition-colors duration-300",
        onDark ? "bg-surf" : "bg-teal"
      )}
    />
  );
}

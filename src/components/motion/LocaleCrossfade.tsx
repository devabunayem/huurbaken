"use client";

import type { ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";

export function LocaleCrossfade({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={locale}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

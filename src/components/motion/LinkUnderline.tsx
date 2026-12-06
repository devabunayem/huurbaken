"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface LinkUnderlineProps {
  children: ReactNode;
  className?: string;
}

export function LinkUnderline({ children, className }: LinkUnderlineProps) {
  return (
    <span className={cn("group/ul relative inline-block", className)}>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ul:origin-left group-hover/ul:scale-x-100 group-focus-visible/ul:origin-left group-focus-visible/ul:scale-x-100"
      />
    </span>
  );
}

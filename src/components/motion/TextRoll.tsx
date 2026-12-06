"use client";

import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TextRollProps {
  label: string;
  className?: string;
}

export function TextRoll({ label, className }: TextRollProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <span className={className}>{label}</span>;
  }

  return (
    <span
      className={cn(
        "group/roll relative inline-block overflow-hidden align-top leading-[1.25]",
        className
      )}
    >
      <span className="block transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-hover/roll:-translate-y-full group-focus-visible:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-full block transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-hover/roll:-translate-y-full group-focus-visible:-translate-y-full"
      >
        {label}
      </span>
    </span>
  );
}

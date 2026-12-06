"use client";

import { useId } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface RotatingBadgeProps {
  text: string;
  ariaLabel: string;
  className?: string;
}

export function RotatingBadge({ text, ariaLabel, className }: RotatingBadgeProps) {
  const pathId = useId();
  const shouldReduceMotion = useReducedMotion();

  return (
    <Link
      href="/sell"
      aria-label={ariaLabel}
      className={cn(
        "group relative inline-flex h-24 w-24 items-center justify-center rounded-full bg-twilight text-white shadow-lg transition-transform duration-300 hover:scale-105 focus-visible:ring-2 focus-visible:ring-surf focus-visible:ring-offset-2 md:h-32 md:w-32",
        className
      )}
    >
      <svg
        viewBox="0 0 120 120"
        className={cn(
          "h-full w-full",
          !shouldReduceMotion &&
            "animate-[spin_18s_linear_infinite] group-hover:[animation-play-state:paused]"
        )}
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="currentColor"
          className="font-body text-[7.5px] font-medium uppercase tracking-[0.16em]"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>

      <span
        aria-hidden="true"
        className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-surf text-twilight transition-transform duration-300 group-hover:scale-110"
      >
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

export function SectionHeading({ id, children, className }: SectionHeadingProps) {
  return (
    <h2
      id={id}
      className={cn(
        "font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight",
        className
      )}
    >
      {children}
    </h2>
  );
}

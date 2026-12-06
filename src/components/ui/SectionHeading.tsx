import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id?: string;
  as?: "h1" | "h2";
  children: ReactNode;
  className?: string;
}

export function SectionHeading({
  id,
  as: Tag = "h2",
  children,
  className,
}: SectionHeadingProps) {
  return (
    <Tag
      id={id}
      className={cn(
        "font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight",
        className
      )}
    >
      {children}
    </Tag>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EyebrowProps {
  children: ReactNode;
  className?: string;
}

export function Eyebrow({ children, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        "font-body text-[12px] font-medium tracking-[0.02em] text-twilight/70",
        className
      )}
    >
      {children}
    </p>
  );
}

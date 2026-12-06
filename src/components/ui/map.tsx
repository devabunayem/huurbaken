import Image from "next/image";
import { cn } from "@/lib/utils";

export interface MapProps {
  dotColor?: string;
  className?: string;
}

export function WorldMap({ className }: MapProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-white",
        className
      )}
      style={{ aspectRatio: "200 / 90" }}
    >
      <Image
        src="/images/world-map.svg"
        alt="World map"
        width={2000}
        height={900}
        unoptimized
        loading="lazy"
        decoding="async"
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
      />
    </div>
  );
}

"use client";

import { useMemo } from "react";
import Image from "next/image";
import DottedMap from "dotted-map";
import { cn } from "@/lib/utils";

export interface MapProps {
  dotColor?: string;
  className?: string;
}

export function WorldMap({
  dotColor = "#00B4D870",
  className,
}: MapProps) {
  const { svgMapDataUri, mapWidth, mapHeight } = useMemo(() => {
    const map = new DottedMap({ height: 90, grid: "diagonal" });
    const svg = map.getSVG({
      radius: 0.22,
      color: dotColor,
      shape: "circle",
      backgroundColor: "#ffffff",
    });

    const vbMatch = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    const rawW = vbMatch ? Number(vbMatch[1]) : 178;
    const rawH = vbMatch ? Number(vbMatch[2]) : 90;

    return {
      svgMapDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
      mapWidth: rawW * 10,
      mapHeight: rawH * 10,
    };
  }, [dotColor]);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-white",
        className
      )}
      style={{ aspectRatio: `${mapWidth} / ${mapHeight}` }}
    >
      <Image
        src={svgMapDataUri}
        alt="World map"
        width={mapWidth}
        height={mapHeight}
        unoptimized
        loading="lazy"
        decoding="async"
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
      />
    </div>
  );
}

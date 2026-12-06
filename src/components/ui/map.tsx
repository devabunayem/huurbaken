"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import DottedMap from "dotted-map";
import { useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface MapPoint {
  lat: number;
  lng: number;
  label?: string;
}

export interface MapConnection {
  start: MapPoint;
  end: MapPoint;
}

export interface MapProps {
  dots?: MapConnection[];
  lineColor?: string;
  dotColor?: string;
  showLabels?: boolean;
  className?: string;
  animationDuration?: number;
}

const SCALE = 10;

function createCurvedPath(
  start: { x: number; y: number },
  end: { x: number; y: number }
) {
  const midX = (start.x + end.x) / 2;
  const dist = Math.hypot(end.x - start.x, end.y - start.y);
  const arcLift = Math.min(140, Math.max(45, dist * 0.22));
  const midY = Math.min(start.y, end.y) - arcLift;
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
}

export function WorldMap({
  dots = [],
  lineColor = "#0077B6",
  dotColor = "#03045E30",
  showLabels = true,
  className,
  animationDuration = 1.6,
}: MapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const { shouldReduceMotion } = useMotionProfile();

  const { svgMapDataUri, mapWidth, mapHeight, uniquePoints, projectedPaths } =
    useMemo(() => {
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

      const project = (lat: number, lng: number) => {
        const pin = map.getPin({ lat, lng });
        return { x: pin.x * SCALE, y: pin.y * SCALE };
      };

      const seen = new Map<string, MapPoint & { x: number; y: number }>();
      dots.forEach(({ start, end }) => {
        [start, end].forEach((pt) => {
          const key = `${pt.lat.toFixed(2)},${pt.lng.toFixed(2)}`;
          if (!seen.has(key)) {
            const { x, y } = project(pt.lat, pt.lng);
            seen.set(key, { ...pt, x, y });
          }
        });
      });

      const paths = dots.map((dot) => ({
        d: createCurvedPath(
          project(dot.start.lat, dot.start.lng),
          project(dot.end.lat, dot.end.lng)
        ),
      }));

      return {
        svgMapDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
        mapWidth: rawW * SCALE,
        mapHeight: rawH * SCALE,
        uniquePoints: Array.from(seen.values()),
        projectedPaths: paths,
      };
    }, [dotColor, dots]);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-white font-body",
        className
      )}
      style={{ aspectRatio: `${mapWidth} / ${mapHeight}` }}
    >
      <Image
        src={svgMapDataUri}
        alt="World map showing Huurbaken's reach from Amsterdam"
        width={mapWidth}
        height={mapHeight}
        unoptimized
        loading="lazy"
        decoding="async"
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
      />

      <svg
        ref={svgRef}
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        className="pointer-events-auto absolute inset-0 h-full w-full select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="hb-path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.2" />
            <stop offset="50%" stopColor={lineColor} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#00B4D8" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {projectedPaths.map((item, i) => (
          <m.path
            key={`path-${i}`}
            d={item.d}
            fill="none"
            stroke="url(#hb-path-gradient)"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: shouldReduceMotion ? 0 : animationDuration,
              delay: shouldReduceMotion ? 0 : i * 0.14,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        ))}

        {uniquePoints.map((pt, i) => (
          <g key={`pt-${pt.label || i}`}>
            <m.g
              onHoverStart={() => setHoveredLocation(pt.label || null)}
              onHoverEnd={() => setHoveredLocation(null)}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.25 }}
              transition={{ type: "spring", stiffness: 360, damping: 20 }}
              className="cursor-pointer"
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r="14"
                fill={lineColor}
                fillOpacity="0.16"
              />
              <circle cx={pt.x} cy={pt.y} r="6.5" fill={lineColor} />
            </m.g>

            {showLabels && pt.label && (
              <foreignObject
                x={pt.x - 110}
                y={pt.y - 64}
                width="220"
                height="48"
                className="pointer-events-none hidden sm:block"
              >
                <div className="flex h-full items-center justify-center">
                  <span className="rounded-lg border border-twilight/15 bg-white/95 px-3 py-1 font-body text-[20px] font-medium leading-none text-twilight shadow-xs">
                    {pt.label}
                  </span>
                </div>
              </foreignObject>
            )}
          </g>
        ))}
      </svg>

      <AnimatePresence>
        {hoveredLocation && (
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute bottom-3 left-3 rounded-lg border border-twilight/12 bg-white/95 px-3 py-1.5 font-body text-xs font-medium text-twilight shadow-sm sm:hidden"
          >
            {hoveredLocation}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

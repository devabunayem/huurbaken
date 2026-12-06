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

function projectPoint(lat: number, lng: number) {
  const x = (lng + 180) * (800 / 360);
  const y = (90 - lat) * (400 / 180);
  return { x, y };
}

function createCurvedPath(
  start: { x: number; y: number },
  end: { x: number; y: number }
) {
  const midX = (start.x + end.x) / 2;
  const midY = Math.min(start.y, end.y) - 44;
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

  const svgMapDataUri = useMemo(() => {
    const map = new DottedMap({ height: 90, grid: "diagonal" });
    const svg = map.getSVG({
      radius: 0.22,
      color: dotColor,
      shape: "circle",
      backgroundColor: "#ffffff",
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [dotColor]);

  // Deduplicate unique points so shared hubs (e.g. Amsterdam) only render one pin/label
  const uniquePoints = useMemo(() => {
    const seen = new Map<string, MapPoint & { x: number; y: number }>();
    dots.forEach(({ start, end }) => {
      [start, end].forEach((pt) => {
        const key = `${pt.lat.toFixed(2)},${pt.lng.toFixed(2)}`;
        if (!seen.has(key)) {
          const { x, y } = projectPoint(pt.lat, pt.lng);
          seen.set(key, { ...pt, x, y });
        }
      });
    });
    return Array.from(seen.values());
  }, [dots]);

  const projectedPaths = useMemo(
    () =>
      dots.map((dot) => ({
        d: createCurvedPath(
          projectPoint(dot.start.lat, dot.start.lng),
          projectPoint(dot.end.lat, dot.end.lng)
        ),
      })),
    [dots]
  );

  return (
    <div
      className={cn(
        "relative aspect-[2/1] w-full overflow-hidden rounded-2xl bg-white font-body md:aspect-[2.4/1]",
        className
      )}
    >
      <Image
        src={svgMapDataUri}
        alt="World map showing Huurbaken's reach from Amsterdam"
        width={1056}
        height={495}
        unoptimized
        loading="lazy"
        decoding="async"
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-cover [mask-image:linear-gradient(to_bottom,transparent,white_12%,white_88%,transparent)]"
      />

      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        className="pointer-events-auto absolute inset-0 h-full w-full select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="hb-path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.15" />
            <stop offset="50%" stopColor={lineColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#00B4D8" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {projectedPaths.map((item, i) => (
          <m.path
            key={`path-${i}`}
            d={item.d}
            fill="none"
            stroke="url(#hb-path-gradient)"
            strokeWidth="1.25"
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
                r="7"
                fill={lineColor}
                fillOpacity="0.16"
              />
              <circle cx={pt.x} cy={pt.y} r="3.2" fill={lineColor} />
            </m.g>

            {showLabels && pt.label && (
              <foreignObject
                x={pt.x - 56}
                y={pt.y - 32}
                width="112"
                height="26"
                className="pointer-events-none hidden sm:block"
              >
                <div className="flex h-full items-center justify-center">
                  <span className="rounded-md border border-twilight/12 bg-white/95 px-2 py-0.5 font-body text-[11px] font-medium text-twilight shadow-xs">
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

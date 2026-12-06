"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import DottedMap from "dotted-map";
import { cn } from "@/lib/utils";

interface MapProps {
  dots?: Array<{
    start: { lat: number; lng: number; label?: string };
    end: { lat: number; lng: number; label?: string };
  }>;
  lineColor?: string;
  showLabels?: boolean;
  labelClassName?: string;
  animationDuration?: number;
  loop?: boolean;
  className?: string;
}

const SCALE = 10;

export function WorldMap({
  dots = [],
  lineColor = "#0ea5e9",
  showLabels = true,
  labelClassName = "text-xs",
  animationDuration = 2,
  loop = true,
  className,
}: MapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);

  const { svgMap, mapWidth, mapHeight, projectedDots } = useMemo(() => {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    const svg = map.getSVG({
      radius: 0.22,
      color: "#03045E40",
      shape: "circle",
      backgroundColor: "white",
    });

    const vbMatch = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    const rawW = vbMatch ? Number(vbMatch[1]) : 198;
    const rawH = vbMatch ? Number(vbMatch[2]) : 100;

    const project = (lat: number, lng: number) => {
      const pin = map.getPin({ lat, lng });
      return { x: pin.x * SCALE, y: pin.y * SCALE };
    };

    const mapped = dots.map((dot) => ({
      start: { ...dot.start, ...project(dot.start.lat, dot.start.lng) },
      end: { ...dot.end, ...project(dot.end.lat, dot.end.lng) },
    }));

    return {
      svgMap: svg,
      mapWidth: rawW * SCALE,
      mapHeight: rawH * SCALE,
      projectedDots: mapped,
    };
  }, [dots]);

  const createCurvedPath = (
    start: { x: number; y: number },
    end: { x: number; y: number }
  ) => {
    const midX = (start.x + end.x) / 2;
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const midY = Math.min(start.y, end.y) - Math.max(60, dist * 0.2);
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  };

  // Calculate animation timing
  const staggerDelay = 0.3;
  const totalAnimationTime = dots.length * staggerDelay + animationDuration;
  const pauseTime = 2;
  const fullCycleDuration = totalAnimationTime + pauseTime;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg bg-white font-sans",
        className
      )}
      style={{ aspectRatio: `${mapWidth} / ${mapHeight}` }}
    >
      <Image
        src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`}
        className="pointer-events-none h-full w-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
        alt="world map"
        height={mapHeight}
        width={mapWidth}
        unoptimized
        loading="lazy"
        draggable={false}
      />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        className="pointer-events-auto absolute inset-0 h-full w-full select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="5%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="95%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {projectedDots.map((dot, i) => {
          const pathD = createCurvedPath(dot.start, dot.end);
          const startTime = (i * staggerDelay) / fullCycleDuration;
          const endTime =
            (i * staggerDelay + animationDuration) / fullCycleDuration;
          const resetTime = totalAnimationTime / fullCycleDuration;

          return (
            <g key={`path-group-${i}`}>
              <m.path
                d={pathD}
                fill="none"
                stroke="url(#path-gradient)"
                strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                animate={
                  loop
                    ? {
                        pathLength: [0, 0, 1, 1, 0],
                      }
                    : {
                        pathLength: 1,
                      }
                }
                transition={
                  loop
                    ? {
                        duration: fullCycleDuration,
                        times: [0, startTime, endTime, resetTime, 1],
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 0,
                      }
                    : {
                        duration: animationDuration,
                        delay: i * staggerDelay,
                        ease: "easeInOut",
                      }
                }
              />

              {loop && (
                <m.circle
                  r="8"
                  fill={lineColor}
                  initial={{ offsetDistance: "0%", opacity: 0 }}
                  animate={{
                    offsetDistance: [null, "0%", "100%", "100%", "100%"],
                    opacity: [0, 0, 1, 0, 0],
                  }}
                  transition={{
                    duration: fullCycleDuration,
                    times: [0, startTime, endTime, resetTime, 1],
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatDelay: 0,
                  }}
                  style={{
                    offsetPath: `path('${pathD}')`,
                  }}
                />
              )}
            </g>
          );
        })}

        {projectedDots.map((dot, i) => {
          const startPoint = dot.start;
          const endPoint = dot.end;

          return (
            <g key={`points-group-${i}`}>
              {/* Start Point */}
              <g key={`start-${i}`}>
                <m.g
                  onHoverStart={() =>
                    setHoveredLocation(dot.start.label || `Location ${i}`)
                  }
                  onHoverEnd={() => setHoveredLocation(null)}
                  className="cursor-pointer"
                  whileHover={{ scale: 1.2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <circle cx={startPoint.x} cy={startPoint.y} r="7" fill={lineColor} />
                  <circle
                    cx={startPoint.x}
                    cy={startPoint.y}
                    r="7"
                    fill={lineColor}
                    opacity="0.5"
                  >
                    <animate
                      attributeName="r"
                      from="7"
                      to="28"
                      dur="2s"
                      begin="0s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.6"
                      to="0"
                      dur="2s"
                      begin="0s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </m.g>

                {showLabels && dot.start.label && (
                  <m.g
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 * i + 0.3, duration: 0.5 }}
                    className="pointer-events-none hidden sm:block"
                  >
                    <foreignObject
                      x={startPoint.x - 110}
                      y={startPoint.y - 70}
                      width="220"
                      height="52"
                      className="block"
                    >
                      <div className="flex h-full items-center justify-center">
                        <span
                          className={cn(
                            "rounded-md border border-gray-200 bg-white/95 px-3 py-1 font-medium text-twilight shadow-sm",
                            labelClassName
                          )}
                          style={{ fontSize: "20px", lineHeight: 1.1 }}
                        >
                          {dot.start.label}
                        </span>
                      </div>
                    </foreignObject>
                  </m.g>
                )}
              </g>

              {/* End Point */}
              <g key={`end-${i}`}>
                <m.g
                  onHoverStart={() =>
                    setHoveredLocation(dot.end.label || `Destination ${i}`)
                  }
                  onHoverEnd={() => setHoveredLocation(null)}
                  className="cursor-pointer"
                  whileHover={{ scale: 1.2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <circle cx={endPoint.x} cy={endPoint.y} r="7" fill={lineColor} />
                  <circle
                    cx={endPoint.x}
                    cy={endPoint.y}
                    r="7"
                    fill={lineColor}
                    opacity="0.5"
                  >
                    <animate
                      attributeName="r"
                      from="7"
                      to="28"
                      dur="2s"
                      begin="0.5s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.6"
                      to="0"
                      dur="2s"
                      begin="0.5s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </m.g>

                {showLabels && dot.end.label && (
                  <m.g
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 * i + 0.5, duration: 0.5 }}
                    className="pointer-events-none hidden sm:block"
                  >
                    <foreignObject
                      x={endPoint.x - 110}
                      y={endPoint.y - 70}
                      width="220"
                      height="52"
                      className="block"
                    >
                      <div className="flex h-full items-center justify-center">
                        <span
                          className={cn(
                            "rounded-md border border-gray-200 bg-white/95 px-3 py-1 font-medium text-twilight shadow-sm",
                            labelClassName
                          )}
                          style={{ fontSize: "20px", lineHeight: 1.1 }}
                        >
                          {dot.end.label}
                        </span>
                      </div>
                    </foreignObject>
                  </m.g>
                )}
              </g>
            </g>
          );
        })}
      </svg>

      {/* Mobile Tooltip */}
      <AnimatePresence>
        {hoveredLocation && (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-4 rounded-lg border border-gray-200 bg-white/90 px-3 py-2 text-sm font-medium text-twilight backdrop-blur-sm sm:hidden"
          >
            {hoveredLocation}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

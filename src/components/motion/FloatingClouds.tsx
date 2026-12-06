"use client";

import Image from "next/image";
import { m } from "framer-motion";
import { useMotionProfile } from "@/lib/motion";

export function FloatingClouds() {
  const { shouldReduceMotion } = useMotionProfile();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      {/* Left-upper floating cloud */}
      <m.div
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, 22, 0], y: [0, -8, 0] }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -left-16 top-6 w-[320px] opacity-90 sm:-left-10 sm:top-10 sm:w-[480px] lg:w-[580px]"
      >
        <Image
          src="/images/clouds/cloud-1.png"
          alt=""
          width={2400}
          height={1000}
          sizes="(max-width: 640px) 320px, (max-width: 1024px) 480px, 580px"
          priority
          className="h-auto w-full object-contain sm:drop-shadow-[0_12px_28px_rgba(0,119,182,0.08)]"
        />
      </m.div>

      {/* Right-lower floating cloud — well separated so they never collide */}
      <m.div
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, -24, 0], y: [0, 8, 0] }
        }
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -right-14 bottom-12 w-[300px] opacity-85 sm:-right-8 sm:bottom-16 sm:w-[440px] lg:w-[540px]"
      >
        <Image
          src="/images/clouds/cloud-2.png"
          alt=""
          width={1600}
          height={800}
          sizes="(max-width: 640px) 300px, (max-width: 1024px) 440px, 540px"
          className="h-auto w-full object-contain sm:drop-shadow-[0_12px_28px_rgba(0,119,182,0.08)]"
        />
      </m.div>
    </div>
  );
}

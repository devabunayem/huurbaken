"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Conditions = dynamic(
  () => import("@/components/sections/Conditions").then((m) => m.Conditions),
  { ssr: false }
);
const References = dynamic(
  () => import("@/components/sections/References").then((m) => m.References),
  { ssr: false }
);
const Process = dynamic(
  () => import("@/components/sections/Process").then((m) => m.Process),
  { ssr: false }
);
const Comparison = dynamic(
  () => import("@/components/sections/Comparison").then((m) => m.Comparison),
  { ssr: false }
);
const QuickOfferCalculator = dynamic(
  () =>
    import("@/components/sections/QuickOfferCalculator").then(
      (m) => m.QuickOfferCalculator
    ),
  { ssr: false }
);
const Testimonials = dynamic(
  () => import("@/components/sections/Testimonials").then((m) => m.Testimonials),
  { ssr: false }
);
const Faq = dynamic(
  () => import("@/components/sections/Faq").then((m) => m.Faq),
  { ssr: false }
);
const FinalCta = dynamic(
  () => import("@/components/sections/FinalCta").then((m) => m.FinalCta),
  { ssr: false }
);

interface LazyHomeSectionsProps {
  referenceImages: (string | undefined)[];
  testimonialImages: (string | undefined)[];
  testimonialAvatars: (string | undefined)[];
  ctaImageSrc: string | undefined;
  showFaq: boolean;
}

export function LazyHomeSections({
  referenceImages,
  testimonialImages,
  testimonialAvatars,
  ctaImageSrc,
  showFaq,
}: LazyHomeSectionsProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const mountRest = () => {
      if (!cancelled) setReady(true);
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(mountRest, { timeout: 200 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = window.setTimeout(mountRest, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <>
      <Conditions />
      <References images={referenceImages} />
      <Process />
      <Comparison />
      <QuickOfferCalculator />
      <Testimonials images={testimonialImages} avatars={testimonialAvatars} />
      {showFaq && <Faq />}
      <FinalCta imageSrc={ctaImageSrc} />
    </>
  );
}

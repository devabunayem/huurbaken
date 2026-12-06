"use client";

import dynamic from "next/dynamic";
import { LazySection } from "@/components/motion/LazySection";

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
  return (
    <>
      <LazySection minHeight={640}>
        <Conditions />
      </LazySection>
      <LazySection minHeight={680} anchorPrefix="references">
        <References images={referenceImages} />
      </LazySection>
      <LazySection minHeight={620} anchorPrefix="how-it-works">
        <Process />
      </LazySection>
      <LazySection minHeight={680}>
        <Comparison />
      </LazySection>
      <LazySection minHeight={560}>
        <Testimonials images={testimonialImages} avatars={testimonialAvatars} />
      </LazySection>
      {showFaq && (
        <LazySection minHeight={640} anchorPrefix="faq">
          <Faq />
        </LazySection>
      )}
      <LazySection minHeight={520}>
        <FinalCta imageSrc={ctaImageSrc} />
      </LazySection>
    </>
  );
}

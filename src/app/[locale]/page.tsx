import { setRequestLocale } from "next-intl/server";
import { Conditions } from "@/components/sections/Conditions";
import { Comparison } from "@/components/sections/Comparison";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { References } from "@/components/sections/References";
import { Stats } from "@/components/sections/Stats";
import { Testimonials } from "@/components/sections/Testimonials";
import { resolvePublicAsset } from "@/lib/images";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const hasHeroImage = Boolean(resolvePublicAsset("/images/hero.webp"));
  const referenceImages = [
    resolvePublicAsset("/images/ref-1.webp"),
    resolvePublicAsset("/images/ref-2.webp"),
    resolvePublicAsset("/images/ref-3.webp"),
  ];
  const testimonialImages = [
    resolvePublicAsset("/images/testimonial-1.webp"),
    resolvePublicAsset("/images/testimonial-2.webp"),
    resolvePublicAsset("/images/testimonial-3.webp"),
  ];

  return (
    <>
      <Hero hasHeroImage={hasHeroImage} />
      <Stats />
      <Conditions />
      <References images={referenceImages} />
      <Process />
      <Comparison />
      <Testimonials images={testimonialImages} />
      <FinalCta imageSrc={resolvePublicAsset("/images/cta-band.webp")} />
    </>
  );
}

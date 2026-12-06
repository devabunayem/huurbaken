import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { LazyHomeSections } from "@/components/sections/LazyHomeSections";
import { Stats } from "@/components/sections/Stats";
import { SHOW_FAQ } from "@/lib/config";
import { detectHeroArtwork } from "@/lib/hero-artwork";
import { resolvePublicAsset } from "@/lib/images";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tFaq = await getTranslations({ locale, namespace: "faq" });
  const faqItems = tFaq.raw("items") as { q: string; a: string }[];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const heroArtwork = detectHeroArtwork();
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
  const testimonialAvatars = [
    resolvePublicAsset("/images/testimonial-1-avatar.webp"),
    resolvePublicAsset("/images/testimonial-2-avatar.webp"),
    resolvePublicAsset("/images/testimonial-3-avatar.webp"),
  ];

  return (
    <>
      {SHOW_FAQ && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <Hero artwork={heroArtwork} />
      <Stats />
      <LazyHomeSections
        referenceImages={referenceImages}
        testimonialImages={testimonialImages}
        testimonialAvatars={testimonialAvatars}
        ctaImageSrc={resolvePublicAsset("/images/cta-band.webp")}
        showFaq={SHOW_FAQ}
      />
    </>
  );
}

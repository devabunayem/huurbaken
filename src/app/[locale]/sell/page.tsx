import { getTranslations, setRequestLocale } from "next-intl/server";
import { SellLeadForm } from "@/components/forms/SellLeadForm";
import { FloatingClouds } from "@/components/motion/FloatingClouds";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default async function SellPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "sellPage" });

  return (
    <section className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-gradient-to-b from-[#A8E0F4] via-[#DDF3FA] to-white py-16 sm:py-24">
      <FloatingClouds />

      <div className="relative z-10 mx-auto max-w-[640px] px-5 sm:px-8">
        <div className="text-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <SectionHeading as="h1" className="mt-3">{t("title")}</SectionHeading>
          <p className="mx-auto mt-3 max-w-[480px] font-body text-[15px] leading-[1.6] text-twilight/80">
            {t("subtitle")}
          </p>
        </div>

        <SellLeadForm />
      </div>
    </section>
  );
}

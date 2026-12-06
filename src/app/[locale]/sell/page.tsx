import { getTranslations, setRequestLocale } from "next-intl/server";
import { SellLeadForm } from "@/components/forms/SellLeadForm";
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
    <section className="bg-cyan-50 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl px-6 md:px-10">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <SectionHeading className="mt-3">{t("title")}</SectionHeading>
        <SellLeadForm />
      </div>
    </section>
  );
}

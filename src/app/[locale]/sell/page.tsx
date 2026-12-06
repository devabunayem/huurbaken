import Image from "next/image";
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
    <section className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-gradient-to-b from-[#DFF4FA] via-[#F2FAFD] to-white py-14 sm:py-20">
      {/* Soft drifting cloud atmosphere matching Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] select-none overflow-hidden"
      >
        <div className="absolute -left-24 top-4 w-[680px] opacity-60 sm:w-[920px]">
          <Image
            src="/images/clouds/cloud-1.png"
            alt=""
            width={2400}
            height={1000}
            className="h-auto w-full object-contain"
            priority
          />
        </div>
        <div className="absolute -right-24 top-16 w-[520px] opacity-50 sm:w-[760px]">
          <Image
            src="/images/clouds/cloud-2.png"
            alt=""
            width={1600}
            height={800}
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[660px] px-5 sm:px-8">
        <div className="text-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <SectionHeading className="mt-3">{t("title")}</SectionHeading>
          <p className="mx-auto mt-3 max-w-[480px] font-body text-[15px] leading-[1.6] text-twilight/75">
            {t("subtitle")}
          </p>
        </div>

        <SellLeadForm />
      </div>
    </section>
  );
}

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.privacy" });

  const sections = [
    { title: t("s1Title"), body: t("s1Body") },
    { title: t("s2Title"), body: t("s2Body") },
    { title: t("s3Title"), body: t("s3Body") },
    { title: t("s4Title"), body: t("s4Body") },
  ];

  return (
    <section className="bg-cyan-50 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="font-body text-xs font-medium uppercase tracking-[0.14em] text-teal">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.08] tracking-tight text-twilight sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 font-body text-xs text-twilight/60">
          {t("updated")}
        </p>
        <p className="mt-6 font-body text-base leading-relaxed text-twilight/85">
          {t("intro")}
        </p>

        <div className="mt-10 space-y-6 rounded-2xl border border-twilight/10 bg-white p-6 sm:p-8">
          {sections.map((sec) => (
            <div key={sec.title}>
              <h2 className="font-heading text-xl text-twilight">
                {sec.title}
              </h2>
              <p className="mt-2 font-body text-sm leading-relaxed text-twilight/80">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Link
            href="/sell"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-teal px-6 py-3 font-body text-sm font-medium text-white transition-colors hover:bg-twilight"
          >
            {t("cta")}
          </Link>
        </div>
      </div>
    </section>
  );
}

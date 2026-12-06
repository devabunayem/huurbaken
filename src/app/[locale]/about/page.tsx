import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.about" });

  const pillars = [
    { title: t("pillar1Title"), body: t("pillar1Body") },
    { title: t("pillar2Title"), body: t("pillar2Body") },
    { title: t("pillar3Title"), body: t("pillar3Body") },
  ];

  return (
    <section className="bg-cyan-50 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <p className="font-body text-xs font-medium uppercase tracking-[0.14em] text-teal">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.08] tracking-tight text-twilight sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-6 max-w-2xl font-body text-base leading-relaxed text-twilight/80 sm:text-lg">
          {t("intro")}
        </p>

        <h2 className="mt-12 font-heading text-2xl text-twilight sm:text-3xl">
          {t("pillarsTitle")}
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-twilight/10 bg-white p-6 shadow-[0_1px_2px_rgba(3,4,94,0.04)]"
            >
              <h3 className="font-heading text-xl text-twilight">
                {pillar.title}
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-twilight/75">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10">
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

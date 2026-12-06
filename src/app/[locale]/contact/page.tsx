import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.contact" });

  return (
    <section className="bg-cyan-50 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <p className="font-body text-xs font-medium uppercase tracking-[0.14em] text-teal">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.08] tracking-tight text-twilight sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-twilight/80 sm:text-lg">
          {t("intro")}
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-twilight/10 bg-white p-6 shadow-[0_1px_2px_rgba(3,4,94,0.04)]">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-teal" strokeWidth={1.6} />
              <div>
                <p className="font-body text-xs font-medium uppercase tracking-wider text-twilight/60">
                  {t("phoneLabel")}
                </p>
                <a
                  href={`tel:${t("phoneValue").replace(/\s+/g, "")}`}
                  className="mt-1 inline-block font-heading text-xl text-twilight hover:text-teal"
                >
                  {t("phoneValue")}
                </a>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-teal" strokeWidth={1.6} />
              <div>
                <p className="font-body text-xs font-medium uppercase tracking-wider text-twilight/60">
                  {t("emailLabel")}
                </p>
                <a
                  href={`mailto:${t("emailValue")}`}
                  className="mt-1 inline-block font-heading text-xl text-twilight hover:text-teal"
                >
                  {t("emailValue")}
                </a>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-teal" strokeWidth={1.6} />
              <div>
                <p className="font-body text-xs font-medium uppercase tracking-wider text-twilight/60">
                  {t("officeTitle")}
                </p>
                <p className="mt-1 font-body text-sm text-twilight/85">
                  {t("officeAddress")}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-teal" strokeWidth={1.6} />
              <div>
                <p className="font-body text-xs font-medium uppercase tracking-wider text-twilight/60">
                  {t("hoursTitle")}
                </p>
                <p className="mt-1 font-body text-sm text-twilight/85">
                  {t("hoursBody")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-twilight p-7 text-white">
            <div>
              <h2 className="font-heading text-2xl leading-snug text-white">
                {t("ctaTitle")}
              </h2>
              <p className="mt-3 font-body text-sm leading-relaxed text-cyan-100/85">
                {t("ctaBody")}
              </p>
            </div>
            <div className="mt-8">
              <Link
                href="/sell"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-teal px-6 py-3 font-body text-sm font-medium text-white transition-colors hover:bg-surf"
              >
                {t("cta")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

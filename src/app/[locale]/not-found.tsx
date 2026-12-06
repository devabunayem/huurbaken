import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("pages.notFound");

  return (
    <section className="bg-cyan-50 py-24 sm:py-32">
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-5 px-5 sm:px-8">
        <p className="font-body text-xs font-medium uppercase tracking-[0.14em] text-teal">
          404
        </p>
        <h1 className="font-heading text-4xl text-twilight sm:text-5xl">
          {t("title")}
        </h1>
        <p className="font-body text-base text-twilight/75">
          {t("description")}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-teal px-6 py-3 font-body text-sm font-medium text-white transition-colors hover:bg-twilight"
          >
            {t("backHome")}
          </Link>
          <Link
            href="/sell"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-twilight/20 bg-white px-6 py-3 font-body text-sm font-medium text-twilight transition-colors hover:border-teal hover:text-teal"
          >
            {t("requestOffer")}
          </Link>
        </div>
      </div>
    </section>
  );
}

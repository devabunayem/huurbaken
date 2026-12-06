import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("pages.notFound");

  return (
    <section className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-16 sm:px-6">
      <h1 className="font-heading text-4xl font-semibold text-twilight">{t("title")}</h1>
      <Link
        href="/"
        className="rounded-md bg-teal px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-twilight"
      >
        {t("backHome")}
      </Link>
    </section>
  );
}

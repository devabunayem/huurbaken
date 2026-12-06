import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  return (
    <footer data-surface="dark" className="dark-surface bg-twilight text-cyan-100">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-col gap-1">
          <span className="font-heading text-lg font-semibold text-on-dark">
            {tCommon("brand")}
          </span>
          <span className="text-xs text-cyan-100/80">{tCommon("footerCopyright")}</span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 text-sm">
          <Link href="/about" className="transition-colors hover:text-surf">
            {tNav("about")}
          </Link>
          <Link href="/contact" className="transition-colors hover:text-surf">
            {tNav("contact")}
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-surf">
            {tNav("privacy")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}

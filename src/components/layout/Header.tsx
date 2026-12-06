import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header() {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  return (
    <header className="sticky top-0 z-40 border-b border-surface bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/brand/logo.png"
            alt={tCommon("brand")}
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
            priority
          />
          <span className="font-heading text-xl font-semibold tracking-tight text-twilight">
            {tCommon("brand")}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/" className="text-ink transition-colors hover:text-teal">
            {tNav("home")}
          </Link>
          <Link href="/sell" className="text-ink transition-colors hover:text-teal">
            {tNav("sell")}
          </Link>
          <Link href="/about" className="text-ink transition-colors hover:text-teal">
            {tNav("about")}
          </Link>
          <Link href="/contact" className="text-ink transition-colors hover:text-teal">
            {tNav("contact")}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitch />
          <Link
            href="/sell"
            className="rounded-md bg-teal px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-twilight"
          >
            {tNav("cta")}
          </Link>
        </div>
      </div>
    </header>
  );
}

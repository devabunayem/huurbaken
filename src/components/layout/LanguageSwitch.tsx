"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageSwitch() {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");

  function handleSwitch(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div
      role="group"
      aria-label={t("languageSwitch")}
      className="inline-flex items-center rounded-md border border-surface bg-bg p-0.5 text-xs font-medium"
    >
      {routing.locales.map((loc) => {
        const isActive = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => handleSwitch(loc)}
            aria-pressed={isActive}
            className={cn(
              "rounded px-2 py-1 uppercase transition-colors cursor-pointer",
              isActive
                ? "bg-teal text-on-primary"
                : "text-ink hover:bg-surface"
            )}
          >
            {loc}
          </button>
        );
      })}
    </div>
  );
}

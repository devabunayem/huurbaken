"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

interface LanguageSwitchProps {
  onDark?: boolean;
}

export function LanguageSwitch({ onDark = false }: LanguageSwitchProps) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");

  function handleSwitch(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale, scroll: false });
  }

  return (
    <div
      role="group"
      aria-label={t("languageSwitch")}
      className={cn(
        "inline-flex items-center rounded-lg border p-0.5 text-xs font-medium transition-colors",
        onDark
          ? "border-white/25 bg-white/10"
          : "border-twilight/15 bg-bg/80"
      )}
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
              "inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-md px-2.5 py-1 uppercase transition-colors",
              onDark
                ? isActive
                  ? "bg-white text-twilight"
                  : "text-white/85 hover:bg-white/15 hover:text-white"
                : isActive
                  ? "bg-twilight text-white"
                  : "text-twilight hover:bg-cyan-100"
            )}
          >
            {loc}
          </button>
        );
      })}
    </div>
  );
}

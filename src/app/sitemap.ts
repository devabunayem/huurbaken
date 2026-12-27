import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname } from "@/i18n/routing";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const publicRoutes: AppPathname[] = ["/", "/sell", "/map", "/about", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const pathname of publicRoutes) {
    for (const locale of routing.locales) {
      const localizedPath = getPathname({ locale, href: pathname });
      const languages = Object.fromEntries(
        routing.locales.map((altLocale) => [
          altLocale,
          `${siteUrl}${getPathname({ locale: altLocale, href: pathname })}`,
        ])
      );

      entries.push({
        url: `${siteUrl}${localizedPath}`,
        lastModified: new Date(),
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}

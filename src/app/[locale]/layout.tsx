import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LocaleCrossfade } from "@/components/motion/LocaleCrossfade";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { routing } from "@/i18n/routing";
import { instrumentSerif, inter } from "@/lib/fonts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("title"),
      template: `%s | ${t("title")}`,
    },
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        nl: "/nl",
        en: "/en",
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      locale: locale === "nl" ? "nl_NL" : "en_US",
      type: "website",
      siteName: "Huurbaken",
    },
    icons: {
      icon: [
        { url: "/brand/favicon.svg", type: "image/svg+xml" },
        { url: "/brand/favicon.ico", sizes: "any" },
        { url: "/brand/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      ],
      apple: "/brand/apple-touch-icon.png",
    },
    manifest: "/brand/site.webmanifest",
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const hasLogoFull = fs.existsSync(
    path.join(process.cwd(), "public/brand/logo-full.svg")
  );
  const hasLogoWhite = fs.existsSync(
    path.join(process.cwd(), "public/brand/logo-white.svg")
  );

  return (
    <html
      lang={locale}
      className={`${instrumentSerif.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <noscript>
          <style>{`*, *::before, *::after { opacity: 1 !important; transform: none !important; clip-path: none !important; }`}</style>
        </noscript>
      </head>
      <body className="min-h-full flex flex-col bg-bg text-ink font-body">
        <NextIntlClientProvider messages={messages}>
          <MotionProvider>
            <SmoothScroll />
            <ScrollProgress />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-teal focus:px-3 focus:py-2 focus:text-on-primary"
            >
              {tCommon("skipToContent")}
            </a>
            <Header hasLogoFull={hasLogoFull} hasLogoWhite={hasLogoWhite} />
            <main id="main-content" className="flex-1">
              <LocaleCrossfade locale={locale}>{children}</LocaleCrossfade>
            </main>
            <Footer hasLogoWhite={hasLogoWhite} />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

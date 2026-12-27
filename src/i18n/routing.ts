import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["nl", "en"],
  defaultLocale: "nl",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/sell": {
      nl: "/verkopen",
      en: "/sell",
    },
    "/thanks": {
      nl: "/bedankt",
      en: "/thanks",
    },
    "/about": {
      nl: "/over-ons",
      en: "/about",
    },
    "/map": {
      nl: "/kaart",
      en: "/map",
    },
    "/contact": {
      nl: "/contact",
      en: "/contact",
    },
    "/privacy": {
      nl: "/privacy",
      en: "/privacy",
    },
  },
});

export type AppLocale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;

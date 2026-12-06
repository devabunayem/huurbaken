"use client";

import { useLocale } from "next-intl";

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useLocale();
  const isNl = locale === "nl";

  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 py-20 text-center">
      <p className="font-body text-xs font-medium uppercase tracking-[0.14em] text-teal">
        Huurbaken
      </p>
      <h1 className="mt-3 font-heading text-3xl text-twilight sm:text-4xl">
        {isNl ? "Er ging iets mis" : "Something went wrong"}
      </h1>
      <p className="mt-3 max-w-md font-body text-sm text-twilight/70">
        {isNl
          ? "Deze pagina kon niet worden geladen. Probeer het opnieuw."
          : "This page could not be loaded. Please try again."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-twilight px-6 font-body text-sm font-medium text-white transition-colors hover:bg-twilight/90"
      >
        {isNl ? "Opnieuw proberen" : "Try again"}
      </button>
    </section>
  );
}

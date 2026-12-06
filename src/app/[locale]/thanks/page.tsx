import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { ThanksTimeline } from "@/components/sections/ThanksTimeline";
import { Skeleton } from "@/components/ui/Skeleton";

export default async function ThanksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <section className="bg-cyan-50">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl px-6 py-20 md:px-10">
            <Skeleton className="mx-auto h-16 w-16 rounded-full" />
            <Skeleton className="mx-auto mt-6 h-12 w-72" />
            <Skeleton className="mt-10 h-48 w-full rounded-2xl" />
          </div>
        }
      >
        <ThanksTimeline />
      </Suspense>
    </section>
  );
}

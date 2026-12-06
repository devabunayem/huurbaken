import { setRequestLocale } from "next-intl/server";
import { ThanksTimeline } from "@/components/sections/ThanksTimeline";

export default async function ThanksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <section className="bg-cyan-50">
      <ThanksTimeline />
    </section>
  );
}

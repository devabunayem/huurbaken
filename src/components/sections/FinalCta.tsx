"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { m, useScroll, useTransform } from "framer-motion";
import { Check, Loader2, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { RotatingBadge } from "@/components/motion/RotatingBadge";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface FinalCtaProps {
  imageSrc?: string;
}

const PROPERTY_TYPES = ["house", "apartment", "building"] as const;
const RENT_RANGES = ["r1", "r2", "r3", "r4", "r5"] as const;

export function FinalCta({ imageSrc }: FinalCtaProps) {
  const t = useTranslations("finalCta");
  const bandRef = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion, isMobile } = useMotionProfile();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [propertyType, setPropertyType] =
    useState<(typeof PROPERTY_TYPES)[number]>("house");
  const [rentRange, setRentRange] =
    useState<(typeof RENT_RANGES)[number]>("r2");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ["start end", "center center"],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(0% 4% 0% 4% round 24px)", "inset(0% 0% 0% 0% round 0px)"]
  );
  const innerScale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  const enableScrollExpand = !shouldReduceMotion && !isMobile;

  function handleScrollToForm() {
    const formEl = document.getElementById("final-cta-form");
    formEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !postcode.trim() ||
      !notes.trim() ||
      !consent
    ) {
      setError(t("form.requiredError"));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t("form.emailError"));
      return;
    }

    setStatus("loading");
    setTimeout(() => {
      setStatus("success");
    }, 600);
  }

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative z-10 border-t border-twilight/[0.08] bg-white"
    >
      {/* Full-bleed atmospheric photo with centered CTA overlay */}
      <div ref={bandRef} className="relative w-full">
        <div className="absolute right-6 top-6 z-30 md:right-12 md:top-10">
          <RotatingBadge
            text={t("badgeText")}
            ariaLabel={t("badgeLabel")}
          />
        </div>

        <m.div
          style={enableScrollExpand ? { clipPath } : undefined}
          className="relative w-full overflow-hidden"
        >
          <m.div
            style={enableScrollExpand ? { scale: innerScale } : undefined}
            className="w-full"
          >
            <ImagePlaceholder
              src={imageSrc}
              alt={t("imageAlt")}
              objectPosition="center 55%"
              className="h-[clamp(440px,56vh,580px)] w-full rounded-none"
              sizes="100vw"
            />
          </m.div>

          {/* Twilight scrim for crisp contrast on centered CTA */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-twilight/55 via-twilight/65 to-twilight/80"
          />

          {/* Centered CTA on top of the photo */}
          <div className="absolute inset-0 z-20 flex items-center justify-center px-6">
            <div className="mx-auto max-w-[660px] text-center">
              <Reveal>
                <Eyebrow className="text-cyan-100">{t("eyebrow")}</Eyebrow>
              </Reveal>
              <SplitReveal
                as="h2"
                id="final-cta-heading"
                text={t("title")}
                className="mt-3 font-heading text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.06] tracking-tight text-white"
              />
              <Reveal delay={0.12}>
                <p className="mx-auto mt-4 max-w-[540px] font-body text-[15px] leading-[1.6] text-white/90 sm:text-[16px]">
                  {t("body")}
                </p>
              </Reveal>

              <Reveal delay={0.2} className="mt-7 flex justify-center">
                <Magnetic>
                  <button
                    type="button"
                    onClick={handleScrollToForm}
                    className="group relative inline-flex h-[48px] cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-white px-7 font-body text-[15px] font-medium text-twilight transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-100 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-surf focus-visible:ring-offset-2"
                  >
                    <TextRoll label={t("cta")} />
                  </button>
                </Magnetic>
              </Reveal>
            </div>
          </div>
        </m.div>
      </div>

      {/* Architectural 2-column split inquiry card matching Huurbaken design system */}
      <div
        id="final-cta-form"
        className="scroll-mt-20 bg-white py-[clamp(72px,9vw,120px)]"
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-twilight/12 bg-white shadow-[0_20px_50px_-24px_rgba(3,4,94,0.14)]">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Column: Solid Twilight Brand Panel */}
                <div className="flex flex-col justify-between bg-twilight p-8 text-white sm:p-10 lg:col-span-5 lg:p-12">
                  <div>
                    <Eyebrow className="text-surf">{t("form.badge")}</Eyebrow>

                    <h3 className="mt-4 font-heading text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.06] tracking-tight text-white">
                      {t("form.heading")}{" "}
                      <span className="block italic text-cyan-100">
                        {t("form.headingItalic")}
                      </span>
                    </h3>

                    <ul className="mt-8 divide-y divide-white/12 border-y border-white/12">
                      {(["bullet1", "bullet2", "bullet3"] as const).map(
                        (bKey, idx) => (
                          <li
                            key={bKey}
                            className="flex items-baseline gap-3.5 py-3.5 font-body text-[14px] leading-[1.55] text-white/85"
                          >
                            <span className="font-body text-[11px] font-medium tracking-[0.14em] text-surf">
                              0{idx + 1}
                            </span>
                            <span>{t(`form.${bKey}`)}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Direct Acquisition Contact */}
                  <div className="mt-10 pt-4">
                    <div className="flex items-center gap-4">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15">
                        <Image
                          src="/images/testimonial-1-avatar.webp"
                          alt={t("form.advisorName")}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-heading text-xl leading-tight text-white">
                          {t("form.advisorName")}
                        </p>
                        <p className="mt-0.5 font-body text-xs text-white/65">
                          {t("form.advisorRole")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/12 pt-5">
                      <a
                        href={`tel:${t("form.advisorPhone").replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-2 font-body text-sm text-white/90 transition-colors hover:text-cyan-100"
                      >
                        <Phone className="h-3.5 w-3.5 text-surf" aria-hidden="true" />
                        <span>{t("form.advisorPhone")}</span>
                      </a>
                      <a
                        href="mailto:hello@huurbaken.nl"
                        className="font-body text-sm font-medium text-surf transition-colors hover:text-cyan-100"
                      >
                        {t("form.advisorEmailLabel")} →
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Clean Editorial Underline Form */}
                <div className="bg-white p-8 sm:p-10 lg:col-span-7 lg:p-12">
                  {status === "success" ? (
                    <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-twilight">
                        <Check className="h-5 w-5" />
                      </div>
                      <h4 className="mt-5 font-heading text-3xl text-twilight">
                        {t("form.successTitle")}
                      </h4>
                      <p className="mt-2.5 max-w-[400px] font-body text-[15px] leading-[1.6] text-twilight/75">
                        {t("form.successBody")}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="cta-name"
                          className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70"
                        >
                          {t("form.name")}
                        </label>
                        <input
                          id="cta-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t("form.namePlaceholder")}
                          className="mt-2 w-full border-b border-twilight/20 bg-transparent pb-2.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                        />
                      </div>

                      {/* Email & Phone */}
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="cta-email"
                            className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70"
                          >
                            {t("form.email")}
                          </label>
                          <input
                            id="cta-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t("form.emailPlaceholder")}
                            className="mt-2 w-full border-b border-twilight/20 bg-transparent pb-2.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cta-phone"
                            className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70"
                          >
                            {t("form.phone")}
                          </label>
                          <input
                            id="cta-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={t("form.phonePlaceholder")}
                            className="mt-2 w-full border-b border-twilight/20 bg-transparent pb-2.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Address & Postcode */}
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="cta-address"
                            className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70"
                          >
                            {t("form.address")}
                          </label>
                          <input
                            id="cta-address"
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder={t("form.addressPlaceholder")}
                            className="mt-2 w-full border-b border-twilight/20 bg-transparent pb-2.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cta-postcode"
                            className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70"
                          >
                            {t("form.postcode")}
                          </label>
                          <input
                            id="cta-postcode"
                            type="text"
                            value={postcode}
                            onChange={(e) => setPostcode(e.target.value)}
                            placeholder={t("form.postcodePlaceholder")}
                            className="mt-2 w-full border-b border-twilight/20 bg-transparent pb-2.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Property Type */}
                      <div>
                        <span className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70">
                          {t("form.propertyType")}
                        </span>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {PROPERTY_TYPES.map((typeKey) => {
                            const active = propertyType === typeKey;
                            return (
                              <button
                                key={typeKey}
                                type="button"
                                onClick={() => setPropertyType(typeKey)}
                                className={cn(
                                  "cursor-pointer rounded-lg border px-4 py-2 font-body text-xs font-medium transition-colors duration-200",
                                  active
                                    ? "border-twilight bg-twilight text-white"
                                    : "border-twilight/15 bg-white text-twilight/75 hover:border-teal/50 hover:text-twilight"
                                )}
                              >
                                {t(`form.types.${typeKey}`)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Monthly Rent Range */}
                      <div>
                        <span className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70">
                          {t("form.rentRange")}
                        </span>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {RENT_RANGES.map((rKey) => {
                            const active = rentRange === rKey;
                            return (
                              <button
                                key={rKey}
                                type="button"
                                onClick={() => setRentRange(rKey)}
                                className={cn(
                                  "cursor-pointer rounded-lg border px-4 py-2 font-body text-xs font-medium transition-colors duration-200",
                                  active
                                    ? "border-twilight bg-twilight text-white"
                                    : "border-twilight/15 bg-white text-twilight/75 hover:border-teal/50 hover:text-twilight"
                                )}
                              >
                                {t(`form.rentRanges.${rKey}`)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Notes / Lease Details */}
                      <div>
                        <label
                          htmlFor="cta-notes"
                          className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-twilight/70"
                        >
                          {t("form.notes")}
                        </label>
                        <textarea
                          id="cta-notes"
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={t("form.notesPlaceholder")}
                          className="mt-2 w-full resize-none border-b border-twilight/20 bg-transparent pb-2.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                        />
                      </div>

                      {/* Consent & Submit */}
                      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <label className="flex cursor-pointer items-start gap-2.5 font-body text-xs leading-relaxed text-twilight/70">
                          <input
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-twilight/30 accent-twilight"
                          />
                          <span>{t("form.consent")}</span>
                        </label>

                        <button
                          type="submit"
                          disabled={status === "loading"}
                          className="inline-flex h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-twilight px-6 font-body text-[14px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {status === "loading" && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                          <TextRoll
                            label={
                              status === "loading"
                                ? t("form.submitting")
                                : t("form.submit")
                            }
                          />
                        </button>
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="font-body text-xs font-medium text-red-600"
                        >
                          {error}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

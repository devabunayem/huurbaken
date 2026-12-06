"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { m, useScroll, useTransform } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, Phone } from "lucide-react";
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

          {/* Rich twilight scrim for crisp contrast on centered CTA */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#03045E]/60 via-[#03045E]/65 to-[#03045E]/80"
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
                className="mt-3 font-heading text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.06] tracking-tight text-white drop-shadow-sm"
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
                    className="group relative inline-flex h-[48px] cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-white px-7 font-body text-[15px] font-medium text-twilight shadow-[0_12px_30px_rgba(0,0,0,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-surf focus-visible:ring-offset-2"
                  >
                    <TextRoll label={t("cta")} />
                  </button>
                </Magnetic>
              </Reveal>
            </div>
          </div>
        </m.div>
      </div>

      {/* Custom-designed 2-column dark split inquiry card */}
      <div
        id="final-cta-form"
        className="scroll-mt-20 bg-white py-[clamp(64px,8vw,110px)]"
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#020636] p-7 text-white shadow-[0_32px_80px_-20px_rgba(3,4,94,0.45)] sm:p-11 lg:p-14">
              {/* Ambient radial glows */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-teal/25 blur-[110px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-surf/20 blur-[120px]"
              />

              <div className="relative z-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
                {/* Left Column: Value Proposition & Direct Advisor */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <span className="inline-flex items-center rounded-full border border-surf/35 bg-surf/10 px-4 py-1.5 font-body text-xs font-medium tracking-wide text-cyan-100">
                      {t("form.badge")}
                    </span>

                    <h3 className="mt-6 font-heading text-[clamp(2.1rem,3.6vw,3.15rem)] leading-[1.06] tracking-tight text-white">
                      {t("form.heading")}{" "}
                      <span className="block italic text-cyan-100">
                        {t("form.headingItalic")}
                      </span>
                    </h3>

                    <ul className="mt-7 space-y-3.5">
                      {(["bullet1", "bullet2", "bullet3"] as const).map((bKey) => (
                        <li
                          key={bKey}
                          className="flex items-start gap-3 font-body text-[14px] leading-[1.55] text-white/85"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-surf"
                            aria-hidden="true"
                          />
                          <span>{t(`form.${bKey}`)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Direct Advisor Block */}
                  <div className="mt-10 border-t border-white/10 pt-8 lg:mt-12">
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-twilight/60">
                        <Image
                          src="/images/testimonial-1-avatar.webp"
                          alt={t("form.advisorName")}
                          fill
                          sizes="64px"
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

                    <div className="mt-5 space-y-2">
                      <a
                        href={`tel:${t("form.advisorPhone").replace(/\s+/g, "")}`}
                        className="flex items-center gap-2.5 font-body text-sm text-white/85 transition-colors hover:text-white"
                      >
                        <Phone className="h-4 w-4 text-surf" aria-hidden="true" />
                        <span>{t("form.advisorPhone")}</span>
                      </a>
                      <a
                        href="mailto:hello@huurbaken.nl"
                        className="inline-block font-body text-sm font-medium text-surf transition-colors hover:text-cyan-100"
                      >
                        {t("form.advisorEmailLabel")} →
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Bespoke Underline-Style Form */}
                <div className="lg:col-span-7">
                  {status === "success" ? (
                    <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surf/20 text-surf">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                      <h4 className="mt-5 font-heading text-3xl text-white">
                        {t("form.successTitle")}
                      </h4>
                      <p className="mt-2.5 max-w-[420px] font-body text-[15px] leading-[1.6] text-white/80">
                        {t("form.successBody")}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="cta-name"
                          className="block font-body text-xs font-medium text-white/90"
                        >
                          {t("form.name")}
                        </label>
                        <input
                          id="cta-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t("form.namePlaceholder")}
                          className="mt-2 w-full border-b border-white/20 bg-transparent pb-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-surf focus:outline-none"
                        />
                      </div>

                      {/* Email & Phone */}
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="cta-email"
                            className="block font-body text-xs font-medium text-white/90"
                          >
                            {t("form.email")}
                          </label>
                          <input
                            id="cta-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t("form.emailPlaceholder")}
                            className="mt-2 w-full border-b border-white/20 bg-transparent pb-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-surf focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cta-phone"
                            className="block font-body text-xs font-medium text-white/90"
                          >
                            {t("form.phone")}
                          </label>
                          <input
                            id="cta-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={t("form.phonePlaceholder")}
                            className="mt-2 w-full border-b border-white/20 bg-transparent pb-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-surf focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Address & Postcode */}
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="cta-address"
                            className="block font-body text-xs font-medium text-white/90"
                          >
                            {t("form.address")}
                          </label>
                          <input
                            id="cta-address"
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder={t("form.addressPlaceholder")}
                            className="mt-2 w-full border-b border-white/20 bg-transparent pb-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-surf focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cta-postcode"
                            className="block font-body text-xs font-medium text-white/90"
                          >
                            {t("form.postcode")}
                          </label>
                          <input
                            id="cta-postcode"
                            type="text"
                            value={postcode}
                            onChange={(e) => setPostcode(e.target.value)}
                            placeholder={t("form.postcodePlaceholder")}
                            className="mt-2 w-full border-b border-white/20 bg-transparent pb-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-surf focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Property Type Pills */}
                      <div>
                        <span className="block font-body text-xs font-medium text-white/90">
                          {t("form.propertyType")}
                        </span>
                        <div className="mt-2.5 flex flex-wrap gap-2.5">
                          {PROPERTY_TYPES.map((typeKey) => {
                            const active = propertyType === typeKey;
                            return (
                              <button
                                key={typeKey}
                                type="button"
                                onClick={() => setPropertyType(typeKey)}
                                className={cn(
                                  "cursor-pointer rounded-lg border px-4 py-2 font-body text-xs font-medium transition-all duration-200",
                                  active
                                    ? "border-surf bg-surf/20 text-white shadow-[0_0_0_1px_rgba(0,180,216,0.4)]"
                                    : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white"
                                )}
                              >
                                {t(`form.types.${typeKey}`)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Monthly Rent Range Pills */}
                      <div>
                        <span className="block font-body text-xs font-medium text-white/90">
                          {t("form.rentRange")}
                        </span>
                        <div className="mt-2.5 flex flex-wrap gap-2.5">
                          {RENT_RANGES.map((rKey) => {
                            const active = rentRange === rKey;
                            return (
                              <button
                                key={rKey}
                                type="button"
                                onClick={() => setRentRange(rKey)}
                                className={cn(
                                  "cursor-pointer rounded-lg border px-4 py-2 font-body text-xs font-medium transition-all duration-200",
                                  active
                                    ? "border-surf bg-surf/20 text-white shadow-[0_0_0_1px_rgba(0,180,216,0.4)]"
                                    : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white"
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
                          className="block font-body text-xs font-medium text-white/90"
                        >
                          {t("form.notes")}
                        </label>
                        <textarea
                          id="cta-notes"
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={t("form.notesPlaceholder")}
                          className="mt-2 w-full resize-none border-b border-white/20 bg-transparent pb-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-surf focus:outline-none"
                        />
                      </div>

                      {/* Consent */}
                      <label className="flex cursor-pointer items-start gap-2.5 font-body text-xs leading-relaxed text-white/70">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-white/30 bg-transparent accent-surf"
                        />
                        <span>{t("form.consent")}</span>
                      </label>

                      {error && (
                        <p
                          role="alert"
                          className="font-body text-xs font-medium text-rose-300"
                        >
                          {error}
                        </p>
                      )}

                      {/* Submit CTA */}
                      <div>
                        <button
                          type="submit"
                          disabled={status === "loading"}
                          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0077B6] to-[#00B4D8] px-7 font-body text-sm font-medium text-white shadow-[0_12px_30px_rgba(0,180,216,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(0,180,216,0.45)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {status === "loading" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <ArrowRight className="h-4 w-4" />
                          )}
                          {status === "loading"
                            ? t("form.submitting")
                            : t("form.submit")}
                        </button>
                      </div>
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

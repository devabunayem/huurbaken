"use client";

import { useRef, useState } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { RotatingBadge } from "@/components/motion/RotatingBadge";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface FinalCtaProps {
  imageSrc?: string;
}

export function FinalCta({ imageSrc }: FinalCtaProps) {
  const t = useTranslations("finalCta");
  const bandRef = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion, isMobile } = useMotionProfile();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [propertyType, setPropertyType] = useState<"house" | "apartment" | "building">("house");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [tenancyType, setTenancyType] = useState<"indefinite" | "fixed" | "multiple">("indefinite");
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
      !monthlyRent.trim() ||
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

      {/* Contact & basic property questions form right below the photo */}
      <div
        id="final-cta-form"
        className="scroll-mt-20 bg-[#F7FAFC] py-[clamp(64px,8vw,110px)]"
      >
        <div className="mx-auto max-w-[820px] px-6 md:px-10">
          <Reveal>
            <div className="text-center">
              <h3 className="font-heading text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.1] tracking-tight text-twilight">
                {t("form.heading")}
              </h3>
              <p className="mx-auto mt-3 max-w-[520px] font-body text-[15px] leading-[1.6] text-twilight/75">
                {t("form.subheading")}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-10 rounded-3xl border border-twilight/10 bg-white p-6 shadow-[0_18px_45px_-18px_rgba(3,4,94,0.12)] sm:p-10">
              {status === "success" ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal/10 text-teal">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h4 className="mt-4 font-heading text-2xl text-twilight">
                    {t("form.successTitle")}
                  </h4>
                  <p className="mx-auto mt-2 max-w-[440px] font-body text-[15px] leading-[1.6] text-twilight/75">
                    {t("form.successBody")}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Row 1: Contact details */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="cta-name"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.name")} *
                      </label>
                      <input
                        id="cta-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cta-email"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.email")} *
                      </label>
                      <input
                        id="cta-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cta-phone"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.phone")} *
                      </label>
                      <input
                        id="cta-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Row 2: Property address & postcode */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="cta-address"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.address")} *
                      </label>
                      <input
                        id="cta-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cta-postcode"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.postcode")} *
                      </label>
                      <input
                        id="cta-postcode"
                        type="text"
                        value={postcode}
                        onChange={(e) => setPostcode(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Row 3: Property type, monthly rent & tenancy type */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                      <span className="block font-body text-xs font-medium text-twilight">
                        {t("form.propertyType")}
                      </span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {(["house", "apartment", "building"] as const).map((typeKey) => (
                          <button
                            key={typeKey}
                            type="button"
                            onClick={() => setPropertyType(typeKey)}
                            className={cn(
                              "h-11 cursor-pointer rounded-xl border px-2 font-body text-xs font-medium transition-all",
                              propertyType === typeKey
                                ? "border-teal bg-teal text-white"
                                : "border-twilight/15 bg-white text-twilight/75 hover:border-twilight/30"
                            )}
                          >
                            {t(`form.types.${typeKey}`)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="cta-rent"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.monthlyRent")} *
                      </label>
                      <input
                        id="cta-rent"
                        type="number"
                        min={0}
                        placeholder="1450"
                        value={monthlyRent}
                        onChange={(e) => setMonthlyRent(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cta-tenancy"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("form.tenancyType")}
                      </label>
                      <select
                        id="cta-tenancy"
                        value={tenancyType}
                        onChange={(e) =>
                          setTenancyType(
                            e.target.value as "indefinite" | "fixed" | "multiple"
                          )
                        }
                        className="mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-white px-3 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                      >
                        <option value="indefinite">
                          {t("form.tenancyOptions.indefinite")}
                        </option>
                        <option value="fixed">
                          {t("form.tenancyOptions.fixed")}
                        </option>
                        <option value="multiple">
                          {t("form.tenancyOptions.multiple")}
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Row 4: Optional notes */}
                  <div>
                    <label
                      htmlFor="cta-notes"
                      className="block font-body text-xs font-medium text-twilight"
                    >
                      {t("form.notes")}
                    </label>
                    <textarea
                      id="cta-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t("form.notesPlaceholder")}
                      className="mt-1.5 w-full rounded-xl border border-twilight/15 bg-white p-3.5 font-body text-sm text-twilight transition-colors focus:border-teal focus:outline-none"
                    />
                  </div>

                  {/* Consent + error + submit */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex cursor-pointer items-start gap-2.5 font-body text-xs leading-relaxed text-twilight/75">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-twilight/30 text-teal focus:ring-teal"
                      />
                      <span>{t("form.consent")}</span>
                    </label>

                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-twilight px-7 font-body text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {status === "loading" && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      {status === "loading" ? t("form.submitting") : t("form.submit")}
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}

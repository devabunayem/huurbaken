"use client";

import { useState } from "react";
import Image from "next/image";
import { Building2, Check, Home, Landmark, Loader2, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { WorldMap } from "@/components/ui/map";
import { cn } from "@/lib/utils";

interface FinalCtaProps {
  imageSrc?: string;
}

const PROPERTY_TYPES = [
  { key: "house", Icon: Home },
  { key: "apartment", Icon: Building2 },
  { key: "building", Icon: Landmark },
] as const;

export function FinalCta({ imageSrc: _imageSrc }: FinalCtaProps) {
  void _imageSrc;
  const t = useTranslations("finalCta");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [propertyType, setPropertyType] =
    useState<(typeof PROPERTY_TYPES)[number]["key"]>("house");
  const [monthlyRent, setMonthlyRent] = useState(1450);
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const estimateMin = Math.round((monthlyRent * 12 * 14) / 1000) * 1000;
  const estimateMax = Math.round((monthlyRent * 12 * 16.5) / 1000) * 1000;
  const sliderPercent = ((monthlyRent - 500) / (6000 - 500)) * 100;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !postcode.trim() ||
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
      className="relative z-10 border-t border-twilight/[0.08] bg-white pt-[clamp(72px,9vw,120px)]"
    >
      {/* Clean dotted world map showcase */}
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="mx-auto max-w-[680px] text-center">
          <Reveal>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
          </Reveal>
          <SplitReveal
            as="h2"
            id="final-cta-heading"
            text={t("title")}
            className="mt-3 font-heading text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] tracking-tight text-twilight"
          />
          <Reveal delay={0.12}>
            <p className="mx-auto mt-4 max-w-[560px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.18} className="mt-12">
          <WorldMap />
        </Reveal>
      </div>

      {/* Bespoke Interactive Offer Calculator & Acquisition Desk */}
      <div
        id="final-cta-form"
        className="scroll-mt-20 bg-white py-[clamp(64px,8vw,110px)]"
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-twilight/12 bg-white shadow-[0_24px_60px_-24px_rgba(3,4,94,0.16)]">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Column: Twilight Dossier & Live Offer Estimate */}
                <div className="flex flex-col justify-between bg-twilight p-8 text-white sm:p-10 lg:col-span-5 lg:p-12">
                  <div>
                    <Eyebrow className="text-surf">{t("form.badge")}</Eyebrow>

                    <h3 className="mt-4 font-heading text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.06] tracking-tight text-white">
                      {t("form.heading")}{" "}
                      <span className="block italic text-cyan-100">
                        {t("form.headingItalic")}
                      </span>
                    </h3>

                    {/* Live Dynamic Indicative Offer Preview */}
                    <div className="mt-8 rounded-xl border border-white/15 bg-white/[0.05] p-5">
                      <span className="block font-body text-[11px] font-medium uppercase tracking-[0.16em] text-cyan-100">
                        {t("form.estimateLabel")}
                      </span>
                      <p className="mt-2 font-heading text-[clamp(1.8rem,2.8vw,2.35rem)] leading-none tracking-tight text-white tabular-nums">
                        € {estimateMin.toLocaleString("en-US")} – €{" "}
                        {estimateMax.toLocaleString("en-US")}
                      </p>
                      <p className="mt-2.5 font-body text-xs leading-[1.55] text-white/70">
                        {t("form.estimateNote")}
                      </p>
                    </div>

                    <ul className="mt-7 space-y-2.5">
                      {(["bullet1", "bullet2", "bullet3"] as const).map(
                        (bKey, idx) => (
                          <li
                            key={bKey}
                            className="flex items-baseline gap-3 font-body text-[13.5px] leading-[1.5] text-white/85"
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

                  {/* Direct Acquisition Advisor */}
                  <div className="mt-10 border-t border-white/12 pt-6">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/15">
                        <Image
                          src="/images/testimonial-1-avatar.webp"
                          alt={t("form.advisorName")}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-heading text-lg leading-tight text-white">
                          {t("form.advisorName")}
                        </p>
                        <p className="mt-0.5 font-body text-xs text-white/65">
                          {t("form.advisorRole")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <a
                        href={`tel:${t("form.advisorPhone").replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-2 font-body text-xs font-medium text-white/90 transition-colors hover:text-cyan-100"
                      >
                        <Phone className="h-3.5 w-3.5 text-surf" aria-hidden="true" />
                        <span>{t("form.advisorPhone")}</span>
                      </a>
                      <a
                        href="mailto:hello@huurbaken.nl"
                        className="font-body text-xs font-medium text-surf transition-colors hover:text-cyan-100"
                      >
                        {t("form.advisorEmailLabel")} →
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive Property Form */}
                <div className="bg-white p-8 sm:p-10 lg:col-span-7 lg:p-12">
                  {status === "success" ? (
                    <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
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
                      {/* Visual Property Type Cards */}
                      <div>
                        <span className="block font-body text-xs font-medium text-twilight">
                          {t("form.propertyType")}
                        </span>
                        <div className="mt-2.5 grid grid-cols-3 gap-3">
                          {PROPERTY_TYPES.map(({ key, Icon }) => {
                            const active = propertyType === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setPropertyType(key)}
                                className={cn(
                                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-center transition-all duration-200",
                                  active
                                    ? "border-twilight bg-twilight text-white shadow-[0_10px_24px_-10px_rgba(3,4,94,0.4)]"
                                    : "border-twilight/12 bg-[#F8FBFD] text-twilight/75 hover:border-teal/40 hover:bg-white hover:text-twilight"
                                )}
                              >
                                <Icon
                                  className={cn(
                                    "h-4 w-4",
                                    active ? "text-surf" : "text-teal"
                                  )}
                                  aria-hidden="true"
                                />
                                <span className="font-body text-xs font-medium leading-tight">
                                  {t(`form.types.${key}`)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Interactive Monthly Rent Slider */}
                      <div className="rounded-xl border border-twilight/10 bg-[#F8FBFD] p-4 sm:p-5">
                        <div className="flex items-baseline justify-between gap-4">
                          <label
                            htmlFor="cta-rent-slider"
                            className="font-body text-xs font-medium text-twilight"
                          >
                            {t("form.rentRange")}
                          </label>
                          <span className="font-heading text-2xl leading-none text-twilight tabular-nums">
                            € {monthlyRent.toLocaleString("en-US")}
                          </span>
                        </div>
                        <input
                          id="cta-rent-slider"
                          type="range"
                          min={500}
                          max={6000}
                          step={50}
                          value={monthlyRent}
                          onChange={(e) => setMonthlyRent(Number(e.target.value))}
                          style={{
                            background: `linear-gradient(to right, #0077B6 0%, #0077B6 ${sliderPercent}%, rgba(3,4,94,0.12) ${sliderPercent}%, rgba(3,4,94,0.12) 100%)`,
                          }}
                          className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full accent-twilight"
                        />
                        <div className="mt-2 flex justify-between font-body text-[11px] text-twilight/50 tabular-nums">
                          <span>€ 500</span>
                          <span>€ 3,250</span>
                          <span>€ 6,000+</span>
                        </div>
                      </div>

                      {/* Contact & Address Fields */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                            placeholder={t("form.namePlaceholder")}
                            className="mt-1.5 h-11 w-full rounded-xl border border-twilight/12 bg-[#F8FBFD] px-3.5 font-body text-sm text-twilight placeholder:text-twilight/35 transition-all focus:border-teal focus:bg-white focus:outline-none focus:ring-3 focus:ring-teal/10"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cta-phone"
                            className="block font-body text-xs font-medium text-twilight"
                          >
                            {t("form.phone")}
                          </label>
                          <input
                            id="cta-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={t("form.phonePlaceholder")}
                            className="mt-1.5 h-11 w-full rounded-xl border border-twilight/12 bg-[#F8FBFD] px-3.5 font-body text-sm text-twilight placeholder:text-twilight/35 transition-all focus:border-teal focus:bg-white focus:outline-none focus:ring-3 focus:ring-teal/10"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="cta-email"
                            className="block font-body text-xs font-medium text-twilight"
                          >
                            {t("form.email")}
                          </label>
                          <input
                            id="cta-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t("form.emailPlaceholder")}
                            className="mt-1.5 h-11 w-full rounded-xl border border-twilight/12 bg-[#F8FBFD] px-3.5 font-body text-sm text-twilight placeholder:text-twilight/35 transition-all focus:border-teal focus:bg-white focus:outline-none focus:ring-3 focus:ring-teal/10"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cta-postcode"
                            className="block font-body text-xs font-medium text-twilight"
                          >
                            {t("form.postcode")}
                          </label>
                          <input
                            id="cta-postcode"
                            type="text"
                            value={postcode}
                            onChange={(e) => setPostcode(e.target.value)}
                            placeholder={t("form.postcodePlaceholder")}
                            className="mt-1.5 h-11 w-full rounded-xl border border-twilight/12 bg-[#F8FBFD] px-3.5 font-body text-sm text-twilight placeholder:text-twilight/35 transition-all focus:border-teal focus:bg-white focus:outline-none focus:ring-3 focus:ring-teal/10"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="cta-address"
                          className="block font-body text-xs font-medium text-twilight"
                        >
                          {t("form.address")}
                        </label>
                        <input
                          id="cta-address"
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder={t("form.addressPlaceholder")}
                          className="mt-1.5 h-11 w-full rounded-xl border border-twilight/12 bg-[#F8FBFD] px-3.5 font-body text-sm text-twilight placeholder:text-twilight/35 transition-all focus:border-teal focus:bg-white focus:outline-none focus:ring-3 focus:ring-teal/10"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="cta-notes"
                          className="block font-body text-xs font-medium text-twilight"
                        >
                          {t("form.notes").replace(" *", "")}
                        </label>
                        <textarea
                          id="cta-notes"
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={t("form.notesPlaceholder")}
                          className="mt-1.5 w-full resize-none rounded-xl border border-twilight/12 bg-[#F8FBFD] p-3.5 font-body text-sm text-twilight placeholder:text-twilight/35 transition-all focus:border-teal focus:bg-white focus:outline-none focus:ring-3 focus:ring-teal/10"
                        />
                      </div>

                      {/* Consent & Submit */}
                      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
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
                          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-twilight px-7 font-body text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 disabled:cursor-not-allowed disabled:opacity-60"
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

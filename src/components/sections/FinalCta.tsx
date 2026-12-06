"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TextRoll } from "@/components/motion/TextRoll";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { WorldMap } from "@/components/ui/map";

interface FinalCtaProps {
  imageSrc?: string;
}

export function FinalCta({ imageSrc: _imageSrc }: FinalCtaProps) {
  void _imageSrc;
  const t = useTranslations("finalCta");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim() || !address.trim()) {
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
    }, 550);
  }

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative z-10 border-t border-twilight/[0.08] bg-white py-[clamp(72px,9vw,120px)]"
    >
      {/* Clean dotted world map */}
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
            <p className="mx-auto mt-4 max-w-[540px] font-body text-[15px] leading-[1.6] text-twilight/75 sm:text-[16px]">
              {t("body")}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.18} className="mt-12">
          <WorldMap />
        </Reveal>
      </div>

      {/* Ultra-minimal centered contact form */}
      <div
        id="final-cta-form"
        className="mx-auto mt-16 max-w-[540px] scroll-mt-24 px-6 md:mt-20"
      >
        <Reveal>
          {status === "success" ? (
            <div className="rounded-2xl border border-twilight/10 px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-cyan-100 text-twilight">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-heading text-2xl text-twilight">
                {t("form.successTitle")}
              </h3>
              <p className="mt-2 font-body text-sm leading-[1.6] text-twilight/75">
                {t("form.successBody")}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cta-name"
                    className="block font-body text-xs font-medium text-twilight/70"
                  >
                    {t("form.name")}
                  </label>
                  <input
                    id="cta-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("form.namePlaceholder")}
                    className="mt-1.5 w-full border-b border-twilight/20 bg-transparent py-2 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cta-phone"
                    className="block font-body text-xs font-medium text-twilight/70"
                  >
                    {t("form.phone").replace(" *", "")}
                  </label>
                  <input
                    id="cta-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t("form.phonePlaceholder")}
                    className="mt-1.5 w-full border-b border-twilight/20 bg-transparent py-2 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cta-email"
                    className="block font-body text-xs font-medium text-twilight/70"
                  >
                    {t("form.email").replace(" *", "")}
                  </label>
                  <input
                    id="cta-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("form.emailPlaceholder")}
                    className="mt-1.5 w-full border-b border-twilight/20 bg-transparent py-2 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cta-address"
                    className="block font-body text-xs font-medium text-twilight/70"
                  >
                    {t("form.address").replace(" *", "")}
                  </label>
                  <input
                    id="cta-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("form.addressPlaceholder")}
                    className="mt-1.5 w-full border-b border-twilight/20 bg-transparent py-2 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="font-body text-xs font-medium text-red-600"
                >
                  {error}
                </p>
              )}

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-twilight px-8 font-body text-[14px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-twilight/90 disabled:cursor-not-allowed disabled:opacity-60"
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
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}

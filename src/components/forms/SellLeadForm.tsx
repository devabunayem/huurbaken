"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { CountUp } from "@/components/motion/CountUp";
import { TextRoll } from "@/components/motion/TextRoll";
import { useRouter } from "@/i18n/navigation";
import { MOTION, useMotionProfile } from "@/lib/motion";

export function SellLeadForm() {
  const t = useTranslations("sellPage");
  const router = useRouter();
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [propertyType, setPropertyType] = useState<"house" | "apartment" | "building">("house");
  const [monthlyRent, setMonthlyRent] = useState(1450);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const estimateMin = Math.round((monthlyRent * 12 * 14) / 1000) * 1000;
  const estimateMax = Math.round((monthlyRent * 12 * 16.5) / 1000) * 1000;

  function triggerError(msg: string) {
    setError(msg);
    setShakeKey((k) => k + 1);
  }

  function handleNext() {
    setError(null);
    if (step === 1 && (!address.trim() || !postcode.trim())) {
      triggerError(t("requiredError"));
      return;
    }
    setDirection(1);
    setStep((s) => Math.min(3, s + 1));
  }

  function handleBack() {
    setError(null);
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) return;
    setError(null);
    if (!name.trim() || !phone.trim() || !consent) {
      triggerError(t("requiredError"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      triggerError(t("emailError"));
      return;
    }

    setStatus("loading");
    setTimeout(() => {
      setStatus("success");
      setTimeout(() => {
        router.push("/thanks");
      }, 650);
    }, 550);
  }

  const stepTitle =
    step === 1 ? t("step1Title") : step === 2 ? t("step2Title") : t("step3Title");

  return (
    <div className="mt-8 rounded-2xl border border-twilight/10 bg-white p-6 shadow-sm sm:p-10">
      {/* Progress bar & crossfading step label */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-medium text-twilight/70">
          <AnimatePresence mode="wait">
            <m.span
              key={step}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {t("stepLabel", { step })} — {stepTitle}
            </m.span>
          </AnimatePresence>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-cyan-100">
          <m.div
            animate={{ scaleX: step / 3 }}
            transition={{ duration: scaleDuration(0.5), ease: MOTION.ease }}
            className="h-full w-full origin-left bg-teal"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="relative min-h-[280px]">
          <AnimatePresence mode="wait" custom={direction}>
            <m.div
              key={step}
              custom={direction}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? 32 : -32 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction > 0 ? -32 : 32,
                      transition: {
                        duration: scaleDuration(0.25),
                        ease: MOTION.ease,
                      },
                    }
              }
              transition={{ duration: scaleDuration(0.4), ease: MOTION.ease }}
              className="space-y-4"
            >
              {step === 1 && (
                <>
                  <div>
                    <label
                      htmlFor="sell-address"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("address")}
                    </label>
                    <input
                      id="sell-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sell-postcode"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("postcode")}
                    </label>
                    <input
                      id="sell-postcode"
                      type="text"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sell-type"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("propertyType")}
                    </label>
                    <select
                      id="sell-type"
                      value={propertyType}
                      onChange={(e) =>
                        setPropertyType(
                          e.target.value as "house" | "apartment" | "building"
                        )
                      }
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    >
                      <option value="house">{t("types.house")}</option>
                      <option value="apartment">{t("types.apartment")}</option>
                      <option value="building">{t("types.building")}</option>
                    </select>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <label
                      htmlFor="sell-rent"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("monthlyRent")}
                    </label>
                    <input
                      id="sell-rent"
                      type="number"
                      min={300}
                      step={50}
                      value={monthlyRent}
                      onChange={(e) =>
                        setMonthlyRent(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    />
                  </div>

                  <div className="relative mt-6 overflow-hidden rounded-xl border border-twilight/10 bg-cyan-50 p-6 text-center">
                    {!shouldReduceMotion && (
                      <m.div
                        aria-hidden="true"
                        initial={{ scale: 0.85, opacity: 0.6 }}
                        animate={{ scale: 1.15, opacity: 0 }}
                        transition={{ duration: 1.1, ease: MOTION.ease }}
                        className="pointer-events-none absolute inset-2 rounded-xl border-2 border-surf"
                      />
                    )}
                    <div className="font-heading text-3xl text-twilight sm:text-4xl">
                      € <CountUp value={estimateMin} duration={1.4} /> – €{" "}
                      <CountUp value={estimateMax} duration={1.4} />
                    </div>
                    <m.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: shouldReduceMotion ? 0 : 0.6, duration: 0.4 }}
                      className="mt-2 text-xs font-medium uppercase tracking-wider text-twilight/70"
                    >
                      {t("indicativeLabel")}
                    </m.p>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <label
                      htmlFor="sell-name"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("name")}
                    </label>
                    <input
                      id="sell-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sell-email"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("email")}
                    </label>
                    <input
                      id="sell-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sell-phone"
                      className="block text-sm font-medium text-twilight"
                    >
                      {t("phone")}
                    </label>
                    <input
                      id="sell-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-twilight/20 bg-cyan-50/40 px-3.5 text-sm text-twilight focus-visible:ring-2 focus-visible:ring-teal"
                    />
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 pt-2 text-xs text-twilight/80">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-twilight/30 accent-teal"
                    />
                    <span>{t("consent")}</span>
                  </label>
                </>
              )}
            </m.div>
          </AnimatePresence>
        </div>

        {error && (
          <m.p
            key={shakeKey}
            role="alert"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 0 }}
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, x: [0, -6, 6, -4, 4, 0] }
            }
            transition={{ duration: 0.3 }}
            className="mt-3 text-sm font-medium text-[#9B1C1C]"
          >
            {error}
          </m.p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="group inline-flex h-[44px] items-center justify-center rounded-lg border border-twilight/15 bg-cyan-100 px-5 text-[15px] font-medium text-twilight transition-all hover:bg-cyan-100/80 focus-visible:ring-2 focus-visible:ring-teal"
            >
              <TextRoll label={t("back")} />
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              key="next-btn"
              type="button"
              onClick={handleNext}
              className="group inline-flex h-[44px] items-center justify-center rounded-lg bg-twilight px-5 text-[15px] font-medium text-white transition-all hover:bg-twilight/90 focus-visible:ring-2 focus-visible:ring-teal"
            >
              <TextRoll label={t("next")} />
            </button>
          ) : (
            <button
              key="submit-btn"
              type="submit"
              disabled={status !== "idle"}
              className="group inline-flex h-[44px] min-w-[160px] items-center justify-center gap-2 rounded-lg bg-twilight px-5 text-[15px] font-medium text-white transition-all hover:bg-twilight/90 disabled:opacity-90 focus-visible:ring-2 focus-visible:ring-teal"
            >
              {status === "loading" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <TextRoll label={t("submitting")} />
                </>
              )}
              {status === "success" && (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-surf"
                  aria-label={t("submitted")}
                >
                  <m.path
                    d="M20 6 9 17l-5-5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, ease: MOTION.ease }}
                  />
                </svg>
              )}
              {status === "idle" && <TextRoll label={t("submit")} />}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

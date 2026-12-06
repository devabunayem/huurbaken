"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Building2, Check, Home, Landmark, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";

type PropertyType = "house" | "apartment" | "building";
type FieldErrors = Partial<
  Record<
    | "postcode"
    | "houseNumber"
    | "streetCity"
    | "unitCount"
    | "monthlyRent"
    | "name"
    | "email"
    | "phone"
    | "consent"
    | "submit",
    string
  >
>;

const POSTCODE_REGEX = /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PROPERTY_CARDS: { key: PropertyType; Icon: typeof Home }[] = [
  { key: "house", Icon: Home },
  { key: "apartment", Icon: Building2 },
  { key: "building", Icon: Landmark },
];

function formatPostcode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 6);
  if (cleaned.length > 4) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
  }
  return cleaned;
}

function isValidPhone(raw: string): boolean {
  const cleaned = raw.trim();
  if (!/^[+\d\s()-]+$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, "");
  return digits.length >= 9;
}

export function SellLeadForm() {
  const t = useTranslations("sellPage");
  const locale = useLocale() === "nl" ? "nl" : "en";
  const router = useRouter();
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  // Step 1: Contact details
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"" | "owner" | "heir" | "other">("");
  const [bestTime, setBestTime] = useState<"" | "morning" | "afternoon" | "evening">("");

  // Step 2: Property location
  const [postcode, setPostcode] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [streetCity, setStreetCity] = useState("");
  const [pdokStatus, setPdokStatus] = useState<"idle" | "loading" | "found">("idle");
  const [streetTouched, setStreetTouched] = useState(false);

  // Step 3: Property type
  const [propertyType, setPropertyType] = useState<PropertyType>("house");
  const [unitCount, setUnitCount] = useState("");

  // Step 4: Tenant, rent, message & consent
  const [rentedOut, setRentedOut] = useState<"yes" | "no">("yes");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [leaseType, setLeaseType] = useState<"" | "indefinite" | "fixed" | "notSure">("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [consentAt, setConsentAt] = useState<string | null>(null);

  // Hidden honeypot
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  // Auto-lookup street & city via Dutch PDOK Locatieserver when postcode + houseNumber are valid
  useEffect(() => {
    const pc = postcode.replace(/\s+/g, "");
    const hn = houseNumber.trim();
    if (!POSTCODE_REGEX.test(pc) || !hn) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPdokStatus("loading");
      try {
        const q = encodeURIComponent(`${pc} ${hn}`);
        const res = await fetch(
          `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${q}&fq=type:adres&rows=1`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setPdokStatus("idle");
          return;
        }
        const data = (await res.json()) as {
          response?: {
            docs?: Array<{ straatnaam?: string; woonplaatsnaam?: string }>;
          };
        };
        const doc = data.response?.docs?.[0];
        if (doc?.straatnaam && doc?.woonplaatsnaam && !streetTouched) {
          setStreetCity(`${doc.straatnaam}, ${doc.woonplaatsnaam}`);
          setPdokStatus("found");
          setErrors((prev) => ({ ...prev, streetCity: undefined }));
        } else {
          setPdokStatus("idle");
        }
      } catch {
        setPdokStatus("idle");
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [postcode, houseNumber, streetTouched]);

  const parsedRent = Number(monthlyRent.replace(",", "."));
  const hasValidRent =
    rentedOut === "yes" &&
    Number.isFinite(parsedRent) &&
    parsedRent > 0 &&
    parsedRent <= 50000;

  const estimateMin = hasValidRent
    ? Math.round((parsedRent * 12 * 14) / 1000) * 1000
    : null;
  const estimateMax = hasValidRent
    ? Math.round((parsedRent * 12 * 16.5) / 1000) * 1000
    : null;

  function validateStep(currentStep: number): boolean {
    const nextErrors: FieldErrors = {};

    if (currentStep === 1) {
      if (!name.trim()) {
        nextErrors.name = t("errors.name");
      }
      if (!isValidPhone(phone)) {
        nextErrors.phone = t("errors.phone");
      }
      if (!EMAIL_REGEX.test(email.trim())) {
        nextErrors.email = t("errors.email");
      }
    } else if (currentStep === 2) {
      if (!POSTCODE_REGEX.test(postcode.trim())) {
        nextErrors.postcode = t("errors.postcode");
      }
      if (!houseNumber.trim()) {
        nextErrors.houseNumber = t("errors.houseNumber");
      }
      if (streetCity.trim().length < 2) {
        nextErrors.streetCity = t("errors.streetCity");
      }
    } else if (currentStep === 3) {
      if (propertyType === "building") {
        const units = Number(unitCount);
        if (!Number.isInteger(units) || units < 1 || units > 99) {
          nextErrors.unitCount = t("errors.unitCount");
        }
      }
    } else if (currentStep === 4) {
      if (rentedOut === "yes") {
        if (!Number.isFinite(parsedRent) || parsedRent <= 0 || parsedRent > 50000) {
          nextErrors.monthlyRent = t("errors.monthlyRent");
        }
      }
      if (!consent) {
        nextErrors.consent = t("errors.consent");
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleNext() {
    if (!validateStep(step)) return;
    setDirection(1);
    setStep((s) => Math.min(4, s + 1));
  }

  function handleBack() {
    setErrors({});
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }
    if (!validateStep(4)) return;

    setStatus("loading");
    const nowIso = new Date().toISOString();

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postcode: postcode.trim(),
          houseNumber: houseNumber.trim(),
          streetCity: streetCity.trim(),
          propertyType,
          unitCount: propertyType === "building" ? Number(unitCount) : null,
          rentedOut,
          monthlyRent: rentedOut === "yes" ? parsedRent : null,
          leaseType,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          role,
          bestTime,
          message: message.trim(),
          consent: true,
          locale,
          honeypot,
          estimate_min: estimateMin,
          estimate_max: estimateMax,
          created_at: nowIso,
          status: "new",
          consent_at: consentAt || nowIso,
        }),
      });

      if (!res.ok) {
        setStatus("idle");
        setErrors({ submit: t("errors.submit") });
        return;
      }

      setStatus("success");
      setTimeout(() => {
        router.push("/thanks");
      }, 450);
    } catch {
      setStatus("idle");
      setErrors({ submit: t("errors.submit") });
    }
  }

  const stepTitle =
    step === 1
      ? t("step1Title")
      : step === 2
        ? t("step2Title")
        : step === 3
          ? t("step3Title")
          : t("step4Title");

  const inputBase =
    "mt-1.5 h-11 w-full rounded-xl border border-twilight/15 bg-[#F9FCFE] px-3.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:bg-white focus:outline-none";

  return (
    <div className="mt-8 rounded-2xl border border-white/80 bg-white/95 p-6 shadow-[0_24px_60px_-24px_rgba(3,4,94,0.16)] backdrop-blur-md sm:p-10">
      {/* Progress bar & step label */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-twilight/70">
          <span>{t("stepLabel", { step })}</span>
          <span className="font-heading text-base text-twilight">{stepTitle}</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-cyan-100">
          <m.div
            animate={{ scaleX: step / 4 }}
            transition={{ duration: scaleDuration(0.45), ease: MOTION.ease }}
            className="h-full w-full origin-left bg-teal"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Hidden honeypot for spam bots */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          aria-hidden="true"
          className="sr-only"
        />

        <div className="relative min-h-[260px]">
          <AnimatePresence mode="wait" custom={direction}>
            <m.div
              key={step}
              custom={direction}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? 24 : -24 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? -24 : 24 }
              }
              transition={{ duration: scaleDuration(0.25), ease: MOTION.ease }}
              className="space-y-5"
            >
              {step === 1 && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="sell-name"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("name")} *
                      </label>
                      <input
                        id="sell-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((p) => ({ ...p, name: undefined }));
                          }
                        }}
                        placeholder={t("namePlaceholder")}
                        className={inputBase}
                      />
                      {errors.name && (
                        <p className="mt-1.5 font-body text-xs text-amber-800">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="sell-phone"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("phone")} *
                      </label>
                      <input
                        id="sell-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((p) => ({ ...p, phone: undefined }));
                          }
                        }}
                        placeholder={t("phonePlaceholder")}
                        className={inputBase}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 font-body text-xs text-amber-800">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sell-email"
                      className="block font-body text-xs font-medium text-twilight"
                    >
                      {t("email")} *
                    </label>
                    <input
                      id="sell-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((p) => ({ ...p, email: undefined }));
                        }
                      }}
                      placeholder={t("emailPlaceholder")}
                      className={inputBase}
                    />
                    {errors.email && (
                      <p className="mt-1.5 font-body text-xs text-amber-800">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="sell-role"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("role")}
                      </label>
                      <select
                        id="sell-role"
                        value={role}
                        onChange={(e) =>
                          setRole(
                            e.target.value as "" | "owner" | "heir" | "other"
                          )
                        }
                        className={inputBase}
                      >
                        <option value="">{t("roleOptions.placeholder")}</option>
                        <option value="owner">{t("roleOptions.owner")}</option>
                        <option value="heir">{t("roleOptions.heir")}</option>
                        <option value="other">{t("roleOptions.other")}</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sell-best-time"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("bestTime")}
                      </label>
                      <select
                        id="sell-best-time"
                        value={bestTime}
                        onChange={(e) =>
                          setBestTime(
                            e.target.value as "" | "morning" | "afternoon" | "evening"
                          )
                        }
                        className={inputBase}
                      >
                        <option value="">{t("bestTimeOptions.placeholder")}</option>
                        <option value="morning">{t("bestTimeOptions.morning")}</option>
                        <option value="afternoon">
                          {t("bestTimeOptions.afternoon")}
                        </option>
                        <option value="evening">{t("bestTimeOptions.evening")}</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="sell-postcode"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("postcode")} *
                      </label>
                      <input
                        id="sell-postcode"
                        type="text"
                        autoCapitalize="characters"
                        autoComplete="postal-code"
                        value={postcode}
                        onChange={(e) => {
                          setStreetTouched(false);
                          setPdokStatus("idle");
                          setPostcode(formatPostcode(e.target.value));
                          if (errors.postcode) {
                            setErrors((p) => ({ ...p, postcode: undefined }));
                          }
                        }}
                        placeholder={t("postcodePlaceholder")}
                        className={inputBase}
                      />
                      {errors.postcode && (
                        <p className="mt-1.5 font-body text-xs text-amber-800">
                          {errors.postcode}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="sell-house-number"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("houseNumber")} *
                      </label>
                      <input
                        id="sell-house-number"
                        type="text"
                        value={houseNumber}
                        onChange={(e) => {
                          setStreetTouched(false);
                          setPdokStatus("idle");
                          setHouseNumber(e.target.value);
                          if (errors.houseNumber) {
                            setErrors((p) => ({ ...p, houseNumber: undefined }));
                          }
                        }}
                        placeholder={t("houseNumberPlaceholder")}
                        className={inputBase}
                      />
                      {errors.houseNumber && (
                        <p className="mt-1.5 font-body text-xs text-amber-800">
                          {errors.houseNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="sell-street-city"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("streetCity")} *
                      </label>
                      {pdokStatus === "loading" && (
                        <span className="font-body text-[11px] text-teal">
                          {t("pdokChecking")}
                        </span>
                      )}
                      {pdokStatus === "found" && (
                        <span className="inline-flex items-center gap-1 font-body text-[11px] text-teal">
                          <Check className="h-3 w-3" />
                          {t("pdokAuto")}
                        </span>
                      )}
                    </div>
                    <input
                      id="sell-street-city"
                      type="text"
                      autoComplete="street-address"
                      value={streetCity}
                      onChange={(e) => {
                        setStreetTouched(true);
                        setStreetCity(e.target.value);
                        if (errors.streetCity) {
                          setErrors((p) => ({ ...p, streetCity: undefined }));
                        }
                      }}
                      placeholder={t("streetCityPlaceholder")}
                      className={inputBase}
                    />
                    {errors.streetCity && (
                      <p className="mt-1.5 font-body text-xs text-amber-800">
                        {errors.streetCity}
                      </p>
                    )}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <span className="block font-body text-xs font-medium text-twilight">
                      {t("propertyType")} *
                    </span>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {PROPERTY_CARDS.map(({ key, Icon }) => {
                        const active = propertyType === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setPropertyType(key);
                              setErrors({});
                            }}
                            className={cn(
                              "flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border p-4 text-center transition-all duration-200",
                              active
                                ? "border-twilight bg-twilight text-white"
                                : "border-twilight/15 bg-[#F9FCFE] text-twilight/80 hover:border-teal/50 hover:bg-white"
                            )}
                          >
                            <Icon
                              className={cn(
                                "h-5 w-5",
                                active ? "text-surf" : "text-teal"
                              )}
                              aria-hidden="true"
                            />
                            <span className="font-body text-xs font-medium leading-snug">
                              {t(`types.${key}`)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {propertyType === "building" && (
                    <div>
                      <label
                        htmlFor="sell-unit-count"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("unitCount")} *
                      </label>
                      <input
                        id="sell-unit-count"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={99}
                        value={unitCount}
                        onChange={(e) => {
                          setUnitCount(e.target.value);
                          if (errors.unitCount) {
                            setErrors((p) => ({ ...p, unitCount: undefined }));
                          }
                        }}
                        placeholder={t("unitCountPlaceholder")}
                        className={inputBase}
                      />
                      {errors.unitCount && (
                        <p className="mt-1.5 font-body text-xs text-amber-800">
                          {errors.unitCount}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}

              {step === 4 && (
                <>
                  <div>
                    <span className="block font-body text-xs font-medium text-twilight">
                      {t("rentedOut")} *
                    </span>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(["yes", "no"] as const).map((val) => {
                        const active = rentedOut === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => {
                              setRentedOut(val);
                              setErrors({});
                            }}
                            className={cn(
                              "flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left font-body text-sm transition-all",
                              active
                                ? "border-twilight bg-twilight text-white"
                                : "border-twilight/15 bg-[#F9FCFE] text-twilight/80 hover:border-teal/50"
                            )}
                          >
                            <span
                              className={cn(
                                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                                active
                                  ? "border-surf bg-surf"
                                  : "border-twilight/30"
                              )}
                            >
                              {active && (
                                <span className="h-1.5 w-1.5 rounded-full bg-twilight" />
                              )}
                            </span>
                            <span>
                              {val === "yes" ? t("rentedYes") : t("rentedNo")}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {rentedOut === "yes" && (
                    <>
                      <div>
                        <label
                          htmlFor="sell-monthly-rent"
                          className="block font-body text-xs font-medium text-twilight"
                        >
                          {t("monthlyRent")} *
                        </label>
                        <input
                          id="sell-monthly-rent"
                          type="number"
                          inputMode="decimal"
                          min={1}
                          max={50000}
                          value={monthlyRent}
                          onChange={(e) => {
                            setMonthlyRent(e.target.value);
                            if (errors.monthlyRent) {
                              setErrors((p) => ({ ...p, monthlyRent: undefined }));
                            }
                          }}
                          placeholder={t("monthlyRentPlaceholder")}
                          className={inputBase}
                        />
                        {errors.monthlyRent && (
                          <p className="mt-1.5 font-body text-xs text-amber-800">
                            {errors.monthlyRent}
                          </p>
                        )}
                      </div>

                      {estimateMin !== null && estimateMax !== null && (
                        <div className="rounded-xl border border-teal/20 bg-cyan-100/35 px-4 py-3.5">
                          <span className="block font-body text-[11px] font-medium uppercase tracking-[0.14em] text-teal">
                            {t("indicativeLabel")}
                          </span>
                          <p className="mt-1 font-heading text-2xl text-twilight tabular-nums">
                            € {estimateMin.toLocaleString("en-US")} – €{" "}
                            {estimateMax.toLocaleString("en-US")}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="sell-lease-type"
                      className="block font-body text-xs font-medium text-twilight"
                    >
                      {t("leaseType")}
                    </label>
                    <select
                      id="sell-lease-type"
                      value={leaseType}
                      onChange={(e) =>
                        setLeaseType(
                          e.target.value as "" | "indefinite" | "fixed" | "notSure"
                        )
                      }
                      className={inputBase}
                    >
                      <option value="">{t("leaseOptions.placeholder")}</option>
                      <option value="indefinite">{t("leaseOptions.indefinite")}</option>
                      <option value="fixed">{t("leaseOptions.fixed")}</option>
                      <option value="notSure">{t("leaseOptions.notSure")}</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="sell-message"
                        className="block font-body text-xs font-medium text-twilight"
                      >
                        {t("message")}
                      </label>
                      <span className="font-body text-[11px] text-twilight/45 tabular-nums">
                        {message.length}/500
                      </span>
                    </div>
                    <textarea
                      id="sell-message"
                      rows={3}
                      maxLength={500}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t("messagePlaceholder")}
                      className="mt-1.5 w-full resize-none rounded-xl border border-twilight/15 bg-[#F9FCFE] p-3.5 font-body text-[15px] text-twilight placeholder:text-twilight/35 transition-colors focus:border-teal focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-twilight/80">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setConsent(checked);
                          setConsentAt(checked ? new Date().toISOString() : null);
                          if (errors.consent) {
                            setErrors((p) => ({ ...p, consent: undefined }));
                          }
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-twilight/30 accent-twilight"
                      />
                      <span>
                        {t("consentPrefix")}{" "}
                        <Link
                          href="/privacy"
                          className="font-medium text-teal underline underline-offset-2 hover:text-twilight"
                        >
                          {t("privacyLink")}
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="mt-1.5 font-body text-xs text-amber-800">
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  {errors.submit && (
                    <p className="font-body text-xs text-amber-800">
                      {errors.submit}
                    </p>
                  )}
                </>
              )}
            </m.div>
          </AnimatePresence>
        </div>

        {/* Navigation Buttons (44px+ height) */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-twilight/10 pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-twilight/15 px-5 font-body text-sm font-medium text-twilight transition-colors hover:border-twilight/35"
            >
              {t("back")}
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-twilight px-7 font-body text-sm font-medium text-white transition-all hover:bg-twilight/90"
            >
              {t("next")}
            </button>
          ) : (
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-twilight px-7 font-body text-sm font-medium text-white transition-all hover:bg-twilight/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
              {status === "loading" ? t("submitting") : t("submit")}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

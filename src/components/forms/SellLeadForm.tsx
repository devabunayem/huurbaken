"use client";

import { useEffect, useState } from "react";
import { Building2, Check, Home, Landmark, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Skeleton } from "@/components/ui/Skeleton";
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

  // 01: Contact details
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"" | "owner" | "heir" | "other">("");
  const [bestTime, setBestTime] = useState<"" | "morning" | "afternoon" | "evening">("");

  // 02: Property location
  const [postcode, setPostcode] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [streetCity, setStreetCity] = useState("");
  const [pdokStatus, setPdokStatus] = useState<"idle" | "loading" | "found">("idle");
  const [streetTouched, setStreetTouched] = useState(false);

  // 03: Property type
  const [propertyType, setPropertyType] = useState<PropertyType>("house");
  const [unitCount, setUnitCount] = useState("");

  // 04: Tenant, rent, message & consent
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

  function validateAll(): boolean {
    const nextErrors: FieldErrors = {};

    if (!name.trim()) nextErrors.name = t("errors.name");
    if (!isValidPhone(phone)) nextErrors.phone = t("errors.phone");
    if (!EMAIL_REGEX.test(email.trim())) nextErrors.email = t("errors.email");

    if (!POSTCODE_REGEX.test(postcode.trim())) {
      nextErrors.postcode = t("errors.postcode");
    }
    if (!houseNumber.trim()) {
      nextErrors.houseNumber = t("errors.houseNumber");
    }
    if (streetCity.trim().length < 2) {
      nextErrors.streetCity = t("errors.streetCity");
    }

    if (propertyType === "building") {
      const units = Number(unitCount);
      if (!Number.isInteger(units) || units < 1 || units > 99) {
        nextErrors.unitCount = t("errors.unitCount");
      }
    }

    if (rentedOut === "yes") {
      if (!Number.isFinite(parsedRent) || parsedRent <= 0 || parsedRent > 50000) {
        nextErrors.monthlyRent = t("errors.monthlyRent");
      }
    }

    if (!consent) {
      nextErrors.consent = t("errors.consent");
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateAll()) return;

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

  const inputBase =
    "mt-1.5 h-11 w-full rounded-lg border border-twilight/15 bg-white px-3.5 font-body text-base text-twilight placeholder:text-twilight/40 transition-colors duration-150 focus:border-twilight focus:outline-none sm:text-sm";

  return (
    <div className="mt-8 rounded-2xl border border-twilight/10 bg-white p-6 shadow-sm sm:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-8">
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

        {/* 01: Contact details */}
        <fieldset className="space-y-4">
          <legend className="flex items-baseline gap-2.5 font-heading text-xl font-normal text-twilight">
            <span className="font-body text-xs font-medium tabular-nums text-twilight/45">
              01
            </span>
            <span>{t("step1Title")}</span>
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sell-name"
                className="block font-body text-xs font-medium text-twilight/85"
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
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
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
                className="block font-body text-xs font-medium text-twilight/85"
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
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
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
              className="block font-body text-xs font-medium text-twilight/85"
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
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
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
                className="block font-body text-xs font-medium text-twilight/85"
              >
                {t("role")}
              </label>
              <select
                id="sell-role"
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "" | "owner" | "heir" | "other")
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
                className="block font-body text-xs font-medium text-twilight/85"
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
                <option value="afternoon">{t("bestTimeOptions.afternoon")}</option>
                <option value="evening">{t("bestTimeOptions.evening")}</option>
              </select>
            </div>
          </div>
        </fieldset>

        {/* 02: Property location */}
        <fieldset className="space-y-4 border-t border-twilight/10 pt-8">
          <legend className="flex items-baseline gap-2.5 font-heading text-xl font-normal text-twilight">
            <span className="font-body text-xs font-medium tabular-nums text-twilight/45">
              02
            </span>
            <span>{t("step2Title")}</span>
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sell-postcode"
                className="block font-body text-xs font-medium text-twilight/85"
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
                className="block font-body text-xs font-medium text-twilight/85"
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
                className="block font-body text-xs font-medium text-twilight/85"
              >
                {t("streetCity")} *
              </label>
              {pdokStatus === "loading" && (
                <span className="font-body text-xs text-twilight/55">
                  {t("pdokChecking")}
                </span>
              )}
              {pdokStatus === "found" && (
                <span className="inline-flex items-center gap-1 font-body text-xs text-teal">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {t("pdokAuto")}
                </span>
              )}
            </div>
            <div className="relative">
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
                placeholder={pdokStatus === "loading" ? "" : t("streetCityPlaceholder")}
                className={inputBase}
              />
              {pdokStatus === "loading" && !streetCity && (
                <Skeleton className="pointer-events-none absolute bottom-2.5 left-3.5 right-3.5 h-5" />
              )}
            </div>
            {errors.streetCity && (
              <p className="mt-1.5 font-body text-xs text-amber-800">
                {errors.streetCity}
              </p>
            )}
          </div>
        </fieldset>

        {/* 03: Property type */}
        <fieldset className="space-y-4 border-t border-twilight/10 pt-8">
          <legend className="flex items-baseline gap-2.5 font-heading text-xl font-normal text-twilight">
            <span className="font-body text-xs font-medium tabular-nums text-twilight/45">
              03
            </span>
            <span>{t("step3Title")}</span>
          </legend>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PROPERTY_CARDS.map(({ key, Icon }) => {
              const active = propertyType === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setPropertyType(key);
                    setErrors((p) => ({ ...p, unitCount: undefined }));
                  }}
                  className={cn(
                    "flex h-20 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border px-3 text-center transition-colors duration-150",
                    active
                      ? "border-teal bg-teal/[0.06] text-twilight"
                      : "border-twilight/15 bg-white text-twilight/70 hover:border-twilight/30 hover:text-twilight"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-teal" : "text-twilight/55"
                    )}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="font-body text-xs font-medium leading-snug">
                    {t(`types.${key}`)}
                  </span>
                </button>
              );
            })}
          </div>

          {propertyType === "building" && (
            <div>
              <label
                htmlFor="sell-unit-count"
                className="block font-body text-xs font-medium text-twilight/85"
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
        </fieldset>

        {/* 04: Tenant, rent, message & consent */}
        <fieldset className="space-y-4 border-t border-twilight/10 pt-8">
          <legend className="flex items-baseline gap-2.5 font-heading text-xl font-normal text-twilight">
            <span className="font-body text-xs font-medium tabular-nums text-twilight/45">
              04
            </span>
            <span>{t("step4Title")}</span>
          </legend>

          <div>
            <span className="block font-body text-xs font-medium text-twilight/85">
              {t("rentedOut")} *
            </span>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["yes", "no"] as const).map((val) => {
                const active = rentedOut === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setRentedOut(val);
                      setErrors((p) => ({ ...p, monthlyRent: undefined }));
                    }}
                    className={cn(
                      "flex h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 text-left font-body text-sm transition-colors duration-150",
                      active
                        ? "border-teal bg-teal/[0.06] text-twilight"
                        : "border-twilight/15 bg-white text-twilight/70 hover:border-twilight/30 hover:text-twilight"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        active ? "border-teal" : "border-twilight/30"
                      )}
                    >
                      {active && (
                        <span className="h-2 w-2 rounded-full bg-teal" />
                      )}
                    </span>
                    <span>{val === "yes" ? t("rentedYes") : t("rentedNo")}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {rentedOut === "yes" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sell-monthly-rent"
                  className="block font-body text-xs font-medium text-twilight/85"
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

              <div>
                <label
                  htmlFor="sell-lease-type"
                  className="block font-body text-xs font-medium text-twilight/85"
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
            </div>
          )}

          {estimateMin !== null && estimateMax !== null && (
            <div className="rounded-lg border border-twilight/10 bg-[#F7FAFC] px-4 py-3.5">
              <span className="block font-body text-xs font-medium text-twilight/60">
                {t("indicativeLabel")}
              </span>
              <p className="mt-1 font-heading text-2xl font-normal text-twilight tabular-nums">
                € {estimateMin.toLocaleString("en-US")} – €{" "}
                {estimateMax.toLocaleString("en-US")}
              </p>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="sell-message"
                className="block font-body text-xs font-medium text-twilight/85"
              >
                {t("message")}
              </label>
              <span className="font-body text-xs tabular-nums text-twilight/45">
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
              className="mt-1.5 w-full resize-none rounded-lg border border-twilight/15 bg-white p-3.5 font-body text-base text-twilight placeholder:text-twilight/40 transition-colors duration-150 focus:border-twilight focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-twilight/75">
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
              </span>
            </label>
            {errors.consent && (
              <p className="mt-1.5 font-body text-xs text-amber-800">
                {errors.consent}
              </p>
            )}
          </div>

          {errors.submit && (
            <p className="font-body text-xs text-amber-800">{errors.submit}</p>
          )}
        </fieldset>

        {/* Submit Button (44px) */}
        <div className="border-t border-twilight/10 pt-6">
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-twilight px-6 font-body text-sm font-medium text-white transition-colors duration-150 hover:bg-twilight/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" && (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            )}
            {status === "loading" ? t("submitting") : t("submit")}
          </button>
        </div>
      </form>
    </div>
  );
}

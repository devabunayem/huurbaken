import { z } from "zod";

export const POSTCODE_REGEX = /^[1-9][0-9]{3}[A-Z]{2}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function stripControlChars(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

export function normalizePostcode(raw: string): string {
  return stripControlChars(raw).toUpperCase().replace(/\s+/g, "");
}

export function isValidNlPhone(raw: string): boolean {
  const cleaned = stripControlChars(raw);
  if (!/^[+\d\s()-]+$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 20;
}

export const leadSubmissionSchema = z
  .object({
    locale: z.enum(["nl", "en"]),
    postcode: z
      .string()
      .transform(normalizePostcode)
      .refine((v) => POSTCODE_REGEX.test(v), { message: "invalid_postcode" }),
    houseNumber: z
      .string()
      .transform(stripControlChars)
      .refine((v) => v.length >= 1 && v.length <= 20, { message: "required" }),
    street: z
      .string()
      .transform(stripControlChars)
      .refine((v) => v.length >= 2 && v.length <= 160, { message: "required" }),
    city: z
      .string()
      .transform(stripControlChars)
      .refine((v) => v.length >= 2 && v.length <= 100, { message: "required" }),
    propertyType: z.enum(["house", "apartment", "building"]),
    units: z.number().int().min(1).max(99).nullable().optional(),
    isRented: z.boolean(),
    monthlyRent: z
      .number()
      .min(0, { message: "rent_range" })
      .max(50000, { message: "rent_range" })
      .nullable()
      .optional(),
    leaseType: z.enum(["indefinite", "fixed", "unsure", ""]).optional(),
    name: z
      .string()
      .transform(stripControlChars)
      .refine((v) => v.length >= 1 && v.length <= 120, { message: "required" }),
    email: z
      .string()
      .transform(stripControlChars)
      .refine((v) => v.length <= 254 && EMAIL_REGEX.test(v), {
        message: "invalid_email",
      }),
    phone: z
      .string()
      .transform(stripControlChars)
      .refine((v) => isValidNlPhone(v), { message: "invalid_phone" }),
    role: z.enum(["owner", "heir", "other", ""]).optional(),
    bestTime: z.enum(["morning", "afternoon", "evening", ""]).optional(),
    message: z
      .string()
      .transform(stripControlChars)
      .refine((v) => v.length <= 500, { message: "max_length" })
      .optional(),
    consent: z
      .boolean()
      .refine((v) => v === true, { message: "consent_required" }),
    honeypot: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.propertyType === "building") {
      if (!data.units || !Number.isInteger(data.units) || data.units < 1 || data.units > 99) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["units"],
          message: "unit_range",
        });
      }
    }
    if (data.isRented) {
      if (
        data.monthlyRent === null ||
        data.monthlyRent === undefined ||
        !Number.isFinite(data.monthlyRent) ||
        data.monthlyRent <= 0 ||
        data.monthlyRent > 50000
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["monthlyRent"],
          message: "rent_range",
        });
      }
    }
  });

export type LeadSubmissionInput = z.infer<typeof leadSubmissionSchema>;

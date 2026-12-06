import { z } from "zod";

export const propertyTypes = ["house", "apartment", "building"] as const;
export const leadStatuses = ["new", "contacted", "closed"] as const;

export const leadSchema = z.object({
  locale: z.enum(["nl", "en"]),
  address: z.string().trim().min(1),
  postcode: z.string().trim().min(1),
  property_type: z.enum(propertyTypes),
  tenant_status: z.string().trim().min(1),
  monthly_rent: z.number().nonnegative().nullable().optional(),
  estimate_min: z.number().nonnegative().nullable().optional(),
  estimate_max: z.number().nonnegative().nullable().optional(),
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(1),
  consent: z.literal(true),
  status: z.enum(leadStatuses).default("new").optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

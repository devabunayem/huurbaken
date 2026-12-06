import { z } from "zod";

export const leadStatusSchema = z.enum(["new", "contacted", "closed"]);
export const propertyTypeSchema = z.enum(["house", "apartment", "building"]);

export const updateLeadSchema = z
  .object({
    status: leadStatusSchema.optional(),
    notes: z.string().max(2000).nullable().optional(),
  })
  .refine((data) => data.status !== undefined || data.notes !== undefined, {
    message: "Nothing to update",
  });

export const bulkUpdateLeadsSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(100),
  status: leadStatusSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

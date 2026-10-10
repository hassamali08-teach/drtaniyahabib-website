import { z } from "zod";

export const patientSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(100),
  age: z
    .union([z.number(), z.nan()])
    .optional()
    .transform((v) => (v === undefined || Number.isNaN(v) ? undefined : v))
    .refine((v) => v === undefined || (v > 0 && v < 130), {
      message: "Enter a valid age",
    }),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20)
    .regex(/^[0-9+()\s-]+$/, "Use numbers and + ( ) - only"),
  notes: z.string().trim().max(20000).optional(),
});
export type PatientInput = z.infer<typeof patientSchema>;

export const treatmentLogSchema = z.object({
  serviceId: z.string().min(1, "Select a service"),
  performedById: z.string().min(1, "Select who performed it"),
  performedAt: z.string().min(1, "Select a date"),
  notes: z.string().trim().max(2000).optional(),
});
export type TreatmentLogInput = z.infer<typeof treatmentLogSchema>;

export const followUpSchema = z.object({
  date: z.string().min(1, "Select a date"),
  treatmentId: z.string().optional(),
  notes: z.string().trim().max(2000).optional(),
});
export type FollowUpInput = z.infer<typeof followUpSchema>;

export const paymentSchema = z.object({
  /** The pre-tax amount. Tax is added on top per clinic settings. */
  amount: z
    .number({ error: "Enter an amount" })
    .positive("Amount must be greater than 0")
    .max(10_000_000, "That amount looks too large"),
  method: z.enum(["CASH", "CARD", "BANK_TRANSFER"], { error: "Select a payment method" }),
  date: z.string().min(1, "Select a date"),
  treatmentId: z.string().optional(),
  /**
   * Forces tax on or off for this one payment, overriding whether the
   * method normally attracts it. Left undefined, clinic settings decide.
   */
  applyTax: z.boolean().optional(),
});
export type PaymentInput = z.infer<typeof paymentSchema>;

export const leaveSchema = z
  .object({
    startDate: z.string().min(1, "Select a start date"),
    endDate: z.string().min(1, "Select an end date"),
    reason: z.string().trim().max(500).optional(),
  })
  .refine((v) => new Date(v.endDate) >= new Date(v.startDate), {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });
export type LeaveInput = z.infer<typeof leaveSchema>;

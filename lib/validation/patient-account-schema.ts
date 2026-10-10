import { z } from "zod";

/**
 * Validation shared by the patient-facing forms and the server actions
 * behind them. Kept out of the "use server" modules, which may only export
 * async functions.
 */

export const patientSignupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20)
    .regex(/^[0-9+()\s-]+$/, "Use numbers and + ( ) - only"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters").max(200),
});
export type PatientSignupInput = z.infer<typeof patientSignupSchema>;

export const patientBookingSchema = z.object({
  serviceId: z.string().min(1, "Choose a treatment"),
  date: z.string().min(1, "Choose a date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  intendedPaymentMethod: z.enum(["CASH", "CARD", "BANK_TRANSFER"], {
    error: "Choose how you'd like to pay",
  }),
  notes: z.string().trim().max(1000).optional(),
});
export type PatientBookingInput = z.infer<typeof patientBookingSchema>;

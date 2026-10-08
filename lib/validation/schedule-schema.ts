import { z } from "zod";

/** 15-minute steps keep the day grid tidy and match how the clinic books. */
export const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120, 180] as const;

export const appointmentSchema = z.object({
  contactName: z.string().trim().min(2, "Enter a name").max(100),
  contactPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20)
    .regex(/^[0-9+()\s-]+$/, "Use numbers and + ( ) - only"),
  patientId: z.string().optional(),
  serviceId: z.string().optional(),
  /** Local calendar date, yyyy-mm-dd. */
  date: z.string().min(1, "Select a date"),
  /** Local clock time, HH:mm. */
  time: z.string().regex(/^\d{2}:\d{2}$/, "Select a start time"),
  durationMins: z
    .number({ error: "Select a duration" })
    .int()
    .min(5, "Too short")
    .max(480, "Too long"),
  isFollowUp: z.boolean().optional(),
  assignedToId: z.string().optional(),
  notes: z.string().trim().max(2000).optional(),
});
export type AppointmentInput = z.infer<typeof appointmentSchema>;

export const appointmentStatusSchema = z.enum([
  "SCHEDULED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);
export type AppointmentStatusInput = z.infer<typeof appointmentStatusSchema>;

export const visitPaymentStatusSchema = z.enum(["UNPAID", "PARTIAL", "PAID"]);
export type VisitPaymentStatusInput = z.infer<typeof visitPaymentStatusSchema>;

export const addOnSchema = z.object({
  serviceId: z.string().optional(),
  label: z.string().trim().min(2, "Describe the add-on").max(120),
});
export type AddOnInput = z.infer<typeof addOnSchema>;

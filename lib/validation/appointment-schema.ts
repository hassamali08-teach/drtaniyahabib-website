import { z } from "zod";

/**
 * Validation for the appointment booking form — shared between the
 * client (react-hook-form) and the server (API route), so the rules
 * can never drift out of sync.
 */
export const appointmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20, "Phone number is too long")
    .regex(/^[0-9+()\s-]+$/, "Use numbers and + ( ) - only"),
  whatsapp: z
    .string()
    .trim()
    .min(7, "Enter a valid WhatsApp number")
    .max(20, "WhatsApp number is too long")
    .regex(/^[0-9+()\s-]+$/, "Use numbers and + ( ) - only"),
  serviceSlug: z.string().min(1, "Please select a service"),
  timeSlot: z.string().min(1, "Please select a preferred time"),
  message: z.string().trim().max(500, "Keep it under 500 characters").optional(),
  // Honeypot — a field real users never see or fill in (hidden via CSS,
  // excluded from tab order). Bots that fill every field trip this, and
  // the server silently rejects without revealing why. Not rendered as
  // a real field in FieldError/react-hook-form error UI.
  company: z.string().max(0, "Leave this field empty").optional(),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;

/** Server-side variant: also captures the client IP for rate limiting. */
export const appointmentServerSchema = appointmentSchema.extend({
  serviceName: z.string().min(1),
  categoryName: z.string().optional(),
});
export type AppointmentServerValues = z.infer<typeof appointmentServerSchema>;

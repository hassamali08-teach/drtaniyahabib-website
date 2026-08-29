import { z } from "zod";

/**
 * Client-side validation for the appointment booking form. Kept in its
 * own module so the same schema can be reused server-side once the
 * backend/CRM phase wires up real submission.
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
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;

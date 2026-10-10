"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { taxFromBase, DEFAULT_TAX } from "@/lib/tax";
import { settlesImmediately } from "@/lib/payment-methods";
import { requireStaff } from "@/lib/auth-helpers";
import {
  patientSchema,
  treatmentLogSchema,
  followUpSchema,
  paymentSchema,
  type PatientInput,
  type TreatmentLogInput,
  type FollowUpInput,
  type PaymentInput,
} from "@/lib/validation/patient-schema";

export async function createPatient(input: PatientInput) {
  await requireStaff();
  const parsed = patientSchema.parse(input);

  const patient = await prisma.patient.create({
    data: {
      name: parsed.name,
      age: parsed.age ?? null,
      phone: parsed.phone,
      notes: parsed.notes || null,
    },
  });

  revalidatePath("/dashboard/patients");
  return patient.id;
}

/**
 * Converts a Lead into a Patient once they physically visit, reusing the
 * lead's name/phone instead of re-entering it. A lead can only convert
 * once (Patient.leadId is unique).
 */
export async function convertLeadToPatient(leadId: string) {
  await requireStaff();

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { patient: true },
  });
  if (!lead) throw new Error("Lead not found.");
  if (lead.patient) throw new Error("This lead has already been converted.");

  const patient = await prisma.patient.create({
    data: {
      name: lead.name,
      phone: lead.phone,
      leadId: lead.id,
    },
  });

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/patients");
  // Return the id rather than calling redirect() here — this action is
  // invoked from a plain onClick handler, not a <form action>, and
  // redirect()'s special throw is only reliably caught by Next's router
  // in that context. The caller navigates client-side instead.
  return patient.id;
}

export async function updatePatientInfo(
  patientId: string,
  input: Pick<PatientInput, "name" | "age" | "phone">
) {
  await requireStaff();
  const parsed = patientSchema
    .pick({ name: true, age: true, phone: true })
    .parse(input);

  await prisma.patient.update({
    where: { id: patientId },
    data: { name: parsed.name, age: parsed.age ?? null, phone: parsed.phone },
  });
  revalidatePath(`/dashboard/patients/${patientId}`);
  revalidatePath("/dashboard/patients");
}

/** Dedicated action for the full-page notes editor. */
export async function updatePatientNotes(patientId: string, notes: string) {
  await requireStaff();
  if (notes.length > 20000) throw new Error("Notes are too long.");

  await prisma.patient.update({
    where: { id: patientId },
    data: { notes },
  });
  revalidatePath(`/dashboard/patients/${patientId}`);
  revalidatePath(`/dashboard/patients/${patientId}/notes`);
}

export async function logTreatment(patientId: string, input: TreatmentLogInput) {
  const user = await requireStaff();
  const parsed = treatmentLogSchema.parse(input);

  await prisma.patientTreatment.create({
    data: {
      patientId,
      serviceId: parsed.serviceId,
      performedById: parsed.performedById || user.id,
      performedAt: new Date(parsed.performedAt),
      notes: parsed.notes || null,
    },
  });
  revalidatePath(`/dashboard/patients/${patientId}`);
}

/**
 * Adds a follow-up with an automatically computed sequence number — "First
 * Follow-up", "Second Follow-up", etc. — never entered manually by staff.
 * Wrapped in a transaction to keep the count-then-create as tight as
 * practical for a small clinic's realistic concurrency.
 */
export async function addFollowUp(patientId: string, input: FollowUpInput) {
  await requireStaff();
  const parsed = followUpSchema.parse(input);

  await prisma.$transaction(async (tx) => {
    const existingCount = await tx.followUp.count({ where: { patientId } });
    await tx.followUp.create({
      data: {
        patientId,
        sequenceNumber: existingCount + 1,
        date: new Date(parsed.date),
        treatmentId: parsed.treatmentId || null,
        notes: parsed.notes || null,
      },
    });
  });

  revalidatePath(`/dashboard/patients/${patientId}`);
}

export async function recordPayment(patientId: string, input: PaymentInput) {
  await requireStaff();
  const parsed = paymentSchema.parse(input);

  const settings = await prisma.clinicSettings.findUnique({ where: { id: "default" } });
  const split = taxFromBase(
    Math.round(parsed.amount),
    parsed.method,
    {
      taxRateBps: settings?.taxRateBps ?? DEFAULT_TAX.taxRateBps,
      taxLabel: settings?.taxLabel ?? DEFAULT_TAX.taxLabel,
      taxMethods: settings?.taxMethods ?? DEFAULT_TAX.taxMethods,
    },
    parsed.applyTax
  );

  await prisma.payment.create({
    data: {
      patientId,
      treatmentId: parsed.treatmentId || null,
      // `amount` stays the figure revenue sums, so it is the full total paid.
      amount: split.total,
      baseAmount: split.base,
      taxAmount: split.tax,
      taxRateBps: split.rateBps,
      method: parsed.method,
      date: new Date(parsed.date),
      // A transfer is only money once the clinic sees it arrive.
      confirmedAt: settlesImmediately(parsed.method) ? new Date() : null,
    },
  });
  revalidatePath(`/dashboard/patients/${patientId}`);
  revalidatePath("/dashboard/revenue");
  revalidatePath("/dashboard");
}

/**
 * Marks a bank transfer as received. Until this runs the payment is on the
 * patient's record but excluded from revenue, so an unconfirmed transfer
 * can never inflate the day's takings.
 */
export async function confirmPayment(paymentId: string, patientId: string) {
  await requireStaff();
  await prisma.payment.update({
    where: { id: paymentId },
    data: { confirmedAt: new Date() },
  });
  revalidatePath(`/dashboard/patients/${patientId}`);
  revalidatePath(`/dashboard/receipts/${paymentId}`);
  revalidatePath("/dashboard/revenue");
  revalidatePath("/dashboard");
}

/** Undoes a confirmation, for when a transfer turns out not to have landed. */
export async function unconfirmPayment(paymentId: string, patientId: string) {
  await requireStaff();
  await prisma.payment.update({ where: { id: paymentId }, data: { confirmedAt: null } });
  revalidatePath(`/dashboard/patients/${patientId}`);
  revalidatePath(`/dashboard/receipts/${paymentId}`);
  revalidatePath("/dashboard/revenue");
  revalidatePath("/dashboard");
}

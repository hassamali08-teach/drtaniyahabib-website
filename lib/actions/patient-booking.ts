"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { requirePatient } from "@/lib/auth-helpers";
import { combineDateTime, isNonWorkingDay } from "@/lib/dashboard-utils";
import {
  patientBookingSchema,
  type PatientBookingInput,
} from "@/lib/validation/patient-account-schema";

function revalidateBooking(id?: string) {
  revalidatePath("/account");
  if (id) revalidatePath(`/account/bookings/${id}`);
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
}

/**
 * A booking made by a signed-in patient. It goes straight onto the schedule
 * as SCHEDULED — the clinic confirms it — and is tied to the patient's own
 * record, so there is no lead-to-patient step for staff to do afterwards.
 */
export async function bookAsPatient(input: PatientBookingInput) {
  const patient = await requirePatient();
  const data = patientBookingSchema.parse(input);

  const startAt = combineDateTime(data.date, data.time);
  if (Number.isNaN(startAt.getTime())) throw new Error("That date and time aren't valid.");
  if (startAt.getTime() < Date.now() + 60 * 60 * 1000) {
    throw new Error("Please choose a time at least an hour from now.");
  }

  const [record, service, settings] = await Promise.all([
    prisma.patient.findUnique({ where: { id: patient.id } }),
    prisma.service.findUnique({ where: { id: data.serviceId, active: true } }),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
  ]);
  if (!record) throw new Error("We couldn't find your account.");
  if (!service) throw new Error("That treatment isn't available to book.");

  if (settings && isNonWorkingDay(startAt, settings.workingDays)) {
    throw new Error("The clinic is closed on that day. Please pick another date.");
  }

  const appointment = await prisma.appointment.create({
    data: {
      patientId: record.id,
      contactName: record.name,
      contactPhone: record.phone,
      serviceId: service.id,
      startAt,
      durationMins: 30,
      intendedPaymentMethod: data.intendedPaymentMethod,
      notes: data.notes || null,
    },
  });

  revalidateBooking(appointment.id);
  return { id: appointment.id };
}

/**
 * Flags a booking for cancellation. The booking itself is left untouched —
 * staff decide whether to cancel it, since a last-minute request may need a
 * conversation first.
 */
export async function requestCancellation(appointmentId: string) {
  const patient = await requirePatient();

  const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appointment || appointment.patientId !== patient.id) {
    throw new Error("We couldn't find that booking.");
  }
  if (appointment.status === "CANCELLED" || appointment.status === "COMPLETED") {
    throw new Error("That booking can no longer be cancelled.");
  }

  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { cancelRequested: true },
  });
  revalidateBooking(appointmentId);
  revalidatePath(`/dashboard/appointments/${appointmentId}`);
}

export async function withdrawCancellation(appointmentId: string) {
  const patient = await requirePatient();
  const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appointment || appointment.patientId !== patient.id) {
    throw new Error("We couldn't find that booking.");
  }
  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { cancelRequested: false },
  });
  revalidateBooking(appointmentId);
  revalidatePath(`/dashboard/appointments/${appointmentId}`);
}

"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { requireStaff } from "@/lib/auth-helpers";
import { combineDateTime, endOfAppointment, startOfDay, endOfDay } from "@/lib/dashboard-utils";
import {
  addOnSchema,
  appointmentSchema,
  appointmentStatusSchema,
  visitPaymentStatusSchema,
  type AddOnInput,
  type AppointmentInput,
  type AppointmentStatusInput,
  type VisitPaymentStatusInput,
} from "@/lib/validation/schedule-schema";

function revalidateSchedule(appointmentId?: string) {
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  if (appointmentId) revalidatePath(`/dashboard/appointments/${appointmentId}`);
}

/**
 * Bookings that clash with the requested window, so the front desk is warned
 * before double-booking. Cancelled visits don't block the slot.
 */
async function findClashes(startAt: Date, durationMins: number, excludeId?: string) {
  const dayStart = startOfDay(startAt);
  const dayEnd = endOfDay(startAt);
  const sameDay = await prisma.appointment.findMany({
    where: {
      startAt: { gte: dayStart, lte: dayEnd },
      status: { not: "CANCELLED" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true, startAt: true, durationMins: true, contactName: true },
  });

  const end = endOfAppointment(startAt, durationMins);
  return sameDay.filter(
    (a) => a.startAt < end && startAt < endOfAppointment(a.startAt, a.durationMins)
  );
}

export async function createAppointment(input: AppointmentInput) {
  await requireStaff();
  const data = appointmentSchema.parse(input);

  const startAt = combineDateTime(data.date, data.time);
  if (Number.isNaN(startAt.getTime())) throw new Error("That date and time aren't valid.");

  const appointment = await prisma.appointment.create({
    data: {
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      patientId: data.patientId || null,
      serviceId: data.serviceId || null,
      assignedToId: data.assignedToId || null,
      startAt,
      durationMins: data.durationMins,
      isFollowUp: data.isFollowUp ?? false,
      notes: data.notes || null,
    },
  });

  revalidateSchedule(appointment.id);
  return { id: appointment.id };
}

export async function updateAppointment(id: string, input: AppointmentInput) {
  await requireStaff();
  const data = appointmentSchema.parse(input);

  const startAt = combineDateTime(data.date, data.time);
  if (Number.isNaN(startAt.getTime())) throw new Error("That date and time aren't valid.");

  await prisma.appointment.update({
    where: { id },
    data: {
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      patientId: data.patientId || null,
      serviceId: data.serviceId || null,
      assignedToId: data.assignedToId || null,
      startAt,
      durationMins: data.durationMins,
      isFollowUp: data.isFollowUp ?? false,
      notes: data.notes || null,
    },
  });

  revalidateSchedule(id);
}

/** Checked from the booking form before saving, so the warning is advisory. */
export async function checkClashes(
  date: string,
  time: string,
  durationMins: number,
  excludeId?: string
) {
  await requireStaff();
  const startAt = combineDateTime(date, time);
  if (Number.isNaN(startAt.getTime())) return [];
  const clashes = await findClashes(startAt, durationMins, excludeId);
  return clashes.map((c) => ({
    id: c.id,
    contactName: c.contactName,
    startAt: c.startAt.toISOString(),
    durationMins: c.durationMins,
  }));
}

export async function setAppointmentStatus(id: string, status: AppointmentStatusInput) {
  await requireStaff();
  const parsed = appointmentStatusSchema.parse(status);
  await prisma.appointment.update({ where: { id }, data: { status: parsed } });
  revalidateSchedule(id);
}

export async function setVisitPaymentStatus(id: string, status: VisitPaymentStatusInput) {
  await requireStaff();
  const parsed = visitPaymentStatusSchema.parse(status);
  await prisma.appointment.update({ where: { id }, data: { paymentStatus: parsed } });
  revalidateSchedule(id);
}

export async function addAppointmentAddOn(appointmentId: string, input: AddOnInput) {
  await requireStaff();
  const data = addOnSchema.parse(input);
  await prisma.appointmentAddOn.create({
    data: {
      appointmentId,
      serviceId: data.serviceId || null,
      label: data.label,
    },
  });
  revalidateSchedule(appointmentId);
}

export async function removeAppointmentAddOn(addOnId: string, appointmentId: string) {
  await requireStaff();
  await prisma.appointmentAddOn.delete({ where: { id: addOnId } });
  revalidateSchedule(appointmentId);
}

export async function deleteAppointment(id: string) {
  await requireStaff();
  await prisma.appointment.delete({ where: { id } });
  revalidateSchedule();
}

/**
 * Turn a website enquiry into a real booking. The lead keeps its own record;
 * the appointment carries the clock time the enquiry never had.
 */
export async function scheduleFromLead(
  leadId: string,
  input: Pick<AppointmentInput, "date" | "time" | "durationMins">
) {
  await requireStaff();

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { patient: { select: { id: true } }, appointment: { select: { id: true } } },
  });
  if (!lead) throw new Error("That lead no longer exists.");
  if (lead.appointment) return { id: lead.appointment.id };

  const startAt = combineDateTime(input.date, input.time);
  if (Number.isNaN(startAt.getTime())) throw new Error("That date and time aren't valid.");

  const service = await prisma.service.findUnique({
    where: { slug: lead.serviceSlug },
    select: { id: true },
  });

  const appointment = await prisma.appointment.create({
    data: {
      leadId: lead.id,
      patientId: lead.patient?.id ?? null,
      contactName: lead.name,
      contactPhone: lead.phone,
      serviceId: service?.id ?? null,
      startAt,
      durationMins: input.durationMins,
    },
  });

  // A booked visit is a confirmed enquiry.
  if (lead.status === "NEW" || lead.status === "CONTACTED") {
    await prisma.lead.update({ where: { id: lead.id }, data: { status: "CONFIRMED" } });
  }

  revalidateSchedule(appointment.id);
  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
  return { id: appointment.id };
}

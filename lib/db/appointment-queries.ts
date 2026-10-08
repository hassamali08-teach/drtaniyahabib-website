import { prisma } from "@/lib/db/prisma";
import { startOfDay, endOfDay } from "@/lib/dashboard-utils";

/** Everything the day view and the overview row need, in one shape. */
const appointmentInclude = {
  patient: { select: { id: true, name: true } },
  lead: { select: { id: true } },
  service: { select: { id: true, name: true } },
  assignedTo: { select: { id: true, name: true } },
  addOns: {
    orderBy: { createdAt: "asc" },
    include: { service: { select: { name: true } } },
  },
} as const;

export type AppointmentRow = Awaited<ReturnType<typeof getAppointmentsForDay>>[number];

export async function getAppointmentsForDay(date: Date) {
  return prisma.appointment.findMany({
    where: { startAt: { gte: startOfDay(date), lte: endOfDay(date) } },
    orderBy: { startAt: "asc" },
    include: appointmentInclude,
  });
}

export async function getAppointmentById(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: appointmentInclude,
  });
}

export async function getAppointmentsForPatient(patientId: string) {
  return prisma.appointment.findMany({
    where: { patientId },
    orderBy: { startAt: "desc" },
    include: appointmentInclude,
  });
}

/** Counts for the dashboard overview — today only. */
export async function getTodaySchedule() {
  const now = new Date();
  const [appointments, settings] = await Promise.all([
    getAppointmentsForDay(now),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
  ]);

  const active = appointments.filter((a) => a.status !== "CANCELLED");
  const next = active.find((a) => a.startAt >= now && a.status !== "COMPLETED");

  return {
    appointments,
    settings,
    total: active.length,
    completed: active.filter((a) => a.status === "COMPLETED").length,
    unpaid: active.filter((a) => a.paymentStatus !== "PAID").length,
    next: next ?? null,
  };
}

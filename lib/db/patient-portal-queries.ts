import { prisma } from "@/lib/db/prisma";
import { DEFAULT_TAX, type TaxSettings } from "@/lib/tax";
import type { BankDetails } from "@/components/account/bank-details";

/** What a booking page needs about the booking itself. */
const bookingInclude = {
  service: { select: { id: true, name: true, price: true, priceNote: true } },
  addOns: {
    orderBy: { createdAt: "asc" as const },
    include: { service: { select: { name: true, price: true } } },
  },
} as const;

export type PatientBooking = Awaited<ReturnType<typeof getPatientBookings>>[number];

export async function getPatientBookings(patientId: string) {
  return prisma.appointment.findMany({
    where: { patientId },
    orderBy: { startAt: "asc" },
    include: bookingInclude,
  });
}

/** Upcoming (still live, in the future) first, then everything else newest first. */
export function splitBookings(bookings: PatientBooking[]) {
  const now = Date.now();
  const upcoming = bookings.filter(
    (b) => b.startAt.getTime() >= now && b.status !== "CANCELLED" && b.status !== "COMPLETED"
  );
  const past = bookings
    .filter((b) => !upcoming.includes(b))
    .sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
  return { upcoming, past };
}

export async function getPatientBooking(patientId: string, id: string) {
  const booking = await prisma.appointment.findUnique({ where: { id }, include: bookingInclude });
  if (!booking || booking.patientId !== patientId) return null;
  return booking;
}

/** Payments the clinic has recorded against the patient, newest first. */
export async function getPatientPayments(patientId: string) {
  return prisma.payment.findMany({
    where: { patientId },
    orderBy: { date: "desc" },
    take: 50,
  });
}

/**
 * Tax and bank settings in the shapes the account pages use. Falls back to
 * the defaults so a fresh database still renders.
 */
export async function getBillingSettings(): Promise<{ tax: TaxSettings; bank: BankDetails }> {
  const s = await prisma.clinicSettings.findUnique({ where: { id: "default" } });
  return {
    tax: s
      ? { taxRateBps: s.taxRateBps, taxLabel: s.taxLabel, taxMethods: s.taxMethods }
      : DEFAULT_TAX,
    bank: {
      bankName: s?.bankName ?? null,
      bankAccountName: s?.bankAccountName ?? null,
      bankAccountNumber: s?.bankAccountNumber ?? null,
      bankIban: s?.bankIban ?? null,
      bankInstructions: s?.bankInstructions ?? null,
    },
  };
}

/** Short reference the patient writes on a transfer: last 6 of the booking id. */
export function bookingReference(id: string) {
  return `DTH-${id.slice(-6).toUpperCase()}`;
}

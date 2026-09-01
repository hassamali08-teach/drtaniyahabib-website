"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { requireStaff } from "@/lib/auth-helpers";

/** Midnight of the given date, for the one-row-per-staff-per-day model. */
function startOfDay(date: Date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function clockIn() {
  const user = await requireStaff();
  const today = startOfDay();

  const existing = await prisma.staffAttendance.findUnique({
    where: { staffId_date: { staffId: user.id, date: today } },
  });

  if (existing?.checkIn) {
    throw new Error("You've already checked in today.");
  }

  if (existing) {
    await prisma.staffAttendance.update({
      where: { id: existing.id },
      data: { checkIn: new Date() },
    });
  } else {
    await prisma.staffAttendance.create({
      data: { staffId: user.id, date: today, checkIn: new Date() },
    });
  }

  revalidatePath("/dashboard/attendance");
}

export async function clockOut() {
  const user = await requireStaff();
  const today = startOfDay();

  const existing = await prisma.staffAttendance.findUnique({
    where: { staffId_date: { staffId: user.id, date: today } },
  });

  if (!existing?.checkIn) {
    throw new Error("You need to check in before checking out.");
  }
  if (existing.checkOut) {
    throw new Error("You've already checked out today.");
  }

  await prisma.staffAttendance.update({
    where: { id: existing.id },
    data: { checkOut: new Date() },
  });

  revalidatePath("/dashboard/attendance");
}

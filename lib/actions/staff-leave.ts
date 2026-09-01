"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { leaveSchema, type LeaveInput } from "@/lib/validation/patient-schema";

export async function createStaffLeave(staffId: string, input: LeaveInput) {
  await requireAdmin();
  const parsed = leaveSchema.parse(input);

  await prisma.staffLeave.create({
    data: {
      staffId,
      startDate: new Date(parsed.startDate),
      endDate: new Date(parsed.endDate),
      reason: parsed.reason || null,
    },
  });
  revalidatePath(`/dashboard/staff/${staffId}`);
}

export async function deleteStaffLeave(leaveId: string, staffId: string) {
  await requireAdmin();
  await prisma.staffLeave.delete({ where: { id: leaveId } });
  revalidatePath(`/dashboard/staff/${staffId}`);
}

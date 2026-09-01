"use server";

import { revalidatePath } from "next/cache";
import { LeadStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { requireStaff } from "@/lib/auth-helpers";

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  await requireStaff();
  await prisma.lead.update({ where: { id: leadId }, data: { status } });
  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
}

export async function assignLead(leadId: string, userId: string | null) {
  await requireStaff();
  await prisma.lead.update({
    where: { id: leadId },
    data: { assignedToId: userId },
  });
  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
}

export async function addLeadNote(leadId: string, body: string) {
  const user = await requireStaff();
  const trimmed = body.trim();
  if (!trimmed) throw new Error("Note can't be empty.");
  if (trimmed.length > 2000) throw new Error("Note is too long.");

  await prisma.leadNote.create({
    data: { leadId, authorId: user.id, body: trimmed },
  });
  revalidatePath(`/dashboard/leads/${leadId}`);
}

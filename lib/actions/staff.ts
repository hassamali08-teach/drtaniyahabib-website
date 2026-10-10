"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { isElevated } from "@/lib/roles";

export async function createStaffAccount(input: {
  name: string;
  email: string;
  password: string;
  role: Role;
}) {
  await requireAdmin();

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2) throw new Error("Enter a valid name.");
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Enter a valid email address.");
  if (input.password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("An account with that email already exists.");

  const passwordHash = await bcrypt.hash(input.password, 12);

  await prisma.user.create({
    data: { name, email, passwordHash, role: input.role },
  });

  revalidatePath("/dashboard/staff");
}

export async function deactivateStaffAccount(userId: string) {
  const admin = await requireAdmin();
  if (admin.id === userId) {
    throw new Error("You can't deactivate your own account.");
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) throw new Error("Account not found.");

  if (isElevated(target.role)) {
    const activeOwners = await prisma.user.count({
      where: { role: { in: [Role.OWNER, Role.DEV] }, active: true },
    });
    if (activeOwners <= 1) {
      throw new Error("Can't deactivate the last owner or developer account.");
    }
  }

  await prisma.user.update({ where: { id: userId }, data: { active: false } });
  revalidatePath("/dashboard/staff");
}

export async function reactivateStaffAccount(userId: string) {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { active: true } });
  revalidatePath("/dashboard/staff");
}

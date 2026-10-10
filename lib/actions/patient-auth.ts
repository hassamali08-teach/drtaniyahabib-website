"use server";

import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db/prisma";
import {
  patientSignupSchema,
  type PatientSignupInput,
} from "@/lib/validation/patient-account-schema";

/** Digits only, so "+92 300 1234567" and "03001234567" compare as the same. */
function normalisePhone(phone: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  // Pakistani numbers: treat a leading 0 and a leading 92 as the same line.
  return digits.replace(/^0/, "92").replace(/^92/, "");
}

/**
 * Creates a patient account. A record the clinic already holds for the same
 * phone number — created at the desk, with no password — is claimed rather
 * than duplicated, so the patient sees the history staff have entered and
 * staff keep working with one record.
 */
export async function registerPatient(input: PatientSignupInput) {
  const data = patientSignupSchema.parse(input);

  const existingByEmail = await prisma.patient.findUnique({ where: { email: data.email } });
  if (existingByEmail?.passwordHash) {
    throw new Error("There's already an account with that email. Try signing in.");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  // Look for a desk-created record with the same number and no account.
  const tail = normalisePhone(data.phone);
  const candidates = tail.length >= 7
    ? await prisma.patient.findMany({
        where: { passwordHash: null, phone: { contains: tail.slice(-9) } },
        take: 5,
      })
    : [];
  const match = candidates.find((c) => normalisePhone(c.phone) === tail);

  if (match) {
    await prisma.patient.update({
      where: { id: match.id },
      data: {
        email: data.email,
        passwordHash,
        // Keep the name staff recorded unless it was a placeholder.
        name: match.name.trim().length > 1 ? match.name : data.name,
      },
    });
    return { ok: true as const, claimed: true };
  }

  if (existingByEmail) {
    // Email exists on a desk record without a password: attach to it.
    await prisma.patient.update({
      where: { id: existingByEmail.id },
      data: { passwordHash, phone: existingByEmail.phone || data.phone },
    });
    return { ok: true as const, claimed: true };
  }

  await prisma.patient.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
      passwordHash,
    },
  });
  return { ok: true as const, claimed: false };
}

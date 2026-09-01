import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { appointmentSchema } from "@/lib/validation/appointment-schema";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form and try again.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { company, ...values } = parsed.data;

  // Honeypot tripped — silently pretend success so bots don't learn to
  // avoid this field; nothing is stored.
  if (company && company.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(request.headers);
  if (await isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const service = await prisma.service.findUnique({
    where: { slug: values.serviceSlug },
    include: { category: true },
  });
  if (!service || !service.active) {
    return NextResponse.json(
      { error: "That service isn't available. Please choose another." },
      { status: 400 }
    );
  }

  const timeSlotOption = await prisma.timeSlotOption.findUnique({
    where: { value: values.timeSlot },
  });
  if (!timeSlotOption || !timeSlotOption.active) {
    return NextResponse.json(
      { error: "That time slot isn't available. Please choose another." },
      { status: 400 }
    );
  }

  const lead = await prisma.lead.create({
    data: {
      name: values.name,
      email: values.email,
      phone: values.phone,
      whatsapp: values.whatsapp,
      serviceSlug: service.slug,
      serviceName: service.name,
      categoryName: service.category.name,
      timeSlot: values.timeSlot,
      message: values.message || null,
      ipAddress: ip,
    },
  });

  return NextResponse.json({ ok: true, id: lead.id });
}

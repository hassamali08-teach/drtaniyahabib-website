"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { parseWidgetEmbed } from "@/lib/review-widget";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function revalidatePublicPages() {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/services/[category]", "page");
  revalidatePath("/appointment");
}

// ---------------------------------------------------------------------------
// Clinic settings (general/contact/social)
// ---------------------------------------------------------------------------

export async function updateClinicSettings(data: {
  phone: string;
  whatsappPhone: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  openTime: string;
  closeTime: string;
  workingDays: string[];
  showPublicPrices?: boolean;
  offerActive?: boolean;
  offerHeadline?: string;
  offerBody?: string;
  taxRateBps?: number;
  taxLabel?: string;
  taxMethods?: string[];
  taxNumber?: string;
  receiptName?: string;
  googlePlaceId?: string;
  googleReviewUrl?: string;
  instagramHandle?: string;
  snapchatHandle?: string;
  reviewsSectionActive?: boolean;
  reviewWidgetEmbed?: string;
  reviewWidgetActive?: boolean;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankIban?: string;
  bankInstructions?: string;
}) {
  await requireAdmin();

  // Reject an embed we can't safely render before it is stored, so the
  // dashboard reports the problem instead of the public page failing.
  if (data.reviewWidgetEmbed?.trim()) {
    const parsed = parseWidgetEmbed(data.reviewWidgetEmbed);
    if (!parsed.ok) throw new Error(parsed.error);
  }

  await prisma.clinicSettings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/settings/reviews");
  revalidatePublicPages();
}

// ---------------------------------------------------------------------------
// Service categories
// ---------------------------------------------------------------------------

export async function createCategory(input: {
  name: string;
  tagline: string;
  description: string;
}) {
  await requireAdmin();
  const name = input.name.trim();
  if (name.length < 2) throw new Error("Enter a category name.");
  const slug = slugify(name);

  const existing = await prisma.serviceCategory.findUnique({ where: { slug } });
  if (existing) throw new Error("A category with that name already exists.");

  const maxSort = await prisma.serviceCategory.aggregate({ _max: { sortOrder: true } });

  await prisma.serviceCategory.create({
    data: {
      name,
      slug,
      tagline: input.tagline.trim() || null,
      description: input.description.trim() || null,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

export async function updateCategory(
  id: string,
  input: { name: string; tagline: string; description: string }
) {
  await requireAdmin();
  await prisma.serviceCategory.update({
    where: { id },
    data: {
      name: input.name.trim(),
      tagline: input.tagline.trim() || null,
      description: input.description.trim() || null,
    },
  });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

export async function toggleCategoryActive(id: string, active: boolean) {
  await requireAdmin();
  await prisma.serviceCategory.update({ where: { id }, data: { active } });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  const serviceCount = await prisma.service.count({ where: { categoryId: id } });
  if (serviceCount > 0) {
    throw new Error(
      "Remove or move this category's services first, then delete it."
    );
  }
  await prisma.serviceCategory.delete({ where: { id } });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

export async function createService(input: {
  categoryId: string;
  name: string;
  description: string;
  price?: number | null;
  priceNote?: string;
  group?: string;
}) {
  await requireAdmin();
  const name = input.name.trim();
  if (name.length < 2) throw new Error("Enter a service name.");
  if (!input.description.trim()) throw new Error("Enter a description.");
  const slug = slugify(name);

  const existing = await prisma.service.findUnique({ where: { slug } });
  if (existing) throw new Error("A service with that name already exists.");

  const maxSort = await prisma.service.aggregate({
    where: { categoryId: input.categoryId },
    _max: { sortOrder: true },
  });

  await prisma.service.create({
    data: {
      name,
      slug,
      description: input.description.trim(),
      categoryId: input.categoryId,
      price: input.price ?? null,
      priceNote: input.priceNote?.trim() || null,
      group: input.group?.trim() || null,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

export async function updateService(
  id: string,
  input: {
    name: string;
    description: string;
    categoryId: string;
    price?: number | null;
    priceNote?: string;
    group?: string;
  }
) {
  await requireAdmin();
  await prisma.service.update({
    where: { id },
    data: {
      name: input.name.trim(),
      description: input.description.trim(),
      categoryId: input.categoryId,
      price: input.price ?? null,
      priceNote: input.priceNote?.trim() || null,
      group: input.group?.trim() || null,
    },
  });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

export async function toggleServiceActive(id: string, active: boolean) {
  await requireAdmin();
  await prisma.service.update({ where: { id }, data: { active } });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

export async function deleteService(id: string) {
  await requireAdmin();

  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) throw new Error("Service not found.");

  const leadCount = await prisma.lead.count({
    where: { serviceSlug: service.slug },
  });
  if (leadCount > 0) {
    throw new Error(
      "This service has existing leads attached — deactivate it instead of deleting."
    );
  }
  await prisma.service.delete({ where: { id } });
  revalidatePath("/dashboard/settings/services");
  revalidatePublicPages();
}

// ---------------------------------------------------------------------------
// Time slots
// ---------------------------------------------------------------------------

export async function createTimeSlot(input: {
  label: string;
  timeRange: string;
}) {
  await requireAdmin();
  const label = input.label.trim();
  if (label.length < 2) throw new Error("Enter a label.");
  const value = slugify(label);

  const existing = await prisma.timeSlotOption.findUnique({ where: { value } });
  if (existing) throw new Error("A time slot with that label already exists.");

  const maxSort = await prisma.timeSlotOption.aggregate({ _max: { sortOrder: true } });

  await prisma.timeSlotOption.create({
    data: {
      value,
      label,
      timeRange: input.timeRange.trim(),
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });
  revalidatePath("/dashboard/settings/time-slots");
  revalidatePublicPages();
}

export async function updateTimeSlot(
  id: string,
  input: { label: string; timeRange: string }
) {
  await requireAdmin();
  await prisma.timeSlotOption.update({
    where: { id },
    data: { label: input.label.trim(), timeRange: input.timeRange.trim() },
  });
  revalidatePath("/dashboard/settings/time-slots");
  revalidatePublicPages();
}

export async function toggleTimeSlotActive(id: string, active: boolean) {
  await requireAdmin();
  await prisma.timeSlotOption.update({ where: { id }, data: { active } });
  revalidatePath("/dashboard/settings/time-slots");
  revalidatePublicPages();
}

export async function deleteTimeSlot(id: string) {
  await requireAdmin();
  await prisma.timeSlotOption.delete({ where: { id } });
  revalidatePath("/dashboard/settings/time-slots");
  revalidatePublicPages();
}

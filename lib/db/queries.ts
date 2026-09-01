import { prisma } from "@/lib/db/prisma";

/**
 * Read-side data access for the public site. Replaces the old hardcoded
 * lib/data/services.ts / time-slots.ts as the source of truth — content
 * is now editable from the dashboard. Shapes returned here intentionally
 * match the old static types so existing components need minimal changes.
 */

export type PublicService = {
  name: string;
  slug: string;
  description: string;
};

export type PublicServiceCategory = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  services: PublicService[];
};

export async function getServiceCategories(): Promise<PublicServiceCategory[]> {
  const categories = await prisma.serviceCategory.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: {
      services: {
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return categories.map((c) => ({
    name: c.name,
    slug: c.slug,
    tagline: c.tagline ?? "",
    description: c.description ?? "",
    services: c.services.map((s) => ({
      name: s.name,
      slug: s.slug,
      description: s.description,
    })),
  }));
}

export async function getServiceCategory(slug: string) {
  const categories = await getServiceCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getAllServices() {
  const categories = await getServiceCategories();
  return categories.flatMap((category) =>
    category.services.map((service) => ({
      ...service,
      category: category.name,
      categorySlug: category.slug,
    }))
  );
}

export type PublicTimeSlot = {
  value: string;
  label: string;
  range: string;
};

export async function getTimeSlots(): Promise<PublicTimeSlot[]> {
  const slots = await prisma.timeSlotOption.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
  return slots.map((s) => ({ value: s.value, label: s.label, range: s.timeRange }));
}

export async function getClinicSettings() {
  return prisma.clinicSettings.findUnique({ where: { id: "default" } });
}

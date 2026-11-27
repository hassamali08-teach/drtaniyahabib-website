import { prisma } from "@/lib/db/prisma";
import { MAX_FEATURED_REVIEWS } from "@/lib/reviews-config";
import { parseWidgetEmbed, type ParsedWidget } from "@/lib/review-widget";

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
  /** Subsection within the category, e.g. "Botox & Tox" inside Face. */
  group?: string | null;
  /** Whole-PKR price; null when quoted on request. Shown only if public prices are on. */
  price?: number | null;
  priceNote?: string | null;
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
      group: s.group,
      price: s.price,
      priceNote: s.priceNote,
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

/** Signature bundles and laser sets, for the public packages section. */
export async function getPackages() {
  return prisma.package.findMany({
    where: { active: true },
    orderBy: [{ kind: "asc" }, { sortOrder: "asc" }],
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
}

/** The introductory offer, or null when the practice has it switched off. */
export async function getActiveOffer() {
  const settings = await prisma.clinicSettings.findUnique({
    where: { id: "default" },
    select: { offerActive: true, offerHeadline: true, offerBody: true },
  });
  if (!settings?.offerActive || !settings.offerHeadline) return null;
  return { headline: settings.offerHeadline, body: settings.offerBody ?? "" };
}

/** Whether the public site is allowed to show prices. Off until confirmed. */
export async function getShowPublicPrices() {
  const settings = await prisma.clinicSettings.findUnique({
    where: { id: "default" },
    select: { showPublicPrices: true },
  });
  return settings?.showPublicPrices ?? false;
}

/** Published reviews for the public section, newest first. */
export async function getPublishedReviews() {
  const settings = await prisma.clinicSettings.findUnique({
    where: { id: "default" },
    select: {
      reviewsSectionActive: true,
      googleReviewUrl: true,
      googleRating: true,
      googleReviewCount: true,
      reviewWidgetEmbed: true,
      reviewWidgetActive: true,
    },
  });
  if (!settings?.reviewsSectionActive)
    return { reviews: [], seeAllUrl: null, rating: null, reviewCount: null, widget: null };

  // A connected third-party widget replaces the hand-picked cards: the
  // service keeps itself current, so showing both would duplicate reviews.
  if (settings.reviewWidgetActive && settings.reviewWidgetEmbed) {
    const parsed = parseWidgetEmbed(settings.reviewWidgetEmbed);
    if (parsed.ok) {
      return {
        reviews: [],
        seeAllUrl: settings.googleReviewUrl,
        rating: settings.googleRating,
        reviewCount: settings.googleReviewCount,
        widget: parsed.widget,
      };
    }
  }

  const reviews = await prisma.review.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { reviewedAt: "desc" }],
    take: MAX_FEATURED_REVIEWS,
  });
  return {
    reviews,
    seeAllUrl: settings.googleReviewUrl,
    rating: settings.googleRating,
    reviewCount: settings.googleReviewCount,
    widget: null,
  };
}

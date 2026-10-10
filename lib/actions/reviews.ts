"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { MAX_FEATURED_REVIEWS } from "@/lib/reviews-config";

function revalidateReviews() {
  revalidatePath("/dashboard/settings/reviews");
  revalidatePath("/", "layout");
}

export type ReviewInput = {
  authorName: string;
  rating: number;
  text: string;
  reviewedAt: string;
};

export async function createReview(input: ReviewInput) {
  await requireAdmin();
  const name = input.authorName.trim();
  if (name.length < 2) throw new Error("Enter the reviewer's name.");
  if (!input.text.trim()) throw new Error("Enter the review text.");
  if (input.rating < 1 || input.rating > 5) throw new Error("Rating must be 1–5.");

  const max = await prisma.review.aggregate({ _max: { sortOrder: true } });

  await prisma.review.create({
    data: {
      source: "MANUAL",
      authorName: name,
      rating: Math.round(input.rating),
      text: input.text.trim(),
      reviewedAt: new Date(input.reviewedAt),
      sortOrder: (max._max.sortOrder ?? 0) + 1,
    },
  });
  revalidateReviews();
}

export async function updateReview(id: string, input: ReviewInput) {
  await requireAdmin();
  await prisma.review.update({
    where: { id },
    data: {
      authorName: input.authorName.trim(),
      rating: Math.round(input.rating),
      text: input.text.trim(),
      reviewedAt: new Date(input.reviewedAt),
    },
  });
  revalidateReviews();
}

export async function toggleReviewPublished(id: string, published: boolean) {
  await requireAdmin();

  // The section shows six. Blocking the seventh here — rather than quietly
  // truncating on the public side — means what the dashboard shows as "on
  // the website" is actually what visitors see.
  if (published) {
    const shown = await prisma.review.count({ where: { published: true, id: { not: id } } });
    if (shown >= MAX_FEATURED_REVIEWS) {
      throw new Error(
        `The website shows ${MAX_FEATURED_REVIEWS} reviews. Take one off first, then add this one.`
      );
    }
  }

  await prisma.review.update({ where: { id }, data: { published } });
  revalidateReviews();
}

/** Moves a review one place earlier or later in the website order. */
export async function moveReview(id: string, direction: "up" | "down") {
  await requireAdmin();

  const ordered = await prisma.review.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { reviewedAt: "desc" }],
    select: { id: true },
  });

  const index = ordered.findIndex((r) => r.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ordered.length) return;

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];

  // Rewrite the whole sequence so the positions stay contiguous however the
  // list was ordered before.
  await prisma.$transaction(
    ordered.map((r, i) => prisma.review.update({ where: { id: r.id }, data: { sortOrder: i } }))
  );
  revalidateReviews();
}

export async function deleteReview(id: string) {
  await requireAdmin();
  await prisma.review.delete({ where: { id } });
  revalidateReviews();
}

/** Clears every seeded placeholder in one action, before going live. */
export async function clearSampleReviews() {
  await requireAdmin();
  const { count } = await prisma.review.deleteMany({ where: { isSample: true } });
  revalidateReviews();
  return { removed: count };
}

/**
 * Pulls reviews from the clinic's Google Business Profile.
 *
 * Google's Places API returns at most five reviews and chooses which ones —
 * there is no way to request more or pick them, so a re-sync can legitimately
 * change which reviews appear. Existing rows are matched on Google's own id
 * so a sync updates rather than duplicates, and anything a staff member
 * unpublished stays unpublished.
 */
/** Turns a clinic name/address into Google's Place ID via Text Search. */
async function resolvePlaceId(query: string, apiKey: string) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.id,places.displayName",
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: 1 }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(
      `Couldn't look up the listing (${res.status}). Check the key allows the Places API.`
    );
  }

  const data = (await res.json()) as { places?: { id?: string }[] };
  const id = data.places?.[0]?.id;
  if (!id) {
    throw new Error(
      `No Google listing matched "${query}". Try the exact clinic name and address.`
    );
  }
  return id;
}

export async function syncGoogleReviews() {
  await requireAdmin();

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const settings = await prisma.clinicSettings.findUnique({ where: { id: "default" } });
  const placeId = settings?.googlePlaceId?.trim();

  if (!apiKey) {
    throw new Error(
      "GOOGLE_PLACES_API_KEY isn't set. Add it as an environment variable, then redeploy."
    );
  }
  if (!placeId) {
    throw new Error("Add your Google Place ID (or the clinic name and address) below and save before syncing.");
  }

  // The field accepts either Google's own Place ID or a plain search string,
  // because a Place ID is awkward to find by hand. Anything that isn't a
  // Place ID is resolved through Text Search and the real id stored back, so
  // the lookup only happens once.
  const resolvedPlaceId = /^[A-Za-z0-9_-]{20,}$/.test(placeId)
    ? placeId
    : await resolvePlaceId(placeId, apiKey);

  if (resolvedPlaceId !== placeId) {
    await prisma.clinicSettings.update({
      where: { id: "default" },
      data: { googlePlaceId: resolvedPlaceId },
    });
  }

  const res = await fetch(`https://places.googleapis.com/v1/places/${resolvedPlaceId}`, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "id,displayName,rating,userRatingCount,googleMapsUri,reviews",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Google rejected the request (${res.status}). ${
        detail.slice(0, 160) || "Check the Place ID and that the key allows the Places API."
      }`
    );
  }

  const data = (await res.json()) as {
    googleMapsUri?: string;
    rating?: number;
    userRatingCount?: number;
    reviews?: {
      name?: string;
      rating?: number;
      originalText?: { text?: string };
      text?: { text?: string };
      publishTime?: string;
      authorAttribution?: { displayName?: string; photoUri?: string };
    }[];
  };

  const reviews = data.reviews ?? [];
  let imported = 0;

  // Reviews transcribed by hand from the public listing carry no Google id.
  // Clearing them first means the first real sync replaces them cleanly
  // instead of showing each review twice.
  if (reviews.length > 0) {
    await prisma.review.deleteMany({ where: { source: "GOOGLE", externalId: null } });
  }

  for (const [i, r] of reviews.entries()) {
    const externalId = r.name;
    const body = r.originalText?.text ?? r.text?.text ?? "";
    const author = r.authorAttribution?.displayName ?? "Google reviewer";
    if (!externalId || !body) continue;

    await prisma.review.upsert({
      where: { externalId },
      update: {
        authorName: author,
        rating: Math.round(r.rating ?? 5),
        text: body,
        reviewedAt: r.publishTime ? new Date(r.publishTime) : new Date(),
        authorPhotoUrl: r.authorAttribution?.photoUri ?? null,
      },
      create: {
        source: "GOOGLE",
        externalId,
        authorName: author,
        rating: Math.round(r.rating ?? 5),
        text: body,
        reviewedAt: r.publishTime ? new Date(r.publishTime) : new Date(),
        authorPhotoUrl: r.authorAttribution?.photoUri ?? null,
        sortOrder: i,
      },
    });
    imported += 1;
  }

  // Keep the link and the headline figures in step with the listing.
  await prisma.clinicSettings.update({
    where: { id: "default" },
    data: {
      ...(data.googleMapsUri && !settings?.googleReviewUrl
        ? { googleReviewUrl: data.googleMapsUri }
        : {}),
      ...(typeof data.rating === "number" ? { googleRating: data.rating } : {}),
      ...(typeof data.userRatingCount === "number"
        ? { googleReviewCount: data.userRatingCount }
        : {}),
    },
  });

  revalidateReviews();
  return { imported, returned: reviews.length };
}

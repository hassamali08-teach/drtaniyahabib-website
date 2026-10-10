import { prisma } from "@/lib/db/prisma";
import { SettingsTabs } from "@/components/dashboard/settings-tabs";
import { ReviewsManager } from "@/components/dashboard/reviews-manager";

export const metadata = {
  title: "Reviews & Social",
  robots: { index: false, follow: false },
};

export default async function ReviewsSettingsPage() {
  const [reviews, settings] = await Promise.all([
    prisma.review.findMany({ orderBy: [{ sortOrder: "asc" }, { reviewedAt: "desc" }] }),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <div className="max-w-3xl">
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Reviews &amp; Social
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Connect the Google listing, choose which reviews appear, and set the social handles.
      </p>

      <div className="mt-6">
        <SettingsTabs />
      </div>

      <div className="mt-6">
        <ReviewsManager
          reviews={reviews.map((r) => ({
            id: r.id,
            source: r.source,
            authorName: r.authorName,
            rating: r.rating,
            text: r.text,
            reviewedAt: r.reviewedAt,
            published: r.published,
            isSample: r.isSample,
          }))}
          googleKeyConfigured={Boolean(process.env.GOOGLE_PLACES_API_KEY)}
          settingsBase={{
            phone: settings?.phone ?? "",
            whatsappPhone: settings?.whatsappPhone ?? "",
            email: settings?.email ?? "",
            instagramUrl: settings?.instagramUrl ?? "",
            facebookUrl: settings?.facebookUrl ?? "",
            tiktokUrl: settings?.tiktokUrl ?? "",
            openTime: settings?.openTime ?? "09:00",
            closeTime: settings?.closeTime ?? "20:00",
            workingDays: settings?.workingDays ?? [],
          }}
          social={{
            reviewsSectionActive: settings?.reviewsSectionActive ?? false,
            reviewWidgetEmbed: settings?.reviewWidgetEmbed ?? "",
            reviewWidgetActive: settings?.reviewWidgetActive ?? false,
            googlePlaceId: settings?.googlePlaceId ?? "",
            googleReviewUrl: settings?.googleReviewUrl ?? "",
            instagramHandle: settings?.instagramHandle ?? "",
            snapchatHandle: settings?.snapchatHandle ?? "",
          }}
        />
      </div>
    </div>
  );
}

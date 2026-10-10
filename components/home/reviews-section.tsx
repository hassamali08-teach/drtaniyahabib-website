import { Star } from "lucide-react";

import { formatDate } from "@/lib/dashboard-utils";

type PublicReview = {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  reviewedAt: Date;
  source: "GOOGLE" | "MANUAL";
};

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`size-4 ${
            n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/25"
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ReviewsSection({
  reviews,
  seeAllUrl,
  rating,
  reviewCount,
}: {
  reviews: PublicReview[];
  seeAllUrl?: string | null;
  /** The listing's own rating and total, when known. */
  rating?: number | null;
  reviewCount?: number | null;
}) {
  if (reviews.length === 0) return null;

  // Prefer the listing's real figures. Averaging only the reviews stored
  // here would overstate the practice — three 5-star reviews would read as
  // 5.0 when the listing actually sits at 4.8 across 89.
  const average =
    rating ??
    Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
  const total = reviewCount ?? reviews.length;
  const fromGoogle = reviews.some((r) => r.source === "GOOGLE");

  return (
    <section className="bg-secondary/25 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              Patient reviews
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
              What patients say
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Stars value={Math.round(average)} />
              <span className="font-heading text-lg font-semibold tabular-nums text-foreground">
                {average.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">
                from {total} review{total === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          {seeAllUrl && (
            <a
              href={seeAllUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary hover:underline"
            >
              See all reviews on Google →
            </a>
          )}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-6"
            >
              <Stars value={review.rating} />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                {review.text}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
                >
                  {initials(review.authorName)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {review.authorName}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {formatDate(review.reviewedAt, { month: "long", year: "numeric" })}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {fromGoogle && (
          /* Google's terms require the source to be attributed wherever its
             review content is displayed. */
          <p className="mt-6 text-xs text-muted-foreground">Reviews sourced from Google.</p>
        )}
      </div>
    </section>
  );
}

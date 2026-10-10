"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

import { formatDate } from "@/lib/dashboard-utils";

export type PublicReview = {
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

/**
 * Scroll-snap carousel rather than a transform-based one: native horizontal
 * scrolling means touch, trackpad and keyboard all work without being
 * reimplemented, and the cards stay readable if JavaScript hasn't run.
 */
export function ReviewsCarousel({ reviews }: { reviews: PublicReview[] }) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const [overflowing, setOverflowing] = React.useState(false);

  const measure = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setOverflowing(el.scrollWidth > el.clientWidth + 8);
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return;
    const step = card.offsetWidth + 20; // card + gap
    setActive(Math.round(el.scrollLeft / step));
  }, []);

  React.useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  function scrollByCards(direction: 1 | -1) {
    const el = trackRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    el.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" });
  }

  const pages = Math.max(1, reviews.length);

  return (
    <div className="mt-10">
      <div
        ref={trackRef}
        onScroll={measure}
        tabIndex={0}
        role="group"
        aria-label="Patient reviews"
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review) => (
          <figure
            key={review.id}
            className="flex w-[85%] shrink-0 snap-start flex-col rounded-2xl border border-border bg-card p-6 sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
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

      {overflowing && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: pages }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? "w-6 bg-primary" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous reviews"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="More reviews"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

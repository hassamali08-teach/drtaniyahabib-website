"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Plus,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  createReview,
  updateReview,
  deleteReview,
  toggleReviewPublished,
  clearSampleReviews,
  syncGoogleReviews,
  moveReview,
} from "@/lib/actions/reviews";
import { MAX_FEATURED_REVIEWS } from "@/lib/reviews-config";
import { WIDGET_SERVICES } from "@/lib/review-widget";
import { updateClinicSettings } from "@/lib/actions/settings";
import { formatDate, toDateInput } from "@/lib/dashboard-utils";

export type ReviewRow = {
  id: string;
  source: "GOOGLE" | "MANUAL";
  authorName: string;
  rating: number;
  text: string;
  reviewedAt: Date;
  published: boolean;
  isSample: boolean;
};

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`size-3.5 ${
            n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ReviewsManager({
  reviews,
  settingsBase,
  social,
  googleKeyConfigured,
}: {
  reviews: ReviewRow[];
  settingsBase: {
    phone: string;
    whatsappPhone: string;
    email: string;
    instagramUrl: string;
    facebookUrl: string;
    tiktokUrl: string;
    openTime: string;
    closeTime: string;
    workingDays: string[];
  };
  social: {
    reviewsSectionActive: boolean;
    reviewWidgetEmbed: string;
    reviewWidgetActive: boolean;
    googlePlaceId: string;
    googleReviewUrl: string;
    instagramHandle: string;
    snapchatHandle: string;
  };
  googleKeyConfigured: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<ReviewRow | "new" | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const sampleCount = reviews.filter((r) => r.isSample).length;
  const shown = reviews.filter((r) => r.published);
  const atCap = shown.length >= MAX_FEATURED_REVIEWS;

  async function run(
    key: string,
    fn: () => Promise<unknown>,
    successMessage = "Saved."
  ) {
    setBusy(key);
    setError(null);
    setMessage(null);
    try {
      const res = (await fn()) as { imported?: number; returned?: number; removed?: number };
      if (res?.removed !== undefined) setMessage(`Removed ${res.removed} sample review(s).`);
      else if (res?.imported !== undefined)
        setMessage(`Synced ${res.imported} review(s) from Google.`);
      else setMessage(successMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(null);
      return;
    }

    // The change is already committed by this point. A failure refreshing
    // the page is a separate problem — usually the database connection
    // dropping while Neon's compute wakes — so it must not be reported as
    // though the save failed.
    try {
      router.refresh();
    } catch {
      setMessage("Saved. Reload the page to see the updated list.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/40 p-3 text-sm">
          <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {message}
        </div>
      )}

      {sampleCount > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="font-medium">
            {sampleCount} sample review{sampleCount === 1 ? "" : "s"} in the list
          </p>
          <p className="mt-1">
            These are placeholders for previewing the layout — not real patient feedback.
            Remove them before the site goes live on the real domain.
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={busy === "samples"}
            className="mt-3 cursor-pointer rounded-full"
            onClick={() => run("samples", clearSampleReviews)}
          >
            {busy === "samples" && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remove all samples
          </Button>
        </div>
      )}

      {/* ---- Connect a review service ---- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground">
              Connect a review service
            </h2>
            <p className="mt-1 max-w-prose text-sm text-muted-foreground">
              The quickest route to live Google reviews. These services hold the
              Google connection themselves, so there is no API key to create and no
              card to add — the same way the WordPress plugins work.
            </p>
          </div>
          <Badge variant={social.reviewWidgetActive ? "secondary" : "outline"}>
            {social.reviewWidgetActive ? "Connected" : "Not connected"}
          </Badge>
        </div>

        <ol className="mt-4 space-y-1.5 text-sm text-muted-foreground">
          <li>
            1. Make a free account at{" "}
            {WIDGET_SERVICES.map((svc, i) => (
              <span key={svc.name}>
                {i > 0 && " · "}
                <a
                  href={svc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  {svc.name}
                </a>
              </span>
            ))}
          </li>
          <li>2. Search for the clinic and connect the Google listing</li>
          <li>3. Copy the embed code they give you and paste it below</li>
        </ol>

        <div className="mt-4">
          <Label htmlFor="reviewWidgetEmbed">Embed code</Label>
          <Textarea
            id="reviewWidgetEmbed"
            name="reviewWidgetEmbed"
            form="review-settings-form"
            defaultValue={social.reviewWidgetEmbed}
            rows={3}
            placeholder={`<script defer async src="https://cdn.trustindex.io/loader.js?..."></script>`}
            className="mt-1.5 font-mono text-xs"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Trustindex&apos;s free plan shows up to 10 reviews and keeps them current
            by itself.
          </p>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-secondary/30 p-4">
          <input
            type="checkbox"
            name="reviewWidgetActive"
            form="review-settings-form"
            defaultChecked={social.reviewWidgetActive}
            className="mt-0.5 size-4 cursor-pointer accent-primary"
          />
          <span className="text-sm">
            Use the connected service instead of the reviews below
            <span className="block text-xs text-muted-foreground">
              The service renders its own widget in place of the hand-picked cards,
              so the same reviews don&apos;t appear twice.
            </span>
          </span>
        </label>
      </section>

      {/* ---- Google connection ---- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground">
              Google Business Profile
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Google returns at most five reviews and picks which ones.
            </p>
          </div>
          <Badge variant={googleKeyConfigured ? "secondary" : "outline"}>
            {googleKeyConfigured ? "API key configured" : "API key missing"}
          </Badge>
        </div>

        <form
          id="review-settings-form"
          className="mt-5 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            await run("settings", () =>
              updateClinicSettings({
                ...settingsBase,
                googlePlaceId: String(form.get("googlePlaceId") ?? ""),
                googleReviewUrl: String(form.get("googleReviewUrl") ?? ""),
                instagramHandle: String(form.get("instagramHandle") ?? ""),
                snapchatHandle: String(form.get("snapchatHandle") ?? ""),
                reviewsSectionActive: form.get("reviewsSectionActive") === "on",
                reviewWidgetEmbed: String(form.get("reviewWidgetEmbed") ?? ""),
                reviewWidgetActive: form.get("reviewWidgetActive") === "on",
              })
            );
          }}
        >
          <div>
            <Label htmlFor="googlePlaceId">Google Place ID</Label>
            <Input
              id="googlePlaceId"
              name="googlePlaceId"
              defaultValue={social.googlePlaceId}
              placeholder="ChIJ..."
              className="mt-1.5 h-10"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Identifies the clinic&apos;s listing. Found from the Google Maps link.
            </p>
          </div>
          <div>
            <Label htmlFor="googleReviewUrl">&quot;See all reviews&quot; link</Label>
            <Input
              id="googleReviewUrl"
              name="googleReviewUrl"
              defaultValue={social.googleReviewUrl}
              placeholder="https://maps.app.goo.gl/..."
              className="mt-1.5 h-10"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="instagramHandle">Instagram handle</Label>
              <Input
                id="instagramHandle"
                name="instagramHandle"
                defaultValue={social.instagramHandle}
                placeholder="drtaniyahabib"
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="snapchatHandle">Snapchat username</Label>
              <Input
                id="snapchatHandle"
                name="snapchatHandle"
                defaultValue={social.snapchatHandle}
                placeholder="username"
                className="mt-1.5 h-10"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-secondary/30 p-4">
            <input
              type="checkbox"
              name="reviewsSectionActive"
              defaultChecked={social.reviewsSectionActive}
              className="mt-0.5 size-4 cursor-pointer accent-primary"
            />
            <span className="text-sm">
              Show the reviews section on the website
              <span className="block text-xs text-muted-foreground">
                Off by default, so nothing appears publicly until you turn it on.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy === "settings"} className="cursor-pointer rounded-full">
              {busy === "settings" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy === "sync"}
              className="cursor-pointer rounded-full"
              onClick={() => run("sync", syncGoogleReviews)}
            >
              {busy === "sync" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="size-4" aria-hidden="true" />
              )}
              Sync from Google
            </Button>
          </div>
        </form>
      </section>

      {/* ---- The reviews ---- */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground">
              All reviews ({reviews.length})
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              <strong className="text-foreground">
                {shown.length} of {MAX_FEATURED_REVIEWS}
              </strong>{" "}
              showing on the website
              {atCap && " — take one off to add another"}
            </p>
          </div>
          <Button
            size="sm"
            className="cursor-pointer rounded-full"
            onClick={() => setEditing("new")}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Add review
          </Button>
        </div>

        <div className="mt-4 space-y-2">
          {reviews.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No reviews yet. Sync from Google, or add one by hand.
            </p>
          )}
          {reviews.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">{r.authorName}</span>
                  <Stars value={r.rating} />
                  <Badge variant={r.source === "GOOGLE" ? "secondary" : "outline"}>
                    {r.source === "GOOGLE" ? "Google" : "Added by hand"}
                  </Badge>
                  {r.isSample && (
                    <Badge variant="outline" className="border-amber-300 text-amber-700">
                      Sample
                    </Badge>
                  )}
                  {r.published ? (
                    <Badge variant="secondary">On the website</Badge>
                  ) : (
                    <Badge variant="outline">Not showing</Badge>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{r.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDate(r.reviewedAt)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {r.published && shown.length > 1 && (
                  <div className="flex flex-col">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${r.authorName} earlier`}
                      disabled={shown[0]?.id === r.id}
                      className="size-6 cursor-pointer"
                      onClick={() => run(`${r.id}-up`, () => moveReview(r.id, "up"))}
                    >
                      <ArrowUp className="size-3" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${r.authorName} later`}
                      disabled={shown[shown.length - 1]?.id === r.id}
                      className="size-6 cursor-pointer"
                      onClick={() => run(`${r.id}-down`, () => moveReview(r.id, "down"))}
                    >
                      <ArrowDown className="size-3" aria-hidden="true" />
                    </Button>
                  </div>
                )}
                <Button
                  variant={r.published ? "outline" : "default"}
                  size="sm"
                  disabled={!r.published && atCap}
                  title={
                    !r.published && atCap
                      ? `Already showing ${MAX_FEATURED_REVIEWS}. Take one off first.`
                      : undefined
                  }
                  className="cursor-pointer"
                  onClick={() => run(r.id, () => toggleReviewPublished(r.id, !r.published))}
                >
                  {r.published ? "Take off site" : "Show on site"}
                </Button>
                {r.source === "MANUAL" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => setEditing(r)}
                  >
                    Edit
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete review by ${r.authorName}`}
                  className="cursor-pointer text-muted-foreground hover:text-destructive"
                  onClick={() => run(r.id, () => deleteReview(r.id))}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ReviewSheet
        state={editing}
        onClose={() => setEditing(null)}
        onDone={() => router.refresh()}
      />
    </div>
  );
}

function ReviewSheet({
  state,
  onClose,
  onDone,
}: {
  state: ReviewRow | "new" | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const existing = state && state !== "new" ? state : null;

  return (
    <Sheet open={!!state} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">
            {existing ? "Edit review" : "Add review"}
          </SheetTitle>
        </SheetHeader>
        {/* Keyed so switching between reviews remounts the form with fresh
            initial values, rather than syncing state in an effect. */}
        {state && (
          <ReviewForm
            key={existing?.id ?? "new"}
            existing={existing}
            onClose={onClose}
            onDone={onDone}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function ReviewForm({
  existing,
  onClose,
  onDone,
}: {
  existing: ReviewRow | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [authorName, setAuthorName] = React.useState(existing?.authorName ?? "");
  const [rating, setRating] = React.useState(existing?.rating ?? 5);
  const [text, setText] = React.useState(existing?.text ?? "");
  const [reviewedAt, setReviewedAt] = React.useState(
    toDateInput(existing?.reviewedAt ?? new Date())
  );
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = { authorName, rating, text, reviewedAt };
      if (existing) await updateReview(existing.id, payload);
      else await createReview(payload);
      onDone();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
      <div>
        <Label htmlFor="rv-name">Reviewer name</Label>
        <Input
          id="rv-name"
          required
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          className="mt-1.5 h-10"
        />
      </div>
      <div>
        <Label htmlFor="rv-rating">Rating</Label>
        <div className="mt-1.5 flex gap-1" id="rv-rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              aria-pressed={rating === n}
              className="cursor-pointer p-1"
            >
              <Star
                className={`size-5 ${
                  n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"
                }`}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label htmlFor="rv-date">Date</Label>
        <Input
          id="rv-date"
          type="date"
          required
          value={reviewedAt}
          onChange={(e) => setReviewedAt(e.target.value)}
          className="mt-1.5 h-10"
        />
      </div>
      <div>
        <Label htmlFor="rv-text">Review</Label>
        <Textarea
          id="rv-text"
          required
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div className="mt-2 flex gap-2">
        <SheetClose render={<Button type="button" variant="outline" className="cursor-pointer" />}>
          Cancel
        </SheetClose>
        <Button type="submit" disabled={loading} className="flex-1 cursor-pointer rounded-full">
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Save
        </Button>
      </div>
    </form>
  );
}

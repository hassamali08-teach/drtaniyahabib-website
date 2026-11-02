import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Review",
  robots: { index: false, follow: false },
};

/**
 * Embeds the BugSmash review board used to collect the practice's feedback
 * on the site. Not linked from the navigation and kept out of search.
 */
export default function BugSmashPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
        Website review
      </h1>
      <p className="mt-2 text-muted-foreground">
        Leave comments directly on the board below.
      </p>

      <div className="mt-8 h-[calc(100vh-14rem)] min-h-[520px] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <iframe
          src="https://review.bugsmash.io/K8WMW"
          title="BugSmash review board"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    </section>
  );
}

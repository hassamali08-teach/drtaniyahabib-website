import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * The practice's introductory consultation discount, taken straight from the
 * printed card. Rendered only while the offer is switched on in settings.
 */
export function IntroOffer({
  headline,
  body,
}: {
  headline: string;
  body: string;
}) {
  return (
    <section className="px-6 py-16">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-primary/30 bg-card">
        <div className="grid items-center gap-8 p-10 sm:grid-cols-[auto_1fr] sm:p-12">
          <div className="text-center sm:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              An exclusive offer
            </p>
            <p className="mt-2 font-heading text-6xl font-semibold leading-none text-primary sm:text-7xl">
              {headline}
            </p>
          </div>
          <div className="text-center sm:text-left">
            <p className="leading-relaxed text-foreground">{body}</p>
            <Button
              nativeButton={false}
              className="mt-6 rounded-full"
              render={<Link href="/appointment" />}
            >
              Book your consultation
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

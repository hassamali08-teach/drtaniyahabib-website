import Link from "next/link";

import { Button } from "@/components/ui/button";

const PILLARS = [
  { term: "Precision", detail: "in technique" },
  { term: "Harmony", detail: "in proportion" },
  { term: "Artistry", detail: "in the details" },
  { term: "Refinement", detail: "in the result" },
];

/**
 * The practice's signature offering. Dr. Taniya returns to this repeatedly as
 * the thing she wants the clinic known for, so it gets a section of its own
 * rather than a line on the price list.
 */
export function FacialProfiling() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              The signature treatment
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
              Facial profiling
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Carefully placed, incremental enhancements that bring balance and
              definition to the face as a whole — without looking as though
              anything has been done.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Rather than treating one feature in isolation, Dr. Taniya reads the
              relationship between every feature, then corrects volume loss or
              asymmetry in small, considered steps. The result is the kind of
              change people notice without being able to name: you look fresher
              and more harmonious, and still recognisably yourself.
            </p>

            <Button
              nativeButton={false}
              className="mt-7 rounded-full"
              render={<Link href="/appointment" />}
            >
              Book a facial profiling consultation
            </Button>
          </div>

          <div className="rounded-3xl border border-border bg-card p-8">
            <p className="font-heading text-xl font-semibold text-foreground">
              The Dr. Taniya signature
            </p>
            <dl className="mt-6 space-y-5">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.term}
                  className="border-b border-border pb-5 last:border-0 last:pb-0"
                >
                  <dt className="font-heading text-lg font-medium text-foreground">
                    {pillar.term}
                  </dt>
                  <dd className="text-sm text-muted-foreground">{pillar.detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm italic leading-relaxed text-muted-foreground">
              True aesthetic work should not make you look like someone else. It
              should make you look like the most refined version of yourself.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

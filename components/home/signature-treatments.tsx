import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import { signatureTreatments } from "@/lib/data/signature-treatments";

/** The four signature treatments, each linking to its own page. */
export function SignatureTreatments() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          By Dr. Taniya Habib
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Signature Treatments
        </h2>
        <p className="mt-4 text-base italic leading-relaxed text-muted-foreground sm:text-lg">
          Distinctive treatments, thoughtfully curated and uniquely designed by Dr. Taniya
          Habib.
        </p>
      </FadeIn>

      <StaggerGroup className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {signatureTreatments.map((t) => (
          <StaggerItem key={t.slug}>
            <Link
              href={`/treatments/${t.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                <Image
                  src={t.image.src}
                  alt={t.image.alt}
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {t.category}
                </p>
                <h3 className="mt-2 font-heading text-xl font-semibold text-foreground">
                  {t.name}
                </h3>
                <p className="mt-1 text-sm italic text-muted-foreground">{t.subtitle}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/80">
                  {t.summary}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Discover
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}

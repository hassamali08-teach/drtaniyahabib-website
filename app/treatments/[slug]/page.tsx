import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import { MotionPress } from "@/components/motion/motion-press";
import { CtaBanner } from "@/components/home/cta-banner";
import {
  SIGNATURE_STEPS,
  getSignatureTreatment,
  signatureTreatments,
} from "@/lib/data/signature-treatments";

export function generateStaticParams() {
  return signatureTreatments.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata(
  props: PageProps<"/treatments/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const treatment = getSignatureTreatment(slug);
  if (!treatment) return {};
  return {
    title: `${treatment.name} — ${treatment.subtitle}`,
    description: treatment.summary,
  };
}

export default async function SignatureTreatmentPage(
  props: PageProps<"/treatments/[slug]">
) {
  const { slug } = await props.params;
  const treatment = getSignatureTreatment(slug);
  if (!treatment) notFound();

  const bookHref = treatment.bookingService
    ? `/appointment?service=${treatment.bookingService}`
    : "/appointment";
  const others = signatureTreatments.filter((t) => t.slug !== treatment.slug);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <FadeIn>
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <Link href="/#signature-treatments" className="hover:text-primary">
                Signature Treatments
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="font-medium text-foreground">{treatment.name}</span>
            </nav>

            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              {treatment.category}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {treatment.name}
            </h1>
            <p className="mt-2 text-lg italic text-muted-foreground">{treatment.subtitle}</p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/85 sm:text-lg">
              {treatment.summary}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <MotionPress>
                <Button
                  size="lg"
                  nativeButton={false}
                  className="cursor-pointer rounded-full"
                  render={<Link href={bookHref} />}
                >
                  Book an Appointment
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </MotionPress>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl border-4 border-card shadow-xl">
              <Image
                src={treatment.image.src}
                alt={treatment.image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 448px, 90vw"
                className="object-cover"
              />
            </div>
          </FadeIn>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {treatment.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </FadeIn>
      </section>

      {/* What it includes */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <FadeIn>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            What it includes
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Your plan draws on the treatments below. Dr. Taniya recommends the combination
            that suits you at your consultation.
          </p>
        </FadeIn>
        <StaggerGroup className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {treatment.includes.map((item) => (
            <StaggerItem key={item.name}>
              <div className="h-full rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-medium text-foreground">{item.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* Ideal for + how it works */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
          <FadeIn>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Who it&apos;s for
            </h2>
            <ul className="mt-6 space-y-3">
              {treatment.idealFor.map((line) => (
                <li key={line} className="flex items-start gap-3 text-foreground/85">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.1}>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              How it works
            </h2>
            <ol className="mt-6 space-y-5">
              {SIGNATURE_STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{step.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </FadeIn>
        </div>
      </section>

      {/* Other signature treatments */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          Other signature treatments
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {others.map((t) => (
            <Link
              key={t.slug}
              href={`/treatments/${t.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/40"
            >
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                <Image src={t.image.src} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground group-hover:text-primary">
                  {t.name}
                </p>
                <p className="truncate text-xs italic text-muted-foreground">{t.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

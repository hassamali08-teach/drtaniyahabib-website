import type { Metadata } from "next";
import { createElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, MessageCircle, Sparkles } from "lucide-react";

import { categoryPhotos } from "@/lib/data/stock-photos";
import { getCategoryIcon } from "@/lib/data/category-meta";
import { catalogue } from "@/lib/data/catalogue";
import {
  SIGNATURE_STEPS,
  getSignatureTreatmentForCategory,
} from "@/lib/data/signature-treatments";
import { siteConfig } from "@/lib/site-config";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { MotionPress } from "@/components/motion/motion-press";
import { TreatmentCard } from "@/components/services/treatment-card";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";
import { CtaBanner } from "@/components/home/cta-banner";
import {
  getClinicSettings,
  getServiceCategories,
  getServiceCategory,
  type PublicService,
} from "@/lib/db/queries";

// Categories are dashboard-editable now, so this page renders dynamically
// (with periodic revalidation) instead of being statically generated at
// build time — that way new/edited categories show up without a rebuild.
export const revalidate = 60;

const APPROACH = [
  { term: "Precision", detail: "in technique" },
  { term: "Harmony", detail: "in proportion" },
  { term: "Artistry", detail: "in the details" },
  { term: "Refinement", detail: "in the result" },
];

/** Group taglines come from the printed menu; groups without one show none. */
const GROUP_TAGLINES = new Map(
  catalogue.flatMap((c) => (c.groups ?? []).map((g) => [g.name, g.tagline] as const))
);

/** Split a category's services into its menu subsections, keeping menu order. */
function groupServices(services: PublicService[]) {
  const groups: { name: string | null; services: PublicService[] }[] = [];
  for (const service of services) {
    const name = service.group ?? null;
    const existing = groups.find((g) => g.name === name);
    if (existing) existing.services.push(service);
    else groups.push({ name, services: [service] });
  }
  return groups;
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function generateMetadata(
  props: PageProps<"/services/[category]">
): Promise<Metadata> {
  const { category: slug } = await props.params;
  const category = await getServiceCategory(slug);
  if (!category) return {};

  return {
    title: `${category.name} Treatments`,
    description: category.description,
  };
}

export default async function ServiceCategoryPage(
  props: PageProps<"/services/[category]">
) {
  const { category: slug } = await props.params;
  const [category, allCategories, settings] = await Promise.all([
    getServiceCategory(slug),
    getServiceCategories(),
    getClinicSettings(),
  ]);
  if (!category) notFound();

  const photo = categoryPhotos[category.slug];
  const otherCategories = allCategories.filter((c) => c.slug !== category.slug);
  const signature = getSignatureTreatmentForCategory(category.slug);
  // Face and Skin use the same photo for the hero and their signature
  // treatment; the spotlight drops its image rather than repeat it.
  const spotlightImage =
    signature && signature.image.src !== photo?.url ? signature.image : null;
  const showPrices = settings?.showPublicPrices ?? false;
  const whatsappHref = settings?.whatsappPhone
    ? `https://wa.me/${settings.whatsappPhone.replace(/[^0-9]/g, "")}`
    : siteConfig.whatsappHref;

  // Only show group headings when the category actually has more than one.
  const groups = groupServices(category.services);
  const grouped = groups.length > 1;
  // Running number across groups, so cards count 01, 02... down the page.
  const offsets = groups.map((_, i) =>
    groups.slice(0, i).reduce((n, g) => n + g.services.length, 0)
  );

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-secondary/40">
        <BotanicalSprig className="pointer-events-none absolute -left-6 top-6 -z-0 hidden h-56 w-32 text-gold/25 lg:block" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <FadeIn>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <Link href="/services" className="hover:text-primary">
                Services
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="font-medium text-foreground">{category.name}</span>
            </nav>

            <div className="mt-7 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-card shadow-sm">
                {createElement(getCategoryIcon(category.slug), {
                  className: "size-5 text-primary",
                  "aria-hidden": true,
                })}
              </span>
              {category.tagline && (
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
                  {category.tagline}
                </p>
              )}
            </div>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {category.name}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {category.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <MotionPress>
                <Button
                  size="lg"
                  className="cursor-pointer rounded-full px-7"
                  nativeButton={false}
                  render={<Link href="/appointment" />}
                >
                  Book a Consultation
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </MotionPress>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Ask on WhatsApp
              </a>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Treatments</dt>
                <dd className="font-heading text-2xl font-semibold text-foreground">
                  {category.services.length}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Led by</dt>
                <dd className="font-heading text-2xl font-semibold text-foreground">
                  Dr. Taniya
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Starts with</dt>
                <dd className="font-heading text-2xl font-semibold text-foreground">
                  Consultation
                </dd>
              </div>
            </dl>
          </FadeIn>

          {photo && (
            <FadeIn delay={0.1}>
              <div className="relative mx-auto aspect-[4/3] w-full max-w-md sm:aspect-[4/5]">
                <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl bg-primary/10" aria-hidden="true" />
                <div className="relative h-full overflow-hidden rounded-3xl border-4 border-card shadow-xl">
                  <Image
                    src={photo.url}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 448px, 90vw"
                    priority
                    className="object-cover"
                  />
                </div>
              </div>
            </FadeIn>
          )}
        </div>
      </section>

      {/* Signature treatment spotlight */}
      {signature && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <FadeIn>
            <Link
              href={`/treatments/${signature.slug}`}
              className={`group grid overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 shadow-sm transition-shadow hover:shadow-xl hover:shadow-primary/10 ${
                spotlightImage ? "sm:grid-cols-[240px_1fr]" : ""
              }`}
            >
              {spotlightImage && (
                <div className="relative aspect-[16/9] bg-secondary sm:aspect-auto">
                  <Image
                    src={spotlightImage.src}
                    alt={spotlightImage.alt}
                    fill
                    sizes="(min-width: 640px) 240px, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Signature treatment
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-foreground">
                  {signature.name}
                </h2>
                <p className="text-sm italic text-muted-foreground">{signature.subtitle}</p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/80">
                  {signature.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Discover {signature.name}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </FadeIn>
        </section>
      )}

      {/* Treatments */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              The menu
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
              {category.name} treatments
            </h2>
          </div>
          {grouped && (
            <nav aria-label="Treatment groups" className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <a
                  key={g.name ?? "other"}
                  href={`#${slugify(g.name ?? "other")}`}
                  className="rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {g.name ?? "Other"}
                </a>
              ))}
            </nav>
          )}
        </FadeIn>

        <div className="mt-10 space-y-14">
          {groups.map((group, gi) => (
            <div
              key={group.name ?? "all"}
              id={grouped ? slugify(group.name ?? "other") : undefined}
              className="scroll-mt-24"
            >
              {grouped && (
                <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-border pb-3">
                  <h3 className="font-heading text-xl font-semibold text-foreground">
                    {group.name ?? "Other"}
                  </h3>
                  {group.name && GROUP_TAGLINES.get(group.name) && (
                    <p className="text-sm text-muted-foreground">
                      {GROUP_TAGLINES.get(group.name)}
                    </p>
                  )}
                </div>
              )}
              <StaggerGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.services.map((service, si) => (
                  <StaggerItem key={service.slug}>
                    <TreatmentCard
                      service={service}
                      index={offsets[gi] + si + 1}
                      showPrice={showPrices}
                    />
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          ))}
        </div>
      </section>

      {/* Approach + how it works */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
          <FadeIn>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              The Dr. Taniya approach
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-foreground">
              Refinement, not transformation
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Every treatment is planned around the face as a whole, so results look
              balanced and recognisably yours.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-4">
              {APPROACH.map((a) => (
                <div key={a.term} className="rounded-2xl border border-border bg-card p-5">
                  <dt className="font-heading text-lg font-semibold text-foreground">{a.term}</dt>
                  <dd className="text-sm text-muted-foreground">{a.detail}</dd>
                </div>
              ))}
            </dl>
          </FadeIn>

          <FadeIn delay={0.1}>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Your visit
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-foreground">
              How it works
            </h2>
            <ol className="mt-8 space-y-6">
              {SIGNATURE_STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">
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

      {/* Other specialties */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn>
          <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            Explore other specialties
          </h2>
        </FadeIn>
        <StaggerGroup className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {otherCategories.map((c) => {
            const p = categoryPhotos[c.slug];
            return (
              <StaggerItem key={c.slug}>
                <Link
                  href={`/services/${c.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm"
                >
                  {p && (
                    <Image
                      src={p.url}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-heading text-base font-semibold leading-tight text-white">
                      {c.name}
                    </p>
                    {c.tagline && (
                      <p className="mt-1 text-[11px] leading-snug text-white/80">{c.tagline}</p>
                    )}
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      <CtaBanner />
    </>
  );
}

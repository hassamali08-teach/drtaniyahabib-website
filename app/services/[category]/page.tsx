import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";

import { serviceCategories } from "@/lib/data/services";
import { categoryPhotos } from "@/lib/data/stock-photos";
import { getCategoryIcon } from "@/lib/data/category-meta";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";

function getCategory(slug: string) {
  return serviceCategories.find((category) => category.slug === slug);
}

export function generateStaticParams() {
  return serviceCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata(
  props: PageProps<"/services/[category]">
): Promise<Metadata> {
  const { category: slug } = await props.params;
  const category = getCategory(slug);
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
  const category = getCategory(slug);
  if (!category) notFound();

  const Icon = getCategoryIcon(category.slug);
  const photo = categoryPhotos[category.slug];
  const otherCategories = serviceCategories.filter((c) => c.slug !== category.slug);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 -z-10">
          {photo && (
            <Image
              src={photo.url}
              alt={photo.alt}
              fill
              sizes="100vw"
              priority
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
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

          <FadeIn className="mt-6 max-w-2xl">
            <div className="flex size-12 items-center justify-center rounded-xl bg-card shadow-sm">
              <Icon className="size-5 text-primary" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {category.name} Treatments
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {category.description}
            </p>
            <Button
              size="lg"
              className="mt-8 cursor-pointer"
              nativeButton={false}
              render={<Link href="/appointment" />}
            >
              Book a Consultation
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn>
          <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            {category.name} treatment list
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {category.services.length} treatments available
          </p>
        </FadeIn>

        <StaggerGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {category.services.map((service) => (
            <StaggerItem key={service.slug}>
              <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  {service.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
                <Link
                  href={`/appointment?service=${encodeURIComponent(service.slug)}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Book this treatment
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Explore other specialties
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {otherCategories.map((c) => (
              <Link
                key={c.slug}
                href={`/services/${c.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

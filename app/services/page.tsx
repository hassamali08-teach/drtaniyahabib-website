import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { serviceCategories } from "@/lib/data/services";
import { categoryPhotos } from "@/lib/data/stock-photos";
import { getCategoryIcon } from "@/lib/data/category-meta";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore all treatments at Dr. Taniya Habib's clinic — Face, Body, Dental, Hair, and Skin, delivered under one roof by a physician-led team.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Our Services
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Every treatment, under one physician-led roof
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Browse by specialty to find the right treatment — or book a
              consultation and Dr. Taniya will help you build a plan that
              fits your goals.
            </p>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <StaggerGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {serviceCategories.map((category) => {
            const Icon = getCategoryIcon(category.slug);
            const photo = categoryPhotos[category.slug];
            const preview = category.services.slice(0, 4);
            return (
              <StaggerItem key={category.slug}>
                <Link
                  href={`/services/${category.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:flex-row"
                >
                  <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-auto sm:w-2/5">
                    {photo && (
                      <Image
                        src={photo.url}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 640px) 240px, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute bottom-3 left-3 flex size-11 items-center justify-center rounded-xl bg-card/95 shadow-sm backdrop-blur-sm sm:hidden">
                      <Icon className="size-5 text-primary" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="hidden size-11 items-center justify-center rounded-xl bg-accent sm:flex">
                      <Icon className="size-5 text-accent-foreground" aria-hidden="true" />
                    </div>
                    <h2 className="mt-0 font-heading text-xl font-semibold text-foreground sm:mt-4">
                      {category.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {category.description}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {preview.map((service) => (
                        <li key={service.slug}>{service.name}</li>
                      ))}
                      {category.services.length > preview.length && (
                        <li>+{category.services.length - preview.length} more</li>
                      )}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-primary">
                      View {category.name} treatments
                      <ArrowRight
                        className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        <FadeIn className="mt-14 flex flex-col items-center gap-4 rounded-2xl border border-border bg-secondary/40 p-8 text-center sm:p-10">
          <h2 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
            Not sure which treatment is right for you?
          </h2>
          <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
            Book a consultation and Dr. Taniya will recommend a plan based on
            your goals, skin, and comfort.
          </p>
          <Button size="lg" className="mt-2 cursor-pointer" nativeButton={false} render={<Link href="/appointment" />}>
            Book a Consultation
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </FadeIn>
      </section>
    </>
  );
}

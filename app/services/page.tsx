import type { Metadata } from "next";

import { FadeIn } from "@/components/motion/fade-in";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";
import { ServiceCategoryGrid } from "@/components/services/category-grid";
import { BookConsultationCard } from "@/components/services/book-consultation-card";
import { getServiceCategories } from "@/lib/db/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore all treatments at Dr. Taniya Habib's clinic — Face, Body, Dental, Hair, and Skin, delivered under one roof by a physician-led team.",
};

export default async function ServicesPage() {
  const serviceCategories = await getServiceCategories();

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-secondary/40">
        <BotanicalSprig className="pointer-events-none absolute -right-8 -top-6 -z-10 hidden h-60 w-32 text-primary/20 lg:block" />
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
        <ServiceCategoryGrid serviceCategories={serviceCategories} />
        <BookConsultationCard className="mt-14" />
      </section>
    </>
  );
}

import type { Metadata } from "next";

import { FadeIn } from "@/components/motion/fade-in";
import { Story } from "@/components/about/story";
import { Approach } from "@/components/about/approach";
import { WhyChooseUs } from "@/components/about/why-choose-us";
import { CtaBanner } from "@/components/home/cta-banner";
import { ClinicGallery } from "@/components/home/clinic-gallery";
import { aboutGallery } from "@/lib/data/clinic-photos";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Dr. Taniya Habib's clinic — a physician-led practice bringing face, skin, lips, body, dental, and hair care together under one roof.",
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              About Us
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              A physician-led clinic built around personal care
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Face, body, dental, hair, and skin care — delivered under one
              roof, by one dedicated team, with treatment plans built around
              you, not a one-size-fits-all package.
            </p>
          </FadeIn>
        </div>
      </section>

      <Story />
      <Approach />
      <WhyChooseUs />
      <ClinicGallery
        photos={aboutGallery}
        columns={4}
        eyebrow="The clinic"
        title="Where your visits happen"
        intro="Consultation rooms, the dental suite and the lounge, photographed at the practice."
      />
      <CtaBanner />
    </>
  );
}

"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { FadeIn } from "@/components/motion/fade-in";
import type { ClinicPhoto } from "@/lib/data/clinic-photos";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * A strip of the practice's own photographs. The horizontal scroll keeps the
 * tall portrait frames at a readable size on phones without stacking seven
 * images down the page.
 */
export function ClinicGallery({
  photos,
  eyebrow = "Inside the clinic",
  title = "A calm, considered space",
  intro,
}: {
  photos: ClinicPhoto[];
  eyebrow?: string;
  title?: string;
  intro?: string;
}) {
  return (
    <section className="overflow-hidden py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          {intro && (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {intro}
            </p>
          )}
        </FadeIn>
      </div>

      <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden">
        {photos.map((photo, i) => (
          <motion.figure
            key={photo.src}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE, delay: Math.min(i * 0.08, 0.4) }}
            className={`relative shrink-0 snap-start overflow-hidden rounded-3xl border-4 border-card bg-secondary shadow-lg ${
              i % 3 === 1 ? "aspect-[4/5] w-[260px] sm:w-[300px]" : "aspect-[3/4] w-[230px] sm:w-[270px]"
            } ${i % 2 === 1 ? "mt-8" : ""}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="300px"
              className="object-cover transition-transform duration-700 hover:scale-105"
            />
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

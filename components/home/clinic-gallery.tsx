"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { FadeIn } from "@/components/motion/fade-in";
import type { ClinicPhoto } from "@/lib/data/clinic-photos";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The practice's own photographs in a tidy grid that lines up with the rest
 * of the page. Every frame is the same portrait ratio so the rows read as
 * one block rather than a scatter.
 */
export function ClinicGallery({
  photos,
  eyebrow = "Inside the clinic",
  title = "A calm, considered space",
  intro,
  columns = 6,
}: {
  photos: ClinicPhoto[];
  eyebrow?: string;
  title?: string;
  intro?: string;
  /** Frames per row on large screens. */
  columns?: 4 | 6;
}) {
  return (
    <section className="py-16 sm:py-20">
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

        <div
          className={cn(
            "mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3",
            columns === 6 ? "lg:grid-cols-6" : "lg:grid-cols-4"
          )}
        >
          {photos.map((photo, i) => (
            <motion.figure
              key={photo.src}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: EASE, delay: Math.min((i % columns) * 0.07, 0.4) }}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border-4 border-card bg-secondary shadow-md"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={columns === 6 ? "(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw" : "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

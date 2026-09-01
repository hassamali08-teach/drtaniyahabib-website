"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { categoryPhotos } from "@/lib/data/stock-photos";
import { categoryIcons } from "@/lib/data/category-meta";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import type { PublicServiceCategory } from "@/lib/db/queries";

const MotionLink = motion.create(Link);

export function ServicesOverview({
  serviceCategories,
}: {
  serviceCategories: PublicServiceCategory[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          What We Treat
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Five specialties, one dedicated clinic
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Every treatment is delivered under Dr. Taniya's supervision, using
          modern techniques matched to your skin, comfort, and goals.
        </p>
      </FadeIn>

      <StaggerGroup className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {serviceCategories.map((category, i) => {
          const Icon = categoryIcons[category.slug] ?? Sparkles;
          const photo = categoryPhotos[category.slug];
          const tall = i === 0;
          return (
            <StaggerItem
              key={category.slug}
              className={tall ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""}
            >
              <MotionLink
                href={`/services/${category.slug}`}
                className={`group relative flex w-full overflow-hidden rounded-3xl border border-border shadow-sm transition-shadow duration-300 hover:shadow-2xl hover:shadow-primary/15 ${
                  tall ? "aspect-[4/5] lg:h-full lg:aspect-auto" : "aspect-[4/3]"
                }`}
                whileHover={{ y: -8, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {photo && (
                  <motion.div
                    className="absolute inset-0"
                    initial={false}
                    whileHover="hover"
                  >
                    <motion.div
                      variants={{ hover: { scale: 1.12 } }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={photo.url}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </motion.div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                <motion.div
                  whileHover={{ scale: 1.12, rotate: -6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="absolute top-4 left-4 flex size-11 items-center justify-center rounded-xl bg-card/95 shadow-sm backdrop-blur-sm"
                >
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                </motion.div>

                <div className="relative mt-auto flex w-full flex-col p-6 text-white">
                  <p className="text-xs font-medium text-white/70">
                    {category.services.length} treatments
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-semibold">
                    {category.name}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/80">
                    {category.tagline}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                    Explore {category.name}
                    <ArrowRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-1.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </MotionLink>
            </StaggerItem>
          );
        })}
      </StaggerGroup>

      <FadeIn className="mt-14 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-primary/40 bg-accent/40 p-8 text-center sm:p-10">
        <p className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
          Not sure where to start?
        </p>
        <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
          Book a consultation and Dr. Taniya will recommend the right
          treatment plan for you.
        </p>
        <MotionPressBookButton />
      </FadeIn>
    </section>
  );
}

function MotionPressBookButton() {
  return (
    <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
      <Button
        size="lg"
        className="cursor-pointer rounded-full px-8"
        nativeButton={false}
        render={<Link href="/appointment" />}
      >
        Book a Consultation
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </motion.div>
  );
}

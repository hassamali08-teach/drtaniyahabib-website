"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { categoryPhotos } from "@/lib/data/stock-photos";
import { getCategoryIcon } from "@/lib/data/category-meta";
import { StaggerGroup, StaggerItem } from "@/components/motion/fade-in";
import type { PublicServiceCategory } from "@/lib/db/queries";

const MotionLink = motion.create(Link);

export function ServiceCategoryGrid({
  serviceCategories,
}: {
  serviceCategories: PublicServiceCategory[];
}) {
  return (
    <StaggerGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {serviceCategories.map((category) => {
        const Icon = getCategoryIcon(category.slug);
        const photo = categoryPhotos[category.slug];
        const preview = category.services.slice(0, 4);
        return (
          <StaggerItem key={category.slug}>
            <MotionLink
              href={`/services/${category.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10 sm:flex-row"
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <motion.div
                className="relative h-48 w-full shrink-0 overflow-hidden sm:h-auto sm:w-2/5"
                whileHover="hover"
              >
                {photo && (
                  <motion.div
                    variants={{ hover: { scale: 1.12 } }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={photo.url}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 640px) 240px, 100vw"
                      className="object-cover"
                    />
                  </motion.div>
                )}
                <div className="absolute bottom-3 left-3 flex size-11 items-center justify-center rounded-xl bg-card/95 shadow-sm backdrop-blur-sm sm:hidden">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                </div>
              </motion.div>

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
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import type { PublicService } from "@/lib/db/queries";

function formatPrice(price: number) {
  return `Rs ${price.toLocaleString("en-US")}`;
}

/**
 * One treatment on a category page. The price appears only when the practice
 * has public prices switched on; otherwise the card points to a consultation.
 */
export function TreatmentCard({
  service,
  index,
  showPrice = false,
}: {
  service: PublicService;
  index: number;
  showPrice?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10"
    >
      <span
        aria-hidden="true"
        className="absolute right-5 top-4 font-heading text-4xl font-semibold leading-none text-primary/[0.12] transition-colors group-hover:text-primary/25"
      >
        {String(index).padStart(2, "0")}
      </span>

      <h3 className="relative pr-14 font-heading text-lg font-semibold text-foreground">
        {service.name}
      </h3>
      <p className="relative mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {service.description}
      </p>

      <div className="relative mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
        {showPrice ? (
          <p className="text-sm">
            {service.price != null ? (
              <>
                <span className="font-semibold text-foreground">{formatPrice(service.price)}</span>
                {service.priceNote && (
                  <span className="ml-1 text-xs text-muted-foreground">{service.priceNote}</span>
                )}
              </>
            ) : (
              <span className="text-muted-foreground">Price on consultation</span>
            )}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Tailored at consultation</p>
        )}
        <Link
          href={`/appointment?service=${encodeURIComponent(service.slug)}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Book
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.div>
  );
}

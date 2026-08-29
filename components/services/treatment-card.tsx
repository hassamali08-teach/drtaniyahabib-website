"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import type { Service } from "@/lib/data/services";

export function TreatmentCard({ service }: { service: Service }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg"
    >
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
    </motion.div>
  );
}

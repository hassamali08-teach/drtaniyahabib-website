"use client";

import { motion } from "framer-motion";
import { Sparkle } from "lucide-react";

const items = [
  "Physician-Led Care",
  "Face",
  "Skin",
  "Lips",
  "Body & Wellness",
  "Brows & Lashes",
  "Dental",
  "Hair Restoration",
  "Facial Profiling",
  "Modern Techniques",
];

function TickerContent() {
  return (
    <div className="flex shrink-0 items-center">
      {items.map((item) => (
        <span key={item} className="flex items-center">
          <span className="mx-6 text-sm font-medium tracking-wide whitespace-nowrap sm:text-base">
            {item}
          </span>
          <Sparkle className="size-3.5 shrink-0 text-primary-foreground/50" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
}

/** Continuously scrolling brand ticker — a signature premium-clinic touch. */
export function MarqueeTicker() {
  return (
    <div className="overflow-hidden border-y border-primary/20 bg-primary py-3 text-primary-foreground">
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        <TickerContent />
        <TickerContent />
      </motion.div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";

/**
 * PLACEHOLDER CONTENT — generic, non-specific quotes for preview purposes
 * only. Deliberately avoid naming any procedure outcome, medical condition,
 * or result (e.g. no "cured my acne", no before/after claims) to prevent
 * implying an unverified medical result. Initials-only, no fabricated
 * photos or full names, no real patients depicted.
 * TODO: replace with real, consented patient testimonials before launch.
 */
const testimonials = [
  {
    quote:
      "The consultation felt unhurried and honest — I finally understood what treatment actually made sense for me instead of being sold the most expensive option.",
    initials: "S.A.",
    context: "Face treatment patient",
  },
  {
    quote:
      "Having dental and skin care available at the same clinic saved me so much time, and the team explained every step before starting.",
    initials: "R.K.",
    context: "Dental patient",
  },
  {
    quote:
      "Clean, professional, and genuinely caring staff. I felt comfortable asking questions and never felt rushed.",
    initials: "F.M.",
    context: "Body treatment patient",
  },
];

export function Testimonials() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Patient Experiences
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          What patients say
        </h2>
      </FadeIn>

      <StaggerGroup className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
        {testimonials.map((t) => (
          <StaggerItem key={t.initials}>
            <motion.figure
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg"
            >
              <Quote className="size-6 text-gold" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-accent text-xs font-medium text-accent-foreground">
                    {t.initials}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">{t.context}</span>
              </figcaption>
            </motion.figure>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}

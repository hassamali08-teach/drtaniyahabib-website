"use client";

import { motion } from "framer-motion";
import {
  Armchair,
  Award,
  HeartHandshake,
  LayoutGrid,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";

const reasons = [
  {
    icon: Stethoscope,
    title: "Physician-Led Care",
    description:
      "Every treatment plan is designed and overseen by Dr. Taniya Habib, combining dental and aesthetic expertise under one roof.",
  },
  {
    icon: Sparkles,
    title: "Modern Techniques",
    description:
      "From HIFU and RF microneedling to zirconia crowns, the clinic uses current, evidence-based technology and methods.",
  },
  {
    icon: HeartHandshake,
    title: "Personalized Plans",
    description:
      "No two patients are alike — every consultation starts with your goals, skin, and comfort in mind.",
  },
  {
    icon: Award,
    title: "Trusted, Attentive Service",
    description:
      "A calm, welcoming clinic environment focused on safety, hygiene, and a genuinely attentive patient experience.",
  },
  {
    icon: LayoutGrid,
    title: "All Specialties, One Roof",
    description:
      "Face, body, dental, hair, and skin care together — no need to coordinate between multiple clinics for related treatments.",
  },
  {
    icon: Armchair,
    title: "Calm, Welcoming Environment",
    description:
      "A clean, comfortable space designed to make every visit feel easy — not clinical, cold, or rushed.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Why Choose Us
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          What makes the experience different
        </h2>
      </FadeIn>

      <StaggerGroup className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reasons.map((reason) => (
          <StaggerItem key={reason.title}>
            <motion.div
              whileHover={{ y: -6, scale: 1.03 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg"
            >
              <motion.div
                whileHover={{ rotate: -8, scale: 1.15 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="inline-flex size-11 items-center justify-center rounded-xl bg-accent"
              >
                <reason.icon className="size-5 text-accent-foreground" aria-hidden="true" />
              </motion.div>
              <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                {reason.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {reason.description}
              </p>
            </motion.div>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}

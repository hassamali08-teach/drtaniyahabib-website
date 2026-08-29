"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Award, HeartHandshake, Sparkles, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MotionPress } from "@/components/motion/motion-press";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";

const pillars = [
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
];

export function WhyDoctor() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const blobY = useTransform(scrollYProgress, [0, 1], [-60, 60]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-secondary/40">
      <motion.div
        style={{ y: blobY }}
        className="pointer-events-none absolute -right-24 top-1/4 -z-10 size-[420px] rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          <FadeIn>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Why Dr. Taniya
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Aesthetic and dental expertise, guided by one philosophy
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              Dr. Taniya Habib built this clinic around a simple idea: care
              should feel personal. Whether you're here for a dental checkup
              or a full face rejuvenation plan, every visit starts with a
              real conversation about what you want — and an honest plan for
              getting there.
            </p>
            <MotionPress className="mt-7">
              <Button
                variant="outline"
                className="cursor-pointer rounded-full px-7"
                nativeButton={false}
                render={<Link href="/doctors" />}
              >
                Meet the Team
              </Button>
            </MotionPress>
          </FadeIn>

          <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {pillars.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="h-full rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg"
                >
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.15 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    className="inline-block"
                  >
                    <pillar.icon className="size-5 text-primary" aria-hidden="true" />
                  </motion.div>
                  <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pillar.description}
                  </p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "@/components/motion/fade-in";
import { MotionPress } from "@/components/motion/motion-press";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";
import type { Doctor } from "@/lib/data/doctors";

const EASE = [0.22, 1, 0.36, 1] as const;

function initials(name: string) {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function DoctorProfile({
  doctor,
  reverse = false,
}: {
  doctor: Doctor;
  reverse?: boolean;
}) {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <BotanicalSprig
        flip={reverse}
        className={`pointer-events-none absolute top-0 -z-10 hidden h-64 w-36 text-primary/20 lg:block ${
          reverse ? "-right-6" : "-left-6"
        }`}
      />

      <div
        className={`mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8 ${
          reverse ? "lg:[&>*:first-child]:order-2" : ""
        }`}
      >
        {/* Placeholder avatar — no real photo available yet; a stylized
            monogram card stands in until the client provides one. */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: reverse ? 4 : -4 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-accent via-secondary to-accent shadow-lg"
        >
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-heading text-6xl font-semibold text-primary/50">
              {initials(doctor.name)}
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-card/90 px-4 py-2 text-center text-xs text-muted-foreground backdrop-blur-sm">
            Photo coming soon
          </div>
        </motion.div>

        <FadeIn>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {doctor.name}
          </h2>
          <p className="mt-2 text-base font-medium text-primary">{doctor.title}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {doctor.specialties.map((s) => (
              <Badge key={s} variant="secondary" className="rounded-full">
                {s}
              </Badge>
            ))}
          </div>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            {doctor.bio.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {doctor.signature && doctor.signature.length > 0 && (
            <div className="mt-7 rounded-2xl border border-border bg-card p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                The Dr. Taniya signature
              </p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {doctor.signature.map((item) => (
                  <div key={item.term}>
                    <dt className="font-heading text-base font-medium text-foreground">
                      {item.term}
                    </dt>
                    <dd className="text-sm text-muted-foreground">{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {doctor.closing && (
            <p className="mt-6 border-l-2 border-primary/40 pl-4 text-base italic leading-relaxed text-foreground">
              {doctor.closing}
            </p>
          )}

          <MotionPress className="mt-7">
            <Button
              className="cursor-pointer rounded-full px-7"
              nativeButton={false}
              render={<Link href="/appointment" />}
            >
              Book with {doctor.name.replace(/^Dr\.?\s*/i, "Dr. ")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </MotionPress>
        </FadeIn>
      </div>
    </section>
  );
}

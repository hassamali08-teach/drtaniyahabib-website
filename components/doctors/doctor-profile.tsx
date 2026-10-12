"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "@/components/motion/fade-in";
import { MotionPress } from "@/components/motion/motion-press";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";
import type { Doctor } from "@/lib/data/doctors";
import { doctorPhotos } from "@/lib/data/doctors";

const EASE = [0.22, 1, 0.36, 1] as const;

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
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: reverse ? 4 : -4 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border-4 border-card bg-secondary shadow-xl"
        >
          <Image
            src={doctorPhotos[doctor.slug].src}
            alt={doctorPhotos[doctor.slug].alt}
            fill
            sizes="(min-width: 1024px) 384px, 90vw"
            className="object-cover object-top"
            priority
          />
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

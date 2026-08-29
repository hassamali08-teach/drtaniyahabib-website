"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { categoryPhotos } from "@/lib/data/stock-photos";
import { FadeIn } from "@/components/motion/fade-in";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Story() {
  const primary = categoryPhotos.dental;
  const secondary = categoryPhotos.body;

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <BotanicalSprig className="pointer-events-none absolute -left-6 top-0 -z-10 hidden h-64 w-36 text-primary/20 lg:block" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <FadeIn>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Our Story
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Care that starts with a real conversation
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              Dr. Taniya Habib built this clinic around a simple idea: care
              should feel personal. What started as a belief in bringing
              dental and aesthetic care together under one calm, welcoming
              space has grown into a practice covering face, body, dental,
              hair, and skin — five specialties, one dedicated team.
            </p>
            <p>
              Every treatment plan begins the same way: a real conversation.
              Not a sales pitch, not a rushed diagnosis — time to understand
              what you actually want, what's realistic, and what will
              genuinely work for you. That's the philosophy the entire
              clinic is built around, from your first consultation to your
              last follow-up visit.
            </p>
            <p>
              We believe good aesthetic and dental care isn't about chasing
              trends — it's about combining modern, evidence-based
              techniques with genuine attentiveness. Whether you're here for
              routine dental care or a complete face rejuvenation plan,
              you'll be treated with the same level of honesty and care.
            </p>
          </div>
        </FadeIn>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.88, rotate: -8 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -4 }}
            viewport={{ once: true, amount: 0.4 }}
            whileHover={{ rotate: 0, scale: 1.03 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute left-0 top-2 w-[70%] overflow-hidden rounded-3xl border-4 border-card shadow-xl"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="relative aspect-[3/4]"
            >
              {primary && (
                <Image
                  src={primary.url}
                  alt={primary.alt}
                  fill
                  sizes="340px"
                  className="object-cover"
                />
              )}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.88, rotate: 10 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 6 }}
            viewport={{ once: true, amount: 0.4 }}
            whileHover={{ rotate: 0, scale: 1.05 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
            className="absolute bottom-0 right-0 w-[58%] overflow-hidden rounded-3xl border-4 border-card shadow-xl"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="relative aspect-square"
            >
              {secondary && (
                <Image
                  src={secondary.url}
                  alt={secondary.alt}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MotionPress } from "@/components/motion/motion-press";
import { FadeIn } from "@/components/motion/fade-in";
import { siteConfig } from "@/lib/site-config";

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            aria-hidden="true"
          >
            <motion.div
              animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-16 -right-10 h-64 w-64 rounded-full bg-white blur-3xl"
            />
            <motion.div
              animate={{ x: [0, -18, 0], y: [0, 12, 0] }}
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-gold blur-3xl"
            />
          </div>

          <div className="relative">
            <h2 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight text-primary-foreground sm:text-4xl">
              Ready to start your treatment journey?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              Book a consultation with Dr. Taniya Habib and get a treatment
              plan built around you.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <MotionPress>
                <Button
                  size="lg"
                  variant="secondary"
                  className="cursor-pointer rounded-full px-8"
                  nativeButton={false}
                  render={<Link href="/appointment" />}
                >
                  Book an Appointment
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </MotionPress>
              <MotionPress>
                <Button
                  size="lg"
                  variant="outline"
                  className="cursor-pointer rounded-full border-primary-foreground/30 bg-transparent px-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  nativeButton={false}
                  render={
                    <a
                      href={siteConfig.whatsappHref}
                      target="_blank"
                      rel="noreferrer noopener"
                    />
                  }
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Chat on WhatsApp
                </Button>
              </MotionPress>
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}

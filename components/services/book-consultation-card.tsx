"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion/fade-in";
import { cn } from "@/lib/utils";

export function BookConsultationCard({ className }: { className?: string }) {
  return (
    <FadeIn
      className={cn(
        "flex flex-col items-center gap-4 rounded-3xl border border-dashed border-primary/40 bg-accent/40 p-8 text-center sm:p-10",
        className
      )}
    >
      <h2 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
        Not sure which treatment is right for you?
      </h2>
      <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
        Book a consultation and Dr. Taniya will recommend a plan based on
        your goals, skin, and comfort.
      </p>
      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="mt-2">
        <Button
          size="lg"
          className="cursor-pointer rounded-full px-8"
          nativeButton={false}
          render={<Link href="/appointment" />}
        >
          Book a Consultation
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </motion.div>
    </FadeIn>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowRight, ChevronDown, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MotionPress } from "@/components/motion/motion-press";
import { AuroraBlob } from "@/components/motion/aurora-blob";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";
import { RotatingBadge } from "@/components/home/rotating-badge";
import { siteConfig } from "@/lib/site-config";
import { doctorPortrait, clinicReception } from "@/lib/data/clinic-photos";

const EASE = [0.22, 1, 0.36, 1] as const;

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 34, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: EASE },
  },
};

export function Hero() {
  // Cursor-reactive parallax for the decorative background layer — pure
  // mouse-move devices only; falls back gracefully (rest position) on touch.
  const mvX = useMotionValue(0);
  const mvY = useMotionValue(0);
  const springX = useSpring(mvX, { stiffness: 60, damping: 20, mass: 0.6 });
  const springY = useSpring(mvY, { stiffness: 60, damping: 20, mass: 0.6 });
  const blobX = useTransform(springX, [-1, 1], [-24, 24]);
  const blobY = useTransform(springY, [-1, 1], [-18, 18]);
  const cardX = useTransform(springX, [-1, 1], [10, -10]);
  const cardY = useTransform(springY, [-1, 1], [8, -8]);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mvX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    mvY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  }

  const face = doctorPortrait;
  const skin = clinicReception;

  return (
    <section
      onPointerMove={handlePointerMove}
      className="relative flex min-h-screen w-full items-center overflow-hidden py-28"
    >
      {/* Decorative background: morphing aurora blobs + dot grid + botanical sprigs */}
      <motion.div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ x: blobX, y: blobY }}
        aria-hidden="true"
      >
        <AuroraBlob
          gradient="from-primary/30 via-primary/10 to-transparent"
          duration={17}
          className="-right-24 -top-20 size-[420px]"
        />
        <AuroraBlob
          gradient="from-gold/35 via-gold/10 to-transparent"
          duration={14}
          delay={1}
          className="-left-16 top-1/3 size-[300px]"
        />
        <AuroraBlob
          gradient="from-primary/20 via-transparent to-transparent"
          duration={20}
          delay={0.5}
          className="bottom-[-10%] left-1/4 size-[260px]"
        />
      </motion.div>

      <svg
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-40"
        aria-hidden="true"
      >
        <defs>
          <pattern id="hero-dots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.5" className="fill-border" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-dots)" />
      </svg>

      <BotanicalSprig className="pointer-events-none absolute -left-4 top-8 -z-10 h-56 w-32 text-primary/25 sm:h-72 sm:w-40" />
      <BotanicalSprig
        flip
        className="pointer-events-none absolute -right-2 bottom-0 -z-10 hidden h-64 w-36 text-gold/35 lg:block"
      />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-16 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
        <div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <RotatingBadge className="size-24 sm:size-28" />
          </motion.div>

          <h1 className="mt-7 text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-[4.25rem] lg:leading-[1.05]">
            <motion.span
              initial="hidden"
              animate="visible"
              variants={lineVariants}
              className="block"
            >
              Changing lives.
            </motion.span>
            <motion.span
              initial="hidden"
              animate="visible"
              variants={lineVariants}
              transition={{ delay: 0.15 }}
              className="block text-gold"
            >
              Improving looks.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
            className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Dr. Taniya Habib brings face, skin, lips, body, dental, and hair care
            together under one roof — modern techniques, a gentle approach,
            and treatment plans built around you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.62 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <MotionPress>
              <Button
                size="lg"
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
                className="cursor-pointer rounded-full px-8"
                nativeButton={false}
                render={
                  <a href={siteConfig.whatsappHref} target="_blank" rel="noreferrer noopener" />
                }
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Chat on WhatsApp
              </Button>
            </MotionPress>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.85 }}
            className="mt-8 text-sm text-muted-foreground"
          >
            5 specialties &nbsp;·&nbsp; 41+ treatments &nbsp;·&nbsp; physician-led
          </motion.p>
        </div>

        {/* Photo collage — replaces a single full-bleed background photo */}
        <motion.div
          style={{ x: cardX, y: cardY }}
          className="relative mx-auto hidden aspect-[4/5] w-full max-w-sm sm:block"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            whileHover={{ rotate: 0, scale: 1.03 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
            className="absolute left-0 top-4 w-[72%] overflow-hidden rounded-3xl border-4 border-card shadow-xl"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="relative aspect-[3/4]"
            >
              {face && (
                <Image
                  src={face.src}
                  alt={face.alt}
                  fill
                  sizes="360px"
                  className="object-cover"
                  priority
                />
              )}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotate: 12 }}
            animate={{ opacity: 1, scale: 1, rotate: 8 }}
            whileHover={{ rotate: 0, scale: 1.05 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.55 }}
            className="absolute bottom-0 right-0 w-[58%] overflow-hidden rounded-3xl border-4 border-card shadow-xl"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="relative aspect-square"
            >
              {skin && (
                <Image
                  src={skin.src}
                  alt={skin.alt}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1 }}
        className="absolute inset-x-0 bottom-6 z-10 flex justify-center"
        aria-hidden="true"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="flex size-9 items-center justify-center rounded-full border border-border bg-card/80 shadow-sm backdrop-blur-sm"
        >
          <ChevronDown className="size-4 text-muted-foreground" />
        </motion.div>
      </motion.div>
    </section>
  );
}

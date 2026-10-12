"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { FadeIn } from "@/components/motion/fade-in";
import type { ClinicPhoto } from "@/lib/data/clinic-photos";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The practice's own photographs as a slider: same-size frames that start on
 * the page margin, scroll sideways by swipe or with the arrows, and snap to
 * each frame. The arrows and the peeking last frame tell people it moves.
 */
export function ClinicGallery({
  photos,
  eyebrow = "Inside the clinic",
  title = "A calm, considered space",
  intro,
}: {
  photos: ClinicPhoto[];
  eyebrow?: string;
  title?: string;
  intro?: string;
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = React.useState(true);
  const [atEnd, setAtEnd] = React.useState(false);

  const updateEdges = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    updateEdges();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges]);

  function slide(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const frame = el.querySelector<HTMLElement>("figure");
    const step = frame ? frame.offsetWidth + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step * 2, behavior: "smooth" });
  }

  return (
    <section className="overflow-hidden py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <FadeIn className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              {eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h2>
            {intro && (
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {intro}
              </p>
            )}
          </FadeIn>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <ArrowButton direction="prev" disabled={atStart} onClick={() => slide(-1)} />
            <ArrowButton direction="next" disabled={atEnd} onClick={() => slide(1)} />
          </div>
        </div>
      </div>

      {/* The track is full-bleed so frames can run off the right edge, but
          its padding matches the container so the first frame starts on the
          page margin. */}
      <div
        ref={trackRef}
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo, i) => (
          <motion.figure
            key={photo.src}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE, delay: Math.min(i * 0.07, 0.35) }}
            className="group relative aspect-[3/4] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl border-4 border-card bg-secondary shadow-md sm:w-[280px]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="280px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </motion.figure>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 sm:hidden">
        <ArrowButton direction="prev" disabled={atStart} onClick={() => slide(-1)} />
        <ArrowButton direction="next" disabled={atEnd} onClick={() => slide(1)} />
      </div>
    </section>
  );
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Previous photos" : "More photos"}
      className={cn(
        "grid size-11 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:border-primary hover:text-primary",
        "disabled:cursor-default disabled:opacity-35 disabled:hover:border-border disabled:hover:text-foreground"
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}

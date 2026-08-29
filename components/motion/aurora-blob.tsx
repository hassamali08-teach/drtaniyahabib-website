"use client";

import { motion } from "framer-motion";

const SHAPES = [
  "60% 40% 30% 70% / 60% 30% 70% 40%",
  "30% 60% 70% 40% / 50% 60% 30% 60%",
  "70% 30% 40% 60% / 40% 70% 30% 60%",
  "60% 40% 30% 70% / 60% 30% 70% 40%",
];

/** A slowly morphing organic gradient blob — continuous shape, position,
 * and rotation drift for a rich, alive background instead of a static
 * flat gradient. */
export function AuroraBlob({
  className,
  gradient,
  duration = 16,
  delay = 0,
}: {
  className?: string;
  gradient: string;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      className={`absolute blur-3xl bg-gradient-to-br ${gradient} ${className ?? ""}`}
      animate={{
        borderRadius: SHAPES,
        x: [0, 24, -16, 0],
        y: [0, -20, 16, 0],
        rotate: [0, 8, -6, 0],
      }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

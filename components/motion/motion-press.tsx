"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Wraps an interactive element (typically a Button) with spring-based
 * hover/press feedback — a genuine physics-driven micro-interaction layer
 * on top of the element's own CSS states. Respects reduced-motion globally
 * via the app-level MotionConfig.
 */
export function MotionPress({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      style={{ display: "inline-block" }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.div>
  );
}

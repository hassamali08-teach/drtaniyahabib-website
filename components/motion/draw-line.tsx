"use client";

import { motion } from "framer-motion";

/**
 * A thin ornamental line that draws itself in as it scrolls into view —
 * inspired by the "premium-svg-draw" accent pattern seen on high-end
 * aesthetic clinic sites. Purely decorative (aria-hidden).
 */
export function DrawLine({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 40"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M0,20 C100,40 200,0 300,20 C400,40 500,0 600,20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

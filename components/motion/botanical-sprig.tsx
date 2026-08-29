"use client";

import { motion } from "framer-motion";

/** A simple hand-drawn olive-branch line sprig — echoes the botanical
 * illustration accents used on Dr. Taniya's real Instagram graphics.
 * Draws itself in, then sways gently forever. */
export function BotanicalSprig({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <motion.svg
      viewBox="0 0 120 200"
      fill="none"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
      animate={{ rotate: [0, 2.5, 0, -2.5, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
    >
      <motion.path
        d="M60 195 C58 150 62 110 55 70 C50 40 40 20 60 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      {[
        { cx: 52, cy: 60, rx: 16, ry: 8, rotate: -30 },
        { cx: 62, cy: 90, rx: 18, ry: 9, rotate: 25 },
        { cx: 50, cy: 120, rx: 17, ry: 8.5, rotate: -20 },
        { cx: 60, cy: 150, rx: 16, ry: 8, rotate: 20 },
      ].map((leaf, i) => (
        <motion.ellipse
          key={i}
          cx={leaf.cx}
          cy={leaf.cy}
          rx={leaf.rx}
          ry={leaf.ry}
          transform={`rotate(${leaf.rotate} ${leaf.cx} ${leaf.cy})`}
          stroke="currentColor"
          strokeWidth="1.25"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
    </motion.svg>
  );
}

"use client";

import { motion } from "framer-motion";
import { LogoMark } from "@/components/logo-mark";

const LABEL = "PHYSICIAN-LED  •  AESTHETIC & DENTAL CARE  •  ";

/**
 * A slowly spinning circular "seal" — text orbiting a static center
 * monogram. A distinctive, on-brand Framer Motion showcase piece rather
 * than a generic badge pill.
 */
export function RotatingBadge({ className }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className ?? ""}`}>
      <motion.svg
        viewBox="0 0 200 200"
        className="h-full w-full text-primary/70"
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path
            id="badge-circle"
            d="M 100,100 m -84,0 a 84,84 0 1,1 168,0 a 84,84 0 1,1 -168,0"
          />
        </defs>
        <text fontSize="10.5" letterSpacing="1.5" fill="currentColor">
          <textPath href="#badge-circle">{LABEL.repeat(2)}</textPath>
        </text>
      </motion.svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <LogoMark className="size-11 border-primary/40 text-base" />
      </div>
    </div>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";

// A soft band of light that glides across the card every few seconds.
// Only transform is animated, so it stays smooth; skipped for reduced motion.
export default function TierShimmer() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 w-2/5"
      style={{
        background:
          "linear-gradient(90deg, transparent, rgba(255,255,255,0.09) 50%, transparent)",
        skewX: -18,
        willChange: "transform",
      }}
      initial={{ x: "-160%" }}
      animate={{ x: "330%" }}
      transition={{
        duration: 3.2,
        ease: [0.45, 0, 0.25, 1],
        repeat: Infinity,
        repeatDelay: 3.5,
      }}
    />
  );
}

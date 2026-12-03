"use client";

import { motion, useReducedMotion } from "motion/react";

const orbs = [
  {
    className: "-top-24 -left-20 h-72 w-72 bg-blue-500/25 dark:bg-blue-500/30",
    animate: { x: [0, 40, -10, 0], y: [0, 30, 60, 0] },
    duration: 26,
  },
  {
    className: "top-1/3 -right-24 h-80 w-80 bg-cyan-400/20 dark:bg-cyan-400/20",
    animate: { x: [0, -50, -10, 0], y: [0, 40, -20, 0] },
    duration: 32,
  },
  {
    className: "-bottom-28 left-1/4 h-72 w-72 bg-emerald-400/15 dark:bg-emerald-400/15",
    animate: { x: [0, 30, -30, 0], y: [0, -40, -10, 0] },
    duration: 29,
  },
];

// Soft, slowly drifting colour orbs that sit behind the glass surfaces.
// Decorative only: hidden from assistive tech and never intercepts input.
export function AmbientBackground() {
  const reduceMotion = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {orbs.map((orb) => (
        <motion.div
          key={orb.className}
          className={`absolute rounded-full blur-3xl ${orb.className}`}
          animate={reduceMotion ? undefined : orb.animate}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

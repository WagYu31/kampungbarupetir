"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE_CINEMATIC } from "@/components/ui/motion-primitives";

export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = Boolean(useReducedMotion());

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#0a241e] via-[#c4551a] to-[#d4b06a]"
      />
      <motion.div
        initial={{ opacity: 0.94, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.44, ease: EASE_CINEMATIC }}
      >
        {children}
      </motion.div>
    </div>
  );
}

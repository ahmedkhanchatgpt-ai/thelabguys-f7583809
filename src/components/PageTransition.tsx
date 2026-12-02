import { motion } from "framer-motion";
import { ReactNode } from "react";

/**
 * PageTransition Component
 *
 * Where it runs: Wraps every top-level route inside `src/App.tsx` (<AnimatePresence mode="wait">).
 * How it works:
 *  - Animates purely on compositor-friendly `opacity` and `transform` (`translate3d`).
 *  - Avoids expensive CSS `filter: blur(...)` transitions so route changes stay locked at
 *    60-120 FPS even on mobile GPUs and battery-saver mode.
 */
const pageVariants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  in: {
    opacity: 1,
    y: 0,
  },
  out: {
    opacity: 0,
    y: -10,
  },
};

const pageTransition = {
  type: "tween",
  ease: [0.22, 1, 0.36, 1], // Smooth quint-out deceleration curve
  duration: 0.28,
};

export const PageTransition = ({ children }: { children: ReactNode }) => {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="w-full min-h-screen"
      style={{
        transform: "translate3d(0, 0, 0)",
        willChange: "opacity, transform",
        backfaceVisibility: "hidden",
      }}
    >
      {children}
    </motion.div>
  );
};

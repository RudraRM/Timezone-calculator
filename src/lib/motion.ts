import type { Variants } from 'framer-motion';

/** Parent variant that cascades its children in a gentle wave. */
export const stagger: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 320, damping: 30 },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
};

/** Card entry/exit used by the target-timezone grid. */
export const cardPop: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 340, damping: 28 },
  },
  exit: { opacity: 0, scale: 0.94, transition: { duration: 0.16 } },
};

/** Shared "press" feedback: a quick scale dip that reads as haptic. */
export const tap = { scale: 0.94 };
export const hover = { scale: 1.03 };
export const springy = { type: 'spring' as const, stiffness: 480, damping: 28 };

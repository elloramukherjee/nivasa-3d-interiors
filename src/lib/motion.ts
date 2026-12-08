import type { Transition, Variants } from "framer-motion";

/**
 * Motion tokens — PRD §05.
 *  hover-ease : 600ms cubic-bezier(0.22, 1, 0.36, 1)
 *  scene-cut  : 900ms cubic-bezier(0.16, 1, 0.3, 1)
 * Components must also honour `useReducedMotion()`; see `reveal()` below.
 */
export const ease = {
  hover: [0.22, 1, 0.36, 1],
  scene: [0.16, 1, 0.3, 1],
} as const;

export const transition = {
  hover: { duration: 0.6, ease: ease.hover } satisfies Transition,
  scene: { duration: 0.9, ease: ease.scene } satisfies Transition,
};

/** Scroll / mount reveal. Pass `reduced` from useReducedMotion() to get an opacity-only fade. */
export function reveal(reduced: boolean | null, delay = 0): Variants {
  return {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { ...transition.scene, delay: reduced ? 0 : delay },
    },
  };
}

export const stagger = (each = 0.12): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: each } },
});

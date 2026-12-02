import type { TargetAndTransition, Transition, Variants } from "framer-motion";

type FadeUpVariants = Record<"hidden" | "visible", TargetAndTransition>;

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
} as FadeUpVariants satisfies Variants;

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1 },
} satisfies Variants;

export const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
} satisfies Variants;

export const defaultViewport = { once: true, margin: "-10%" as const };

export const sectionTransition: Transition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1],
};


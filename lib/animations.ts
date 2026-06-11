import type { Transition, Variants } from "framer-motion";

const smoothTransition: Transition = { duration: 0.28, ease: "easeOut" };
const quickTransition: Transition = { duration: 0.2, ease: "easeOut" };

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: smoothTransition
};

export const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: smoothTransition
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.055
    }
  }
};

export const listItem: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: quickTransition },
  exit: { opacity: 0, y: -8, transition: quickTransition }
};

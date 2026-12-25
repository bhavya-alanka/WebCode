export const EASE_FINTECH = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.16,
  base: 0.24,
  smooth: 0.34,
  chart: 0.45,
};

export const pageTransitionVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.smooth, ease: EASE_FINTECH },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: DURATION.fast, ease: EASE_FINTECH },
  },
};

export const staggerContainerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.02,
    },
  },
};

export const cardEntranceVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.smooth, ease: EASE_FINTECH },
  },
};

export const listItemVariants = {
  initial: { opacity: 0, y: 8, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: DURATION.base, ease: EASE_FINTECH },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: DURATION.fast, ease: EASE_FINTECH },
  },
};

export const modalBackdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION.fast, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: DURATION.fast, ease: 'easeIn' } },
};

export const modalPanelVariants = {
  initial: { opacity: 0, scale: 0.96, y: 12 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE_FINTECH },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: { duration: DURATION.fast, ease: 'easeIn' },
  },
};

export const drawerVariants = {
  initial: { x: '-100%' },
  animate: {
    x: 0,
    transition: { duration: DURATION.base, ease: EASE_FINTECH },
  },
  exit: {
    x: '-100%',
    transition: { duration: 0.2, ease: 'easeIn' },
  },
};

export const validationErrorVariants = {
  initial: { opacity: 0, y: -4 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.fast, ease: EASE_FINTECH },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.12, ease: 'easeIn' },
  },
};

export const toastVariants = {
  initial: { opacity: 0, y: 14, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: DURATION.base, ease: EASE_FINTECH },
  },
  exit: {
    opacity: 0,
    x: 24,
    scale: 0.96,
    transition: { duration: DURATION.fast, ease: 'easeIn' },
  },
};

export const CARD_HOVER_PROPS = {
  whileHover: { y: -2, scale: 1.008 },
  transition: { duration: DURATION.fast, ease: EASE_FINTECH },
};

export const BUTTON_PRESS_PROPS = {
  whileHover: { y: -1 },
  whileTap: { scale: 0.98 },
  transition: { duration: 0.12, ease: EASE_FINTECH },
};

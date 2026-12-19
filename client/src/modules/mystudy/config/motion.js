// Shared spring presets & motion variants matching the UI & Animation Spec

export const spring = {
  gentle: { type: 'spring', stiffness: 170, damping: 22, mass: 1 },
  snappy: { type: 'spring', stiffness: 400, damping: 30, mass: 0.9 },
  bouncy: { type: 'spring', stiffness: 300, damping: 15, mass: 0.8 },
  sheet:  { type: 'spring', stiffness: 260, damping: 32, mass: 1 },
};

export const easeApple = [0.32, 0.72, 0, 1];
export const easeOut = [0.16, 1, 0.3, 1];

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: easeApple } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.18, ease: easeApple } },
};

export const listItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: Math.min(i * 0.04, 0.4), duration: 0.32, ease: easeOut },
  }),
};

export const reducedFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

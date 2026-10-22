// Shared motion values for motion/react, matched to the CSS tokens in globals.css
export const motionTokens = {
  spring: {
    smooth: { type: "spring", stiffness: 260, damping: 32, mass: 0.9 },
    morph: { type: "spring", stiffness: 380, damping: 36 },
  },
  ease: {
    standard: [0.22, 1, 0.36, 1],
  },
  duration: {
    standard: 0.25,
    exit: 0.15,
  },
} as const;

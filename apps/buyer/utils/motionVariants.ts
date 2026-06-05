/**
 * WTX Elite Marketplace — Motion System
 * Central animation variants for all search + filter interactions.
 * Philosophy: calm confidence, perceived speed, zero friction.
 */

import type { Variants, Transition } from 'framer-motion';

// ─── Easing Curves ───────────────────────────────────────────────────────────
export const ease = {
  out: [0.0, 0.0, 0.2, 1] as [number, number, number, number],
  inOut: [0.4, 0.0, 0.2, 1] as [number, number, number, number],
  spring: { type: 'spring', stiffness: 380, damping: 30 } as Transition,
  springSmooth: { type: 'spring', stiffness: 260, damping: 28 } as Transition,
} as const;

// ─── Stage 1: Search Bar Activation ──────────────────────────────────────────
export const searchBarVariants: Variants = {
  idle: {
    scale: 0.98,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    transition: { duration: 0.18, ease: ease.out },
  },
  focused: {
    scale: 1,
    boxShadow: '0 4px 20px rgba(24, 59, 89, 0.15)',
    transition: { duration: 0.22, ease: ease.out },
  },
};

// ─── Stage 2: Suggestion Dropdown ────────────────────────────────────────────
export const dropdownVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: 0.12, ease: ease.out },
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.18, ease: ease.out },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.98,
    transition: { duration: 0.12, ease: ease.out },
  },
};

export const suggestionItemVariants: Variants = {
  hidden: { opacity: 0, y: 10, x: 0 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    x: 0,
    transition: {
      delay: i * 0.03,
      duration: 0.16,
      ease: ease.out,
    },
  }),
  exit: { opacity: 0, y: -4, transition: { duration: 0.1 } },
};

// ─── Stage 4: Filter Panel / Drawer ──────────────────────────────────────────
export const filterDrawerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
    transition: { duration: 0.18, ease: ease.out },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: ease.out },
  },
  exit: {
    opacity: 0,
    y: 16,
    transition: { duration: 0.18, ease: ease.out },
  },
};

export const filterOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

// ─── Stage 5: Filter Chip ────────────────────────────────────────────────────
export const chipVariants: Variants = {
  idle: {
    scale: 1,
    transition: { duration: 0.12, ease: ease.out },
  },
  tap: {
    scale: 0.97,
    transition: { duration: 0.08, ease: ease.out },
  },
  selected: {
    scale: 1,
    transition: ease.spring,
  },
};

// ─── Stage 6: Result Card (grid recomposition) ───────────────────────────────
export const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.98,
  },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(i * 0.04, 0.3),
      duration: 0.22,
      ease: ease.out,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.16, ease: ease.out },
  },
};

export const gridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.05,
    },
  },
};

// ─── Table row: staggered entrance ───────────────────────────────────────────
export const tableRowVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.04, 0.24),
      duration: 0.18,
      ease: ease.out,
    },
  }),
};

// ─── Stage 7: Skeleton / Loading ─────────────────────────────────────────────
export const skeletonShimmerDuration = 1.8; // seconds

// ─── Stage 6b: Fluid result recomposition (no page flash) ────────────────────
// Container softens while new data loads — cards reposition beneath the veil.
export const listSoftenVariants: Variants = {
  idle: {
    opacity: 1,
    transition: { duration: 0.16, ease: [0.0, 0.0, 0.2, 1] },
  },
  transitioning: {
    opacity: 0.55,
    transition: { duration: 0.16, ease: [0.0, 0.0, 0.2, 1] },
  },
};

// Individual card exits: fade + slight upward drift (160ms)
export const cardExitVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.22, ease: [0.0, 0.0, 0.2, 1] },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: 0.16, ease: [0.4, 0.0, 1, 1] },
  },
};

// New cards emerge progressively (220ms stagger-aware)
export const cardEnterVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(i * 0.05, 0.28),
      duration: 0.22,
      ease: [0.0, 0.0, 0.2, 1],
    },
  }),
};

// ─── Stage 8: Sorting reorder ─────────────────────────────────────────────────
export const sortTransition: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
  duration: 0.32,
};

// ─── Stage 10: Zero-results / alternative suggestions ────────────────────────
export const zeroResultsVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: ease.out },
  },
};

export const zeroResultItemVariants: Variants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: 0.1 + i * 0.06, duration: 0.22, ease: ease.out },
  }),
};

// ─── Stage 11: Ambient pulse ─────────────────────────────────────────────────
export const ambientPulse: Variants = {
  idle: { opacity: 0.6, scale: 1 },
  pulse: {
    opacity: [0.6, 1, 0.6],
    scale: [1, 1.04, 1],
    transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
  },
};

// ─── Search bar height values ─────────────────────────────────────────────────
export const SEARCH_BAR_HEIGHT = { idle: 48, focused: 60 } as const;

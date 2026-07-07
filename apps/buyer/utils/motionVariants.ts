/**
 * WTX Buyer — Motion System v2
 * Central animation variants for all list/filter/loading/nav interactions.
 * Philosophy: calm confidence, perceived speed, zero friction, premium settling.
 *
 * Easing philosophy:
 *   - premium: Fast start → controlled movement → soft landing (no abrupt stop)
 *   - out:     Standard deceleration for enters
 *   - inOut:   Symmetrical for cross-fades and filter overlays
 *   - exit:    Quick ease-in for exits (user doesn't wait on things leaving)
 */

import type { Variants, Transition } from 'framer-motion';

// ─── Easing Curves ────────────────────────────────────────────────────────────
export const ease = {
  // Standard material-style deceleration
  out: [0.0, 0.0, 0.2, 1] as [number, number, number, number],
  // Symmetrical — for cross-fades, overlays
  inOut: [0.4, 0.0, 0.2, 1] as [number, number, number, number],
  // Premium: fast start → controlled → soft landing (eliminates abrupt stop)
  premium: [0.22, 1, 0.36, 1] as [number, number, number, number],
  // Exit: accelerate away quickly
  exit: [0.4, 0, 1, 1] as [number, number, number, number],
} as const;

// ─── Shared settling transition (used across all "last 15–20%" touch-downs) ──
export const settlingTransition: Transition = {
  duration: 0.38,
  ease: ease.premium,
};

// ─── Navigation → Page transition ────────────────────────────────────────────
// Content area transforms after the nav item is selected.
// Enters from slightly below and right (coming from nav context on the left).
export const pageEnterVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
    scale: 0.995,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.34,
      ease: ease.premium,
      // Title enters first (child 0 gets no extra delay via stagger)
      staggerChildren: 0.06,
      delayChildren: 0,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.998,
    transition: {
      duration: 0.18,
      ease: ease.exit,
    },
  },
};

// ─── Motion hierarchy: staged child reveal ───────────────────────────────────
// Use on direct children of a pageEnterVariants container to get:
//   child 0 = Page Title   → first
//   child 1 = Primary Data → second
//   child 2 = Secondary    → third
//   child 3 = Supporting   → last
export const pageChildVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: settlingTransition,
  },
};

// ─── List container: dims while refetching, stays mounted (no white flash) ───
export const listSoftenVariants: Variants = {
  idle: {
    opacity: 1,
    transition: { duration: 0.22, ease: ease.premium },
  },
  transitioning: {
    opacity: 0.48,
    transition: { duration: 0.18, ease: ease.out },
  },
};

// ─── Skeleton → Content hydration ────────────────────────────────────────────
// Skeleton fades OUT with a slight upward drift; content fades IN from same position.
// This creates a "reveal" feel rather than a hard swap.
export const skeletonExitVariants: Variants = {
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.16, ease: ease.out },
  },
  hidden: {
    opacity: 0,
    y: -4,
    filter: 'blur(1px)',
    transition: { duration: 0.2, ease: ease.exit },
  },
};

export const contentRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 6,
    filter: 'blur(1.5px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.32,
      ease: ease.premium,
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

// ─── Individual card: enter from below, exit upward ──────────────────────────
// Uses premium easing so the card settles softly instead of stopping abruptly.
export const cardExitVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(i * 0.045, 0.26),
      duration: 0.34,
      ease: ease.premium,
    },
  }),
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.985,
    transition: { duration: 0.18, ease: ease.exit },
  },
};

// ─── Filter/search recomposition ─────────────────────────────────────────────
// Rows soften before update; removed rows drift away; new rows enter gracefully.
export const rowSoftenVariants: Variants = {
  idle: {
    opacity: 1,
    transition: { duration: 0.16, ease: ease.out },
  },
  softening: {
    opacity: 0.4,
    transition: { duration: 0.14, ease: ease.out },
  },
};

// Used on individual row-level AnimatePresence children during recomposition
export const recomposeRowVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
    scale: 0.99,
  },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(i * 0.035, 0.2),
      duration: 0.3,
      ease: ease.premium,
    },
  }),
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.99,
    transition: { duration: 0.16, ease: ease.exit },
  },
};

// ─── Zero-results / empty state ───────────────────────────────────────────────
export const zeroResultsVariants: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.36, ease: ease.premium },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.99,
    transition: { duration: 0.16, ease: ease.exit },
  },
};

// ─── Card grid container (stagger children) ───────────────────────────────────
export const gridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

// ─── Individual card in a staggered grid ──────────────────────────────────────
export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(i * 0.045, 0.28),
      duration: 0.34,
      ease: ease.premium,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.18, ease: ease.exit },
  },
};

// ─── Table row: staggered entrance with soft landing ──────────────────────────
export const tableRowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.04, 0.22),
      duration: 0.3,
      ease: ease.premium,
    },
  }),
  exit: {
    opacity: 0,
    y: -5,
    transition: { duration: 0.14, ease: ease.exit },
  },
};

// ─── Filter overlay / drawer ──────────────────────────────────────────────────
export const filterOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22, ease: ease.out } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: ease.exit } },
};

export const filterDrawerVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.34, ease: ease.premium },
  },
  exit: {
    opacity: 0,
    y: 18,
    scale: 0.99,
    transition: { duration: 0.2, ease: ease.exit },
  },
};

// ─── Pagination fade-in ────────────────────────────────────────────────────────
export const paginationVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: 0.12, ease: ease.premium },
  },
  exit: { opacity: 0, transition: { duration: 0.14, ease: ease.exit } },
};

// ─── Summary / stat card: resolves from skeleton to real value ────────────────
export const statCardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.06, 0.24),
      duration: 0.32,
      ease: ease.premium,
    },
  }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Search-bar micro-interaction variants (Buyer AI search + suggestion dropdown +
// filter chips). These have no Seller equivalent because Seller has no such
// search surface; they are retained so the Buyer search experience keeps its
// existing behavior while all shared list/filter variants above match Seller v2.
// ─────────────────────────────────────────────────────────────────────────────

// Search Bar activation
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

// Suggestion dropdown container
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

// Individual suggestion item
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

// Filter chip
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
    transition: { type: 'spring', stiffness: 380, damping: 30 },
  },
};

// Zero-results alternative suggestion item
export const zeroResultItemVariants: Variants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: 0.1 + i * 0.06, duration: 0.22, ease: ease.out },
  }),
};

// Skeleton shimmer duration (seconds)
export const skeletonShimmerDuration = 1.8;

// Search bar height values
export const SEARCH_BAR_HEIGHT = { idle: 48, focused: 60 } as const;

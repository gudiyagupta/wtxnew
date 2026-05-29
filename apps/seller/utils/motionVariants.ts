/**
 * WTX Seller — Motion System
 * Central animation variants for all list/filter/loading interactions.
 * Philosophy: calm confidence, perceived speed, zero friction.
 */

import type { Variants, Transition } from 'framer-motion';

// ─── Easing Curves ───────────────────────────────────────────────────────────
export const ease = {
  out: [0.0, 0.0, 0.2, 1] as [number, number, number, number],
  inOut: [0.4, 0.0, 0.2, 1] as [number, number, number, number],
} as const;

// ─── List container: dims while refetching, stays mounted (no white flash) ──
export const listSoftenVariants: Variants = {
  idle: {
    opacity: 1,
    transition: { duration: 0.16, ease: ease.out },
  },
  transitioning: {
    opacity: 0.55,
    transition: { duration: 0.16, ease: ease.out },
  },
};

// ─── Individual card: enter from below, exit upward ──────────────────────────
export const cardExitVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(i * 0.05, 0.28),
      duration: 0.22,
      ease: ease.out,
    },
  }),
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: 0.16, ease: [0.4, 0.0, 1, 1] },
  },
};

// ─── Zero-results / empty state ──────────────────────────────────────────────
export const zeroResultsVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: ease.out },
  },
};

// ─── Card grid container (stagger children) ──────────────────────────────────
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

// ─── Individual card in a staggered grid ─────────────────────────────────────
export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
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

// ─── Filter overlay / drawer ─────────────────────────────────────────────────
export const filterOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

export const filterDrawerVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: ease.out } },
  exit: { opacity: 0, y: 16, transition: { duration: 0.18, ease: ease.out } },
};

// ─── Pagination fade-in ───────────────────────────────────────────────────────
export const paginationVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

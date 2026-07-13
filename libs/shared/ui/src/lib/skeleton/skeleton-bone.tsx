import type { CSSProperties } from 'react';

import styles from './skeleton-bone.module.css';

export interface SkeletonBoneProps {
  width?: number | string;
  height?: number | string;
  /** Border radius. Ignored when `circle` is true. */
  radius?: number | string;
  /** Render a perfect circle (uses `width` for both dimensions if `height` is omitted). */
  circle?: boolean;
  className?: string;
  style?: CSSProperties;
}

const toCssSize = (value: number | string | undefined): string | undefined => {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
};

/**
 * A single shimmer placeholder block. Compose these to mirror real content
 * layouts (see the *CardSkeleton components). Shimmer is CSS-only and respects
 * `prefers-reduced-motion`.
 */
export const SkeletonBone = ({
  width,
  height,
  radius = 8,
  circle = false,
  className,
  style,
}: SkeletonBoneProps) => {
  const resolvedWidth = toCssSize(width);

  return (
    <span
      aria-hidden="true"
      className={[styles.bone, className].filter(Boolean).join(' ')}
      style={{
        width: resolvedWidth,
        height: circle ? resolvedWidth : toCssSize(height),
        borderRadius: circle ? '50%' : toCssSize(radius),
        ...style,
      }}
    />
  );
};

export default SkeletonBone;

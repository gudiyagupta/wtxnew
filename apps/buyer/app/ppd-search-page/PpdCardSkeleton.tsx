'use client';

import React from 'react';
import styles from './PpdCardSkeleton.module.css';

const SkeletonBlock: React.FC<{ className: string }> = ({ className }) => (
  <div className={`${styles.skeletonBase} ${className}`} />
);

/** Single service row skeleton matching serviceItem layout */
const ServiceRowSkeleton: React.FC = () => (
  <div className={styles.skeletonServiceItem}>
    <SkeletonBlock className={styles.skeletonServiceThumb} />
    <div className={styles.skeletonServiceBody}>
      <SkeletonBlock className={styles.skeletonServiceTitle} />
      <SkeletonBlock className={styles.skeletonServiceDesc1} />
      <SkeletonBlock className={styles.skeletonServiceDesc2} />
    </div>
    {/* Right-hand products column: 'Products' label + two tag pills */}
    <div className={styles.skeletonServiceTags}>
      <SkeletonBlock className={styles.skeletonTagsLabel} />
      <div className={styles.skeletonTagRow}>
        <SkeletonBlock className={styles.skeletonTag} />
        <SkeletonBlock className={styles.skeletonTagSmall} />
      </div>
    </div>
  </div>
);

/** Full PPD card skeleton matching ppdCard structure */
const PpdCardSkeleton: React.FC = () => (
  <div className={styles.skeletonCard}>
    {/* Header: logo + name row (name / rating pill / reviews) + chip row + chat button */}
    <div className={styles.skeletonHeader}>
      <div className={styles.skeletonMeta}>
        <SkeletonBlock className={styles.skeletonLogo} />
        <div className={styles.skeletonDetails}>
          <div className={styles.skeletonTitleRow}>
            <SkeletonBlock className={styles.skeletonName} />
            <SkeletonBlock className={styles.skeletonRating} />
            <SkeletonBlock className={styles.skeletonReviews} />
          </div>
          <div className={styles.skeletonChipRow}>
            <SkeletonBlock className={styles.skeletonChip} />
            <SkeletonBlock className={styles.skeletonChipWide} />
          </div>
        </div>
      </div>
      <SkeletonBlock className={styles.skeletonChatBtn} />
    </div>

    {/* Service rows */}
    <div className={styles.skeletonServiceList}>
      <ServiceRowSkeleton />
      <ServiceRowSkeleton />
      <ServiceRowSkeleton />
    </div>
  </div>
);

/** Renders multiple PPD skeleton cards as a loading placeholder */
export const PpdCardSkeletonList: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <PpdCardSkeleton key={i} />
    ))}
  </>
);

export default PpdCardSkeleton;

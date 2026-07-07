'use client';

import React from 'react';
import styles from './PpdCardSkeleton.module.css';

const SkeletonBlock: React.FC<{ className: string }> = ({ className }) => (
  <div className={`${styles.skeletonBase} ${className}`} />
);

/** Single service card skeleton matching serviceCard layout */
const ServiceCardSkeleton: React.FC = () => (
  <div className={styles.skeletonServiceCard}>
    <SkeletonBlock className={styles.skeletonServiceImage} />
    <div className={styles.skeletonServiceBody}>
      <SkeletonBlock className={styles.skeletonServiceTitle} />
      <SkeletonBlock className={styles.skeletonServiceDesc1} />
      <SkeletonBlock className={styles.skeletonServiceDesc2} />
      <SkeletonBlock className={styles.skeletonServiceDesc3} />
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
    {/* Header: logo + name/sub + chat button */}
    <div className={styles.skeletonHeader}>
      <div className={styles.skeletonMeta}>
        <SkeletonBlock className={styles.skeletonLogo} />
        <div className={styles.skeletonDetails}>
          <SkeletonBlock className={styles.skeletonName} />
          <SkeletonBlock className={styles.skeletonSub} />
        </div>
      </div>
      <SkeletonBlock className={styles.skeletonChatBtn} />
    </div>

    {/* Service cards row (3 cards) */}
    <div className={styles.skeletonServiceRow}>
      <ServiceCardSkeleton />
      <ServiceCardSkeleton />
      <ServiceCardSkeleton />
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

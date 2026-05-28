'use client';

import React from 'react';
import styles from './VendorCardSkeleton.module.css';

const SkeletonBlock: React.FC<{ className: string }> = ({ className }) => (
  <div className={`${styles.skeletonBase} ${className}`} />
);

/** Single product card skeleton matching SellerProductCard layout */
const ProductCardSkeleton: React.FC = () => (
  <div className={styles.skeletonProductCard}>
    <SkeletonBlock className={styles.skeletonProductImage} />
    <div className={styles.skeletonProductBody}>
      <SkeletonBlock className={styles.skeletonProductTitle} />
      <SkeletonBlock className={styles.skeletonProductPrice} />
      <SkeletonBlock className={styles.skeletonProductCategory} />
      <SkeletonBlock className={styles.skeletonProductMinOrder} />
    </div>
  </div>
);

/** Full vendor card skeleton matching VendorCard structure */
const VendorCardSkeleton: React.FC = () => (
  <div className={styles.skeletonCard}>
    {/* Header: logo + name/rating/address + action buttons */}
    <div className={styles.skeletonHeader}>
      <div className={styles.skeletonInfo}>
        <SkeletonBlock className={styles.skeletonLogo} />
        <div className={styles.skeletonDetails}>
          <div className={styles.skeletonNameRow}>
            <SkeletonBlock className={styles.skeletonName} />
            <SkeletonBlock className={styles.skeletonRating} />
          </div>
          <SkeletonBlock className={styles.skeletonAddress} />
        </div>
      </div>
      <div className={styles.skeletonActions}>
        <SkeletonBlock className={styles.skeletonBtn} />
        <SkeletonBlock className={styles.skeletonBtnSmall} />
      </div>
    </div>

    {/* Products grid (2x2) + featured image */}
    <div className={styles.skeletonProductsSection}>
      <div className={styles.skeletonProductsGrid}>
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
      <SkeletonBlock className={styles.skeletonFeaturedImage} />
    </div>
  </div>
);

/** Renders multiple skeleton cards as a loading placeholder */
export const VendorCardSkeletonList: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <VendorCardSkeleton key={i} />
    ))}
  </>
);

export default VendorCardSkeleton;

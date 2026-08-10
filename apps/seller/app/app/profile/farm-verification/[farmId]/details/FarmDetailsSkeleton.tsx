'use client';

import React from 'react';
import { PageHeader, SkeletonBone } from '@wtx/shared/ui';

import styles from './page.module.css';

interface FarmDetailsSkeletonProps {
  onBack?: () => void;
}

/**
 * Loading placeholder for the seller Farm Details page. Mirrors the real page
 * layout (same CSS module) so there is no layout shift when the API responds
 * and the real content takes its place. The header stays real and functional
 * while the data loads.
 */
export const FarmDetailsSkeleton: React.FC<FarmDetailsSkeletonProps> = ({
  onBack,
}) => (
  <div className={styles.pageContainer}>
    <PageHeader title="Farm Details" onBack={onBack} />

    <div className={styles.content}>
      {/* Farm Information Card */}
      <div className={styles.farmInfoCard}>
        <SkeletonBone width={220} height={24} style={{ marginBottom: '8px' }} />
        <SkeletonBone width="60%" height={16} style={{ marginBottom: '16px' }} />
        <div className={styles.statusGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.statusItem}>
              <SkeletonBone width={120} height={12} />
              <SkeletonBone width={150} height={16} />
            </div>
          ))}
        </div>
      </div>

      {/* Farm Location Card */}
      <div className={styles.locationCard}>
        <SkeletonBone width={140} height={18} style={{ marginBottom: '16px' }} />
        <SkeletonBone width="100%" height={400} radius={8} />
      </div>

      {/* Products Section */}
      <div className={styles.productsSection}>
        <SkeletonBone width={120} height={18} style={{ marginBottom: '16px' }} />
        <div className={styles.productsGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.productCard}>
              <div className={styles.productImageContainer}>
                <SkeletonBone width="100%" height="100%" radius={0} />
              </div>
              <div className={styles.productInfo}>
                <SkeletonBone width="80%" height={18} style={{ marginBottom: '8px' }} />
                <SkeletonBone width="100%" height={14} style={{ marginBottom: '6px' }} />
                <SkeletonBone width="90%" height={14} style={{ marginBottom: '12px' }} />
                <SkeletonBone width={80} height={20} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default FarmDetailsSkeleton;

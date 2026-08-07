'use client';

import React from 'react';
import { SkeletonBone } from '@wtx/shared/ui';

import styles from './page.module.css';

const fieldSkeleton = (key: React.Key, fullWidth = false): React.ReactElement => (
  <div
    key={key}
    className={fullWidth ? `${styles.fieldGroup} ${styles.fullWidth}` : styles.fieldGroup}
  >
    <SkeletonBone width="100%" height={46} radius={12} />
  </div>
);

/**
 * Loading placeholder for the seller Edit Profile page. Mirrors the real page
 * layout (same CSS module) so there is no layout shift when the API responds
 * and the form takes its place.
 */
export const SellerProfileEditSkeleton: React.FC = () => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <div className={styles.headerContent}>
        <SkeletonBone width={40} height={40} radius={10} style={{ flexShrink: 0 }} />
        <SkeletonBone width={160} height={28} />
      </div>
    </header>

    <div className={styles.form}>
      {/* Profile */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <SkeletonBone width={90} height={22} />
        </div>
        <div className={styles.sectionBody}>
          <div className={styles.profileBlock}>
            <SkeletonBone circle width={96} style={{ flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <SkeletonBone width={160} height={18} />
              <SkeletonBone width={220} height={14} />
            </div>
          </div>
        </div>
      </section>

      {/* Personal Details */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <SkeletonBone width={150} height={22} />
        </div>
        <div className={`${styles.sectionBody} ${styles.formGrid}`}>
          {Array.from({ length: 2 }).map((_, i) => fieldSkeleton(i))}
        </div>
      </section>

      {/* Business Information */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <SkeletonBone width={190} height={22} />
        </div>
        <div className={`${styles.sectionBody} ${styles.formGrid}`}>
          {Array.from({ length: 7 }).map((_, i) => fieldSkeleton(i))}
        </div>
      </section>

      {/* Business Profile */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <SkeletonBone width={160} height={22} />
        </div>
        <div className={`${styles.sectionBody} ${styles.formGrid}`}>
          {Array.from({ length: 6 }).map((_, i) => fieldSkeleton(i))}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <SkeletonBone width="100%" height={120} radius={12} />
          </div>
        </div>
      </section>

      {/* Business Documents */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <SkeletonBone width={200} height={22} />
        </div>
        <div className={styles.sectionBody}>
          <SkeletonBone width="60%" height={14} />
          <div className={styles.documentColumns}>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className={styles.documentColumn}>
                <SkeletonBone width={180} height={18} />
                <SkeletonBone width="100%" height={72} radius={24} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className={styles.formActions}>
        <SkeletonBone width={110} height={42} radius={10} />
        <SkeletonBone width={140} height={42} radius={10} />
      </div>
    </div>
  </div>
);

export default SellerProfileEditSkeleton;

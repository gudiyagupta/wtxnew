import React from 'react';
import styles from 'apps/seller/app/app/new-rfq/active-rfq.module.css';

const bone = (...names: string[]) =>
  [styles.skeletonBone, ...names.map((n) => (styles as any)[n])].join(' ');

const OngoingRfqSkeletonCard: React.FC = () => (
  <div className={styles.skeletonCard} aria-hidden="true">
    {/* header */}
    <div className={styles.skeletonHeader}>
      <div className={styles.skeletonHeaderLeft}>
        <div className={bone('skeletonTitleText')} />
        <div className={bone('skeletonTitle')} />
        <div className={bone('skeletonSubtitle')} />
      </div>
      <div className={styles.skeletonHeaderRight}>
        <div className={bone('skeletonBtn')} />
      </div>
    </div>

    {/* description lines */}
    <div className={styles.skeletonBody}>
      <div className={bone('skeletonLineFull')} />
      <div className={bone('skeletonLineMed')} />
    </div>

    {/* badge row */}
    <div className={styles.skeletonFooter}>
      <div className={bone('skeletonBadge')} />
      <div className={bone('skeletonBadge')} />
      <div className={bone('skeletonBadge')} />
    </div>

    {/* detail grid */}
    <div className={styles.skeletonDetailsSection}>
      <div className={styles.skeletonColumn}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={styles.skeletonRow}>
            <div className={bone('skeletonLineMed')} />
            <div className={bone('skeletonValueMed')} />
          </div>
        ))}
      </div>
      <div className={styles.skeletonColumn}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={styles.skeletonRow}>
            <div className={bone('skeletonLineMed')} />
            <div className={bone('skeletonValueShort')} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default OngoingRfqSkeletonCard;

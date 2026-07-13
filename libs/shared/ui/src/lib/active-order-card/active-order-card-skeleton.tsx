import { SkeletonBone } from '../skeleton/skeleton-bone';
import styles from './active-order-card-skeleton.module.css';

export interface ActiveOrderCardSkeletonProps {
  className?: string;
}

/**
 * Loading placeholder shaped to match NewActiveOrderCard: a header block
 * (date / title / "for" lines + right-side actions) over a two-column body
 * (left: product + vendor, right: five detail rows).
 */
export const ActiveOrderCardSkeleton = ({
  className,
}: ActiveOrderCardSkeletonProps) => {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.headerLeft}>
            <SkeletonBone width={150} height={16} />
            <SkeletonBone width="65%" height={22} />
            <SkeletonBone width={90} height={16} />
          </div>
          <div className={styles.headerRight}>
            <SkeletonBone width={28} circle />
            <SkeletonBone width={32} height={32} radius={8} />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className={styles.detailsSection}>
        <div className={styles.leftColumn}>
          <div className={styles.productSection}>
            <SkeletonBone width={50} height={46} radius={10} />
            <div className={styles.productInfo}>
              <SkeletonBone width="70%" height={16} />
              <SkeletonBone width="45%" height={14} />
            </div>
          </div>
          <div className={styles.vendorSection}>
            <SkeletonBone width={100} height={16} />
            <SkeletonBone width={130} height={16} />
          </div>
        </div>

        <div className={styles.transactionDetails}>
          {['58%', '48%', '72%', '62%', '40%'].map((labelWidth, i) => (
            <div key={i} className={styles.detailRow}>
              <SkeletonBone width={labelWidth} height={14} />
              <SkeletonBone width={70} height={14} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface ActiveOrderCardSkeletonListProps {
  count?: number;
  className?: string;
}

/** A vertical stack of ActiveOrderCardSkeletons (matches the order list gap). */
export const ActiveOrderCardSkeletonList = ({
  count = 4,
  className,
}: ActiveOrderCardSkeletonListProps) => {
  return (
    <div
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ActiveOrderCardSkeleton key={i} />
      ))}
    </div>
  );
};

export default ActiveOrderCardSkeleton;

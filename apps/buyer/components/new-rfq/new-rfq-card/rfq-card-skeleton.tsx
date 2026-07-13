import { SkeletonBone } from '@wtx/shared/ui';
import styles from './rfq-card-skeleton.module.css';

export interface RfqCardSkeletonProps {
  className?: string;
  /** Adds a right-aligned post-button placeholder (orders "Ready to List"). */
  showPostButton?: boolean;
  /** Renders a detail grid of N label/value pairs (livestock in-transit RFQs). */
  detailRows?: number;
}

/**
 * Loading placeholder shaped to match RfqCard (new-rfq mode): header
 * (date / title / "for" lines), a two-line description, a divider, and a row
 * of badge pills with an expiry pill on the right. Optional detail grid /
 * post-button placeholders match the taller orders "Ready to List" card.
 */
export const RfqCardSkeleton = ({
  className,
  showPostButton = false,
  detailRows = 0,
}: RfqCardSkeletonProps) => {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <div className={styles.top}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <SkeletonBone width={150} height={16} />
            <SkeletonBone width="60%" height={22} />
            <SkeletonBone width={90} height={16} />
          </div>
        </div>
        <div className={styles.description}>
          <SkeletonBone width="100%" height={14} />
          <SkeletonBone width="72%" height={14} />
        </div>
        {detailRows > 0 && (
          <div className={styles.detailGrid}>
            {Array.from({ length: detailRows }).map((_, i) => (
              <div key={i} className={styles.detailItem}>
                <SkeletonBone width="70%" height={12} />
                <SkeletonBone width="90%" height={15} />
              </div>
            ))}
          </div>
        )}
        {showPostButton && (
          <div className={styles.postButtonRow}>
            <SkeletonBone width={180} height={34} radius={10} />
          </div>
        )}
      </div>

      <div className={styles.divider} />

      <div className={styles.bottom}>
        <div className={styles.meta}>
          {[64, 56, 132, 96].map((w, i) => (
            <SkeletonBone key={i} width={w} height={28} radius={5} />
          ))}
        </div>
        <SkeletonBone width={110} height={20} radius={5} />
      </div>
    </div>
  );
};

export interface RfqCardSkeletonListProps {
  count?: number;
  className?: string;
  showPostButton?: boolean;
  detailRows?: number;
}

/** A vertical stack of RfqCardSkeletons (matches the .rfqGrid gap). */
export const RfqCardSkeletonList = ({
  count = 6,
  className,
  showPostButton = false,
  detailRows = 0,
}: RfqCardSkeletonListProps) => {
  return (
    <div
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <RfqCardSkeleton key={i} showPostButton={showPostButton} detailRows={detailRows} />
      ))}
    </div>
  );
};

export default RfqCardSkeleton;

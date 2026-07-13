import { SkeletonBone } from '@wtx/shared/ui';
import styles from './ai-reroute-rfq-card-skeleton.module.css';

export interface AitRerouteCardSkeletonProps {
  className?: string;
}

/**
 * Loading placeholder shaped to match AiRerouteRfqCard: header (meta / title /
 * subtitle + menu), a five-column detail grid, and a footer of status tags with
 * an expiry label.
 */
export const AitRerouteCardSkeleton = ({
  className,
}: AitRerouteCardSkeletonProps) => {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <SkeletonBone width={140} height={13} />
          <SkeletonBone width="55%" height={20} />
          <SkeletonBone width={80} height={14} />
        </div>
        <SkeletonBone width={32} circle />
      </div>

      <div className={styles.detailGrid}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.detailItem}>
            <SkeletonBone width="60%" height={12} />
            <SkeletonBone width="85%" height={15} />
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.tagRow}>
          {[76, 88, 70].map((w, i) => (
            <SkeletonBone key={i} width={w} height={26} radius={6} />
          ))}
        </div>
        <SkeletonBone width={100} height={16} />
      </div>
    </div>
  );
};

export interface AitRerouteCardSkeletonListProps {
  count?: number;
  className?: string;
}

/** A vertical stack of AitRerouteCardSkeletons (matches the .rfqGrid gap). */
export const AitRerouteCardSkeletonList = ({
  count = 5,
  className,
}: AitRerouteCardSkeletonListProps) => {
  return (
    <div
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <AitRerouteCardSkeleton key={i} />
      ))}
    </div>
  );
};

export default AitRerouteCardSkeleton;

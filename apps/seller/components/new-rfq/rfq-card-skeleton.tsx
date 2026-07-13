import { SkeletonBone } from '@wtx/shared/ui';
import styles from 'apps/seller/app/app/new-rfq/active-rfq.module.css';

/**
 * Loading placeholder shaped to the new-rfq RfqCard (time-ago / title /
 * subtitle / description / badge row). Uses the shared soft SkeletonBone
 * shimmer so it matches the rest of the app.
 */
export const RfqCardSkeleton = () => (
  <div className={styles.rfqCard} aria-hidden="true" style={{ minHeight: 120 }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SkeletonBone width="40%" height={14} />
      <SkeletonBone width="65%" height={20} />
      <SkeletonBone width="85%" height={13} />
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {[0, 1, 2].map((i) => (
          <SkeletonBone key={i} width={70} height={26} radius={8} />
        ))}
      </div>
    </div>
  </div>
);

export interface RfqCardSkeletonListProps {
  count?: number;
}

export const RfqCardSkeletonList = ({ count = 6 }: RfqCardSkeletonListProps) => (
  <div className={styles.rfqGrid} aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <RfqCardSkeleton key={i} />
    ))}
  </div>
);

export default RfqCardSkeleton;

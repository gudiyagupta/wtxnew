import { SkeletonBone } from '../skeleton/skeleton-bone';
import styles from './order-overview-skeleton.module.css';

export interface OrderOverviewSkeletonProps {
  className?: string;
}

/**
 * Loading placeholder shaped to match OrderOverview: an "Order Overview" title,
 * then a two-column body — left has a product header (image + name/code + rating),
 * seller row, order identifiers and pricing; right has a pricing breakdown.
 */
export const OrderOverviewSkeleton = ({
  className,
}: OrderOverviewSkeletonProps) => {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <SkeletonBone width={150} height={22} />

      <div className={styles.content}>
        <div className={styles.col}>
          <div className={styles.productHeader}>
            <SkeletonBone width={50} height={46} radius={10} />
            <div className={styles.productInfo}>
              <SkeletonBone width="70%" height={16} />
              <SkeletonBone width="45%" height={13} />
            </div>
            <SkeletonBone width={44} height={24} radius={6} />
          </div>

          <div className={styles.row}>
            <SkeletonBone width={90} height={14} />
            <SkeletonBone width={130} height={14} />
          </div>

          {[0, 1, 2].map((i) => (
            <div key={i} className={styles.row}>
              <SkeletonBone width="45%" height={13} />
              <SkeletonBone width="35%" height={13} />
            </div>
          ))}

          <div className={styles.row}>
            <SkeletonBone width="50%" height={13} />
            <SkeletonBone width="30%" height={13} />
          </div>
        </div>

        <div className={styles.col}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={styles.row}>
              <SkeletonBone width="55%" height={13} />
              <SkeletonBone width={80} height={13} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrderOverviewSkeleton;

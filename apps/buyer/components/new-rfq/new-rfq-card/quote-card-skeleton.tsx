import { SkeletonBone } from '@wtx/shared/ui';
import styles from './quote-card-skeleton.module.css';

export interface QuoteCardSkeletonProps {
  className?: string;
}

/**
 * Loading placeholder shaped to match QuoteCard: product image, an info column
 * (title, seller, address, stats) and a price/action column.
 */
export const QuoteCardSkeleton = ({ className }: QuoteCardSkeletonProps) => {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <SkeletonBone className={styles.image} width={120} height={120} radius={10} />

      <div className={styles.info}>
        <SkeletonBone width="55%" height={18} />
        <div className={styles.sellerRow}>
          <SkeletonBone width={22} circle />
          <SkeletonBone width={130} height={14} />
        </div>
        <SkeletonBone width="80%" height={13} />
        <div className={styles.statRow}>
          <SkeletonBone width={72} height={13} />
          <SkeletonBone width={88} height={13} />
        </div>
      </div>

      <div className={styles.actions}>
        <SkeletonBone width={100} height={22} />
        <SkeletonBone width={116} height={38} radius={10} />
      </div>
    </div>
  );
};

export interface QuoteCardSkeletonListProps {
  count?: number;
  className?: string;
}

/** A vertical stack of QuoteCardSkeletons (matches the .suppliersGrid gap). */
export const QuoteCardSkeletonList = ({
  count = 3,
  className,
}: QuoteCardSkeletonListProps) => {
  return (
    <div
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <QuoteCardSkeleton key={i} />
      ))}
    </div>
  );
};

export default QuoteCardSkeleton;

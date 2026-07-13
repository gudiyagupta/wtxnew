import { SkeletonBone } from '@wtx/shared/ui';
import styles from './ProductListingCardSkeleton.module.css';

type ProductListingCardVariant = 'default' | 'in-transit';

export interface ProductListingCardSkeletonProps {
  variant?: ProductListingCardVariant;
  className?: string;
}

/**
 * Loading placeholder shaped to match ProductListingCard: an image section and
 * a details column (header, title, category tags, description, metrics row).
 * Heights mirror the real card (default min-height 260, in-transit 148).
 */
export const ProductListingCardSkeleton = ({
  variant = 'default',
  className,
}: ProductListingCardSkeletonProps) => {
  const isInTransit = variant === 'in-transit';
  const imageWidth = isInTransit ? 80 : 165;
  const imageHeight = isInTransit ? 108 : 260;

  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      style={{ minHeight: isInTransit ? 148 : 260 }}
      aria-hidden="true"
    >
      <div className={styles.imageSection}>
        <SkeletonBone width={imageWidth} height={imageHeight} radius={10} />
      </div>

      <div className={styles.details}>
        <div className={styles.header}>
          <SkeletonBone width={110} height={13} />
          <SkeletonBone width={84} height={24} radius={6} />
        </div>

        <SkeletonBone width="55%" height={22} />

        <div className={styles.tagRow}>
          <SkeletonBone width={72} height={22} radius={5} />
          <SkeletonBone width={60} height={22} radius={5} />
        </div>

        <div className={styles.description}>
          <SkeletonBone width="100%" height={13} />
          <SkeletonBone width="90%" height={13} />
          {!isInTransit && <SkeletonBone width="78%" height={13} />}
        </div>

        <div className={styles.metrics}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.metricItem}>
              <SkeletonBone width={70} height={11} />
              <SkeletonBone width={90} height={15} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface ProductListingCardSkeletonListProps {
  count?: number;
  variant?: ProductListingCardVariant;
  className?: string;
}

/** A vertical stack of ProductListingCardSkeletons. */
export const ProductListingCardSkeletonList = ({
  count = 4,
  variant = 'default',
  className,
}: ProductListingCardSkeletonListProps) => {
  return (
    <div
      className={['d-flex flex-column gap-3 mb-4', className]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductListingCardSkeleton key={i} variant={variant} />
      ))}
    </div>
  );
};

export default ProductListingCardSkeleton;

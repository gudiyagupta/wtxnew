import { SkeletonBone } from '../skeleton/skeleton-bone';
import styles from './detail-skeleton.module.css';

export interface PageHeaderSkeletonProps {
  /** Whether to render a leading back-arrow placeholder. */
  showBack?: boolean;
  /** Number of status-badge pills on the left of the badges row. 0 hides them. */
  badges?: number;
  /** Widths (px) of right-aligned action-button placeholders (e.g. Chat, Print, Download). */
  actions?: number[];
  className?: string;
}

/** Loading placeholder shaped to match the shared PageHeader (title, status badges, action buttons). */
export const PageHeaderSkeleton = ({
  showBack = true,
  badges = 3,
  actions = [],
  className,
}: PageHeaderSkeletonProps) => {
  const hasRow = badges > 0 || actions.length > 0;
  return (
    <div
      className={[styles.header, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <div className={styles.headerTop}>
        {showBack && <SkeletonBone width={20} height={20} radius={4} />}
        <SkeletonBone width={260} height={26} />
      </div>
      {hasRow && (
        <div className={styles.badgesRow}>
          {badges > 0 && (
            <div className={styles.badges}>
              {Array.from({ length: badges }).map((_, i) => (
                <SkeletonBone key={i} width={96} height={28} radius={5} />
              ))}
            </div>
          )}
          {actions.length > 0 && (
            <div className={styles.actions}>
              {actions.map((w, i) => (
                <SkeletonBone key={i} width={w} height={40} radius={8} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface DetailCardSkeletonProps {
  /** Number of label/value pairs in the grid. */
  rows?: number;
  /** Render two address-style blocks below the grid. */
  showAddresses?: boolean;
  className?: string;
}

/**
 * Generic detail "panel" placeholder: a titled card with a two-column grid of
 * label/value pairs and optional address blocks. Represents detail cards like
 * RfqDetailsCard / OrderOverview without being pixel-bound to any one.
 */
export const DetailCardSkeleton = ({
  rows = 6,
  showAddresses = true,
  className,
}: DetailCardSkeletonProps) => {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <div className={styles.cardHeader}>
        <SkeletonBone width={180} height={20} />
        <SkeletonBone width="40%" height={14} />
      </div>

      <div className={styles.grid}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className={styles.pair}>
            <SkeletonBone width="45%" height={13} />
            <SkeletonBone width="80%" height={16} />
          </div>
        ))}
      </div>

      {showAddresses && (
        <div className={styles.addresses}>
          {[0, 1].map((i) => (
            <div key={i} className={styles.addressBlock}>
              <SkeletonBone width={120} height={14} />
              <SkeletonBone width="90%" height={13} />
              <SkeletonBone width="75%" height={13} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DetailCardSkeleton;

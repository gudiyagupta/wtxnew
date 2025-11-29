import clsx from 'clsx';
import type { ReactNode } from 'react';

import styles from './SummaryInfoCard.module.css';

interface SummaryMetric {
  label: ReactNode;
  value: ReactNode;
}

interface HeaderMeta {
  label: ReactNode;
  value: ReactNode;
}

interface SummaryInfoCardProps {
  avatarUrl?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  rating?: number;
  ratingLabel?: ReactNode;
  rightMeta?: HeaderMeta[];
  metrics?: SummaryMetric[];
  metricColumns?: SummaryMetric[][];
  className?: string;
  address?: string;
  onViewProfile?: () => void;
  showSeeMore?: boolean;
  onSeeMore?: () => void;
}

const STAR_COUNT = 5;

const SummaryInfoCard = ({
  avatarUrl,
  title,
  subtitle,
  rating,
  ratingLabel,
  rightMeta,
  metrics,
  metricColumns,
  className,
  address,
  onViewProfile,
  showSeeMore = false,
  onSeeMore,
}: SummaryInfoCardProps) => {
  const roundedRating =
    typeof rating === 'number' && !Number.isNaN(rating)
      ? Math.max(0, Math.min(rating, STAR_COUNT))
      : undefined;

  return (
    <div className={clsx(styles.card, className)}>
      {/* Top Section - Buyer Company Details */}
      <div className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.avatarWrapper}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="buyer avatar"
                className={styles.avatar}
              />
            ) : (
              <div className={styles.avatarFallback}>
                {String(title).charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className={styles.identityCopy}>
            <div className={styles.titleRow}>
              <p className={styles.title}>{title}</p>
              {typeof roundedRating === 'number' && (
                <div className={styles.starRow} aria-label="buyer rating">
                  {Array.from({ length: STAR_COUNT }).map((_, idx) => (
                    <span
                      key={idx}
                      className={clsx(
                        styles.star,
                        idx + 1 <= Math.round(roundedRating) && styles.starFull
                      )}
                    >
                      ★
                    </span>
                  ))}
                </div>
              )}
            </div>
            {address && <p className={styles.address}>{address}</p>}
          </div>
        </div>
        {onViewProfile && (
          <button className={styles.viewProfileButton} onClick={onViewProfile}>
            View Profile
          </button>
        )}
      </div>

      {/* Bottom Section - RFQ Details */}
      <div className={styles.rfqDetailsSection}>
        <div className={styles.rfqDetailsGrid}>
          {/* First Column - Labels and Values combined (like third column) */}
          <div className={styles.rfqColumn}>
            {(metricColumns?.[0] || (metrics ? [metrics[0], metrics[1], metrics[2]] : [])).map((metric, idx) => (
              <div key={idx} className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>{metric?.label}</span>
                <span className={styles.rfqValue}>{metric?.value ?? 'N/A'}</span>
              </div>
            ))}
          </div>

          {/* Second Column - Labels and Values */}
          <div className={styles.rfqColumn}>
            {(metricColumns?.[1] || (metrics ? metrics.slice(3) : [])).map((metric, idx) => (
              <div key={idx} className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>{metric?.label}</span>
                <span className={styles.rfqValue}>{metric?.value ?? 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>

        {showSeeMore && (
          <button className={styles.seeMoreButton} onClick={onSeeMore}>
            See More
            <i className="bi bi-chevron-down"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default SummaryInfoCard;


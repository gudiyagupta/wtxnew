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
}: SummaryInfoCardProps) => {
  const roundedRating =
    typeof rating === 'number' && !Number.isNaN(rating)
      ? Math.max(0, Math.min(rating, STAR_COUNT))
      : undefined;

  return (
    <div className={clsx(styles.card, className)}>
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
            <p className={styles.title}>{title}</p>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            {typeof roundedRating === 'number' && (
              <div className={styles.ratingRow}>
                <span className={styles.ratingValue}>
                  {ratingLabel ?? roundedRating.toFixed(1)}
                </span>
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
              </div>
            )}
          </div>
        </div>
        {rightMeta && rightMeta.length > 0 && (
          <div className={styles.rightMeta}>
            {rightMeta.map((meta, idx) => (
              <p key={idx} className={styles.metaLine}>
                {meta.label}{' '}
                <span className={styles.metaHighlight}>{meta.value}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <div className={styles.metricsSection}>
        {(metricColumns || (metrics ? [metrics] : [])).map(
          (column, colIdx) => (
            <div
              key={colIdx}
              className={clsx(
                styles.metricsColumn,
                colIdx > 0 && styles.metricsColumnDivider
              )}
            >
              {column?.map((metric, idx) => (
                <div key={idx} className={styles.metricRow}>
                  <span className={styles.metricLabel}>{metric.label}</span>
                  <span className={styles.metricValue}>
                    {metric.value ?? 'N/A'}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default SummaryInfoCard;


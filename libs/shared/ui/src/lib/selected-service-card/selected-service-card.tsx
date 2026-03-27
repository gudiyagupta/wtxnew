'use client';

import styles from './selected-service-card.module.css';

type SelectedServiceCardProps = {
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  ratingLabel?: string;
  rightContent?: React.ReactNode;
};

export const SelectedServiceCard = ({
  title,
  subtitle,
  imageUrl,
  ratingLabel,
  rightContent,
}: SelectedServiceCardProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.details}>
        <div className={styles.thumb}>
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={title} />
          ) : null}
        </div>
        <div>
          <div className={styles.textTitle}>{title}</div>
          {subtitle && <div className={styles.textSubtitle}>{subtitle}</div>}
        </div>
      </div>
      {rightContent || (ratingLabel ? <div className={styles.ratingBadge}>{ratingLabel}</div> : null)}
    </div>
  );
};

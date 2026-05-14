import { memo } from 'react';
import styles from './ai-reroute-rfq-card.module.css';

export type AiRerouteTagTone = 'review' | 'neutral' | 'warning';

export interface AiRerouteRfqDetail {
  readonly label: string;
  readonly value: string;
}

export interface AiRerouteRfqTag {
  readonly label: string;
  readonly tone?: AiRerouteTagTone;
}

export interface AiRerouteRfqCardItem {
  readonly id: string;
  readonly createdAtLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly requestTypeLabel: string;
  readonly details: ReadonlyArray<AiRerouteRfqDetail>;
  readonly tags: ReadonlyArray<AiRerouteRfqTag>;
  readonly expiryLabel: string;
}

interface AiRerouteRfqCardProps {
  readonly item: AiRerouteRfqCardItem;
}

const toneClassMap: Record<AiRerouteTagTone, string> = {
  review: styles.tagReview,
  neutral: styles.tagNeutral,
  warning: styles.tagWarning,
};

export const AiRerouteRfqCard = memo(({ item }: AiRerouteRfqCardProps) => {
  return (
    <article className={styles.card} aria-label={item.title}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <p className={styles.meta}>{item.createdAtLabel}</p>
          <h2 className={styles.title}>
            {item.id} - {item.title}
          </h2>
          <p className={styles.subtitle}>{item.subtitle}</p>
          <p className={styles.requestType}>{item.requestTypeLabel}</p>
        </div>

        <span className={styles.menuButton} aria-hidden="true">
          <i className="bi bi-three-dots-vertical" />
        </span>
      </header>

      <section className={styles.detailGrid}>
        {item.details.map((detail) => (
          <div key={`${item.id}-${detail.label}`} className={styles.detailItem}>
            <p className={styles.detailLabel}>{detail.label}</p>
            <p className={styles.detailValue}>{detail.value}</p>
          </div>
        ))}
      </section>

      <footer className={styles.footer}>
        <div className={styles.tagRow}>
          {item.tags.map((tag) => {
            const tone = tag.tone || 'neutral';
            return (
              <span
                key={`${item.id}-${tag.label}`}
                className={`${styles.tag} ${toneClassMap[tone]}`}
              >
                {tag.label}
              </span>
            );
          })}
        </div>
        <p className={styles.expiry}>{item.expiryLabel}</p>
      </footer>
    </article>
  );
});

AiRerouteRfqCard.displayName = 'AiRerouteRfqCard';

export default AiRerouteRfqCard;

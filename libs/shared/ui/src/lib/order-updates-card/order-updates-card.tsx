'use client';

import React from 'react';
import styles from './order-updates-card.module.css';

const BellIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    fill="none"
    className={styles.icon}
  >
    <path
      d="M10 2.5a4.17 4.17 0 0 0-4.17 4.17v1.42c0 .76-.23 1.49-.67 2.1l-1.05 1.49a1.25 1.25 0 0 0 1.02 1.97h9.74a1.25 1.25 0 0 0 1.02-1.97l-1.05-1.5a3.63 3.63 0 0 1-.67-2.09V6.67A4.17 4.17 0 0 0 10 2.5Z"
      fill="currentColor"
    />
    <path
      d="M8.17 15.83a1.83 1.83 0 0 0 3.66 0"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const ClockIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    className={styles.timeIcon}
  >
    <circle
      cx="8"
      cy="8"
      r="5.25"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M8 5.25V8.2L9.95 9.35"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export interface OrderUpdatesCardItem {
  id: React.Key;
  content: React.ReactNode;
  timeLabel?: string;
}

export interface OrderUpdatesCardProps {
  items: OrderUpdatesCardItem[];
  title?: string;
  countLabel?: string;
  markAsSeenLabel?: string;
  onMarkAsSeen?: () => void;
  viewFullActivityLogLabel?: string;
  onViewFullActivityLog?: () => void;
  isCollapsed?: boolean;
  className?: string;
  showCountdownBorder?: boolean;
  countdownDurationMs?: number;
}

export const OrderUpdatesCard: React.FC<OrderUpdatesCardProps> = ({
  items,
  title = "What's New",
  countLabel,
  markAsSeenLabel = 'Mark as Seen',
  onMarkAsSeen,
  viewFullActivityLogLabel = 'View Full Activity Log',
  onViewFullActivityLog,
  isCollapsed = false,
  className = '',
  showCountdownBorder = false,
  countdownDurationMs,
}) => {
  if (!items.length) {
    return null;
  }

  const resolvedCountLabel =
    countLabel || `${items.length} Update${items.length === 1 ? '' : 's'}`;
  const cardStyle = showCountdownBorder && countdownDurationMs
    ? ({
        ['--order-updates-countdown-duration' as string]: `${countdownDurationMs}ms`,
      } as React.CSSProperties)
    : undefined;

  return (
    <section
      className={`${styles.card} ${showCountdownBorder ? styles.countdownCard : ''} ${className}`.trim()}
      aria-label={title}
      style={cardStyle}
    >
      {showCountdownBorder && (
        <div aria-hidden="true" className={styles.countdownBorder}>
          <span className={styles.countdownCorner} />
          <span className={styles.countdownVerticalTrack} />
          <span className={styles.countdownVerticalLine} />
          <span className={styles.countdownHorizontalTrack} />
          <span className={styles.countdownHorizontalLine} />
        </div>
      )}
      {!showCountdownBorder && <div className={styles.accent} aria-hidden="true" />}

      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.iconWrapper}>
            <BellIcon />
          </span>
          <h2 className={styles.title}>{title}</h2>
          <span className={styles.countBadge}>{resolvedCountLabel}</span>
        </div>

        {onMarkAsSeen && (
          <button
            type="button"
            className={styles.markAsSeenButton}
            onClick={onMarkAsSeen}
          >
            {markAsSeenLabel}
          </button>
        )}
      </div>

      {!isCollapsed && (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.listItem}>
              <span className={styles.bullet} aria-hidden="true" />
              <span className={styles.itemBody}>
                <span className={styles.message}>{item.content}</span>
                {item.timeLabel && (
                  <span className={styles.timeRow}>
                    <ClockIcon />
                    <span className={styles.timeLabel}>{item.timeLabel}</span>
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {!isCollapsed && onViewFullActivityLog && (
        <div className={styles.footer}>
          <button
            type="button"
            className={styles.viewLogButton}
            onClick={onViewFullActivityLog}
          >
            {viewFullActivityLogLabel}
          </button>
        </div>
      )}
    </section>
  );
};

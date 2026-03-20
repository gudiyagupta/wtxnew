'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { OrderUpdatesCardItem } from '../order-updates-card/order-updates-card';
import styles from './activity-log-drawer.module.css';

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

export interface ActivityLogDrawerProps {
  open: boolean;
  onClose: () => void;
  items: OrderUpdatesCardItem[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export const ActivityLogDrawer: React.FC<ActivityLogDrawerProps> = ({
  open,
  onClose,
  items,
  title = 'Activity Log',
  subtitle = 'Complete history of order updates',
  className = '',
}) => {
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    let root = document.querySelector(
      '[data-activity-log-drawer-root="true"]'
    ) as HTMLDivElement | null;

    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-activity-log-drawer-root', 'true');
      document.body.appendChild(root);
    }

    setPortalRoot(root);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!portalRoot || !open) {
    return null;
  }

  const drawerContent = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        className={`${styles.drawer} ${className}`.trim()}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close activity log"
          >
            <X size={20} />
          </button>
        </header>

        <div className={styles.content}>
          <ul className={styles.timeline}>
            {items.map((item, index) => (
              <li
                key={item.id}
                className={`${styles.timelineItem} ${index === items.length - 1 ? styles.timelineItemLast : ''
                  }`.trim()}
              >
                <div className={styles.timelineMarker} aria-hidden="true">
                  <span className={styles.timelineDot} />
                  {index !== items.length - 1 && (
                    <span className={styles.timelineLine} />
                  )}
                </div>

                <div className={styles.timelineBody}>
                  <div className={styles.message}>{item.content}</div>
                  {item.timeLabel && (
                    <div className={styles.timeRow}>
                      <ClockIcon />
                      <span>{item.timeLabel}</span>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );

  return createPortal(drawerContent, portalRoot);
};


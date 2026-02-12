'use client';

import React from 'react';
import clsx from 'clsx';
import styles from './service-card.module.css';
import { DropdownMenu, DropdownMenuItem } from '../dropdown-menu';

export interface ServiceCardProps {
  title: string;
  description?: string;
  imageUrl?: string;
  status?: string;
  useCases?: number;
  serviceId?: string;
  onMenuClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  menuItems?: DropdownMenuItem[];
  onCardClick?: () => void;
  className?: string;
}

const getStatusClass = (status?: string) => {
  if (!status) return styles.statusNeutral;
  const normalized = status.toLowerCase();
  return normalized.includes('active') ? styles.statusBadge : styles.statusNeutral;
};

export const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  imageUrl,
  status,
  useCases,
  serviceId,
  onMenuClick,
  menuItems,
  onCardClick,
  className,
}) => {
  const statusClass = getStatusClass(status);
  const isClickable = typeof onCardClick === 'function';

  return (
    <article
      className={clsx(styles.card, { [styles.clickable]: isClickable }, className)}
      onClick={onCardClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
    >
      <div className={styles.imageWrapper}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={title} className={styles.image} loading="lazy" />
        ) : null}
        {status && (
          <span className={clsx(styles.statusBadge, statusClass)}>{status}</span>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{title}</h3>
          {menuItems && menuItems.length > 0 ? (
            <div onClick={(event) => event.stopPropagation()} role="presentation">
              <DropdownMenu
                items={menuItems}
                align="right"
                trigger={
                  <button type="button" className={styles.menuButton} aria-label="Service options">
                    <i className="bi bi-three-dots" />
                  </button>
                }
              />
            </div>
          ) : (
            onMenuClick && (
              <button
                type="button"
                className={styles.menuButton}
                onClick={(event) => {
                  event.stopPropagation();
                  onMenuClick(event);
                }}
                aria-label="Service options"
              >
                <i className="bi bi-three-dots" />
              </button>
            )
          )}
        </div>
        {description && <p className={styles.description}>{description}</p>}
      </div>

      {(useCases !== undefined || serviceId) && (
        <div className={styles.footer}>
          {useCases !== undefined && (
            <span className={styles.footerItem}>
              {useCases} {useCases === 1 ? 'Use Case' : 'Use Cases'}
            </span>
          )}
          {serviceId && <span className={styles.footerId}>ID: {serviceId}</span>}
        </div>
      )}
    </article>
  );
};

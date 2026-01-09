'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import styles from './page-header.module.css';

export interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  backIcon?: React.ReactNode;
  children?: React.ReactNode;
  rightContent?: React.ReactNode;
  leftBadges?: React.ReactNode;
  rightBadges?: React.ReactNode;
  className?: string;
}

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'active' | 'expired' | 'days' | 'default';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'default',
  className = '' 
}) => {
  const variantClass = {
    active: styles.headerBadgeActive,
    expired: styles.headerBadgeExpired,
    days: styles.headerBadgeDays,
    default: '',
  }[variant];

  return (
    <span className={`${styles.headerBadge} ${variantClass} ${className}`}>
      {children}
    </span>
  );
};

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  onBack,
  backIcon,
  children,
  rightContent,
  leftBadges,
  rightBadges,
  className = '',
}) => {
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    }
  };

  return (
    <header className={`${styles.pageHeader} ${className}`}>
      <div className={styles.headerContent}>
        <div className={styles.headerLeft}>
          {onBack && (
            <button
              type="button"
              onClick={handleBack}
              className={styles.backButton}
              aria-label="Go back"
            >
              {backIcon || <ArrowLeft size={20} className={styles.backIcon} />}
            </button>
          )}
          <div className={styles.titleWrapper}>
            <h1 className={styles.pageTitle}>{title}</h1>
          </div>
        </div>
        {rightContent && <div className={styles.headerRight}>{rightContent}</div>}
      </div>
      {(leftBadges || rightBadges) && (
        <div className={styles.badgesRow}>
          {leftBadges && (
            <div className={styles.leftBadges}>
              {leftBadges}
            </div>
          )}
          {rightBadges && (
            <div className={styles.rightBadges}>
              {rightBadges}
            </div>
          )}
        </div>
      )}
      {children && <div className={styles.badgesSection}>{children}</div>}
    </header>
  );
};


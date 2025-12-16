'use client';

import React from 'react';
import clsx from 'clsx';
import styles from './content-card.module.css';

export interface ContentCardProps {
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
}

export const ContentCard: React.FC<ContentCardProps> = ({
  title,
  children,
  className,
  headerActions,
}) => {
  return (
    <div className={clsx(styles.card, className)}>
      <div className={styles.header}>
        <h5 className={styles.title}>{title}</h5>
        {headerActions && (
          <div className={styles.headerActions}>{headerActions}</div>
        )}
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
};


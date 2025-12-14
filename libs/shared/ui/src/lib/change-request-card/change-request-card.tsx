'use client';

import React from 'react';
import styles from './change-request-card.module.css';
import { updateQuotationIcon, replyChatIcon } from '../../assets';
import Image from 'next/image';

export interface ChangeRequestItem {
  message?: string | null;
  read?: boolean | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChangeRequestCardProps {
  buyerBusinessName?: string;
  changeRequest?: ChangeRequestItem[];
  updatedAt?: string;
  onUpdateQuotation?: () => void;
  onReplyOnChat?: () => void;
  formatRelativeTime?: (date: string) => string;
  className?: string;
}

export const ChangeRequestCard: React.FC<ChangeRequestCardProps> = ({
  buyerBusinessName = 'Buyer Business Name',
  changeRequest = [],
  updatedAt,
  onUpdateQuotation,
  onReplyOnChat,
  formatRelativeTime,
  className = '',
}) => {
  // Get the latest change request message
  const latestChangeRequest = changeRequest.length > 0 
    ? changeRequest[changeRequest.length - 1]
    : null;

  const message = latestChangeRequest?.message || 
    'Buyer has requested some changes to this quotation. Please review the request and update your quote accordingly.';

  // Format relative time
  const getRelativeTime = (): string => {
    if (updatedAt && formatRelativeTime) {
      return formatRelativeTime(updatedAt);
    }
    if (updatedAt) {
      // Default relative time formatter
      const date = new Date(updatedAt);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'Minute' : 'Minutes'} Ago`;
      if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'Hour' : 'Hours'} Ago`;
      if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'Day' : 'Days'} Ago`;
      return date.toLocaleDateString();
    }
    return 'Recently';
  };

  const relativeTime = getRelativeTime();

  return (
    <div className={`${styles.card} ${className}`}>
      {/* Header */}
      <div className={styles.header}>
        <h5 className={styles.title}>Change Request</h5>
        <div className={styles.actions}>
          {onUpdateQuotation && (
            <button
              type="button"
              onClick={onUpdateQuotation}
              className={styles.actionButton}
            >
              <Image 
                src={updateQuotationIcon} 
                alt="Update Quotation" 
                className={styles.buttonIcon}
              />
              Update Quotation
            </button>
          )}
          {onReplyOnChat && (
            <button
              type="button"
              onClick={onReplyOnChat}
              className={styles.actionButton}
            >
              <Image
                src={replyChatIcon} 
                alt="Reply on Chat" 
                className={styles.buttonIcon}
              />
              Reply on Chat
            </button>
          )}
        </div>
      </div>

      {/* Separator */}
      <div className={styles.separator}></div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.buyerInfo}>
          <p className={styles.buyerName}>{buyerBusinessName}</p>
          <p className={styles.timeAgo}>{relativeTime}</p>
        </div>
        <p className={styles.message}>{message}</p>
      </div>
    </div>
  );
};


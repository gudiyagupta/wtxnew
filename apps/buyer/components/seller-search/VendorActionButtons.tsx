'use client';

import React from 'react';
import { FileText, MessageCircle } from 'lucide-react';
import styles from './VendorActionButtons.module.css';

interface VendorActionButtonsProps {
  onPostRequirement?: () => void;
  onChatNow?: () => void;
  variant?: 'default' | 'compact';
  sellerId?: string;
  sellerName?: string;
  sellerImage?: string;
}

export const VendorActionButtons: React.FC<VendorActionButtonsProps> = ({
  onPostRequirement,
  onChatNow,
  variant = 'default',
  sellerId,
  sellerName,
  sellerImage,
}) => {
  const handlePostRequirement = () => {
    window.location.href = '/app/new-rfq/create-rfq?sourcing=sellers';
  };

  const handleChatNow = () => {
    if (sellerId) {
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          sellerId: sellerId,
          name: sellerName,
          image: sellerImage,
        })
      );
      window.location.href = '/app/message';
    } else if (onChatNow) {
      onChatNow();
    }
  };

  return (
    <div className={styles.buttonGroup}>
      <button
        className={`${styles.postRequirementBtn} ${variant === 'compact' ? styles.compact : ''}`}
        onClick={handlePostRequirement}
        type="button"
      >
        <FileText size={16} />
        <span>Post Requirement</span>
      </button>
      <button
        className={`${styles.chatNowBtn} ${variant === 'compact' ? styles.compact : ''}`}
        onClick={handleChatNow}
        type="button"
      >
        <MessageCircle size={16} />
        <span>Chat Now</span>
      </button>
    </div>
  );
};


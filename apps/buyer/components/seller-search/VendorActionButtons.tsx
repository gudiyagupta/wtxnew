'use client';

import React from 'react';
import { Eye, EyeIcon, FileText, MessageCircle } from 'lucide-react';
import styles from './VendorActionButtons.module.css';

interface VendorActionButtonsProps {
  onPostRequirement?: () => void;
  onChatNow?: () => void;
  onViewStorefront?: () => void;
  variant?: 'default' | 'compact';
  sellerId?: string;
  sellerName?: string;
  sellerImage?: string;
  isStoreFrontEnabled?: boolean;
  storefrontUrl?: string;
}

export const VendorActionButtons: React.FC<VendorActionButtonsProps> = ({
  onPostRequirement,
  onChatNow,
  onViewStorefront,
  variant = 'default',
  sellerId,
  sellerName,
  sellerImage,
  isStoreFrontEnabled = false,
  storefrontUrl,
}) => {
  const handlePostRequirement = () => {
    window.location.href = '/app/new-rfq/create-rfq?sourcing=sellers';
  };

  const handleViewStorefront = () => {
    if (storefrontUrl) {
      window.open(storefrontUrl, '_blank', 'noopener,noreferrer');
    } else if (onViewStorefront) {
      onViewStorefront();
    }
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
      {isStoreFrontEnabled && storefrontUrl ? (
        <button
          className={`${styles.postRequirementBtn} ${variant === 'compact' ? styles.compact : ''}`}
          onClick={handleViewStorefront}
          type="button"
        >
          <EyeIcon size={16} />
          <span>View Storefront</span>
        </button>
      ) : null}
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


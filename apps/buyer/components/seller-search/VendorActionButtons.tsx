'use client';

import React from 'react';
import { FileText, MessageCircle } from 'lucide-react';
import styles from './VendorActionButtons.module.css';

interface VendorActionButtonsProps {
  onPostRequirement?: () => void;
  onChatNow?: () => void;
  variant?: 'default' | 'compact';
}

export const VendorActionButtons: React.FC<VendorActionButtonsProps> = ({
  onPostRequirement,
  onChatNow,
  variant = 'default',
}) => {
  return (
    <div className={styles.buttonGroup}>
      <button
        className={`${styles.postRequirementBtn} ${variant === 'compact' ? styles.compact : ''}`}
        onClick={onPostRequirement}
        type="button"
      >
        <FileText size={16} />
        <span>Post Requirement</span>
      </button>
      <button
        className={`${styles.chatNowBtn} ${variant === 'compact' ? styles.compact : ''}`}
        onClick={onChatNow}
        type="button"
      >
        <MessageCircle size={16} />
        <span>Chat Now</span>
      </button>
    </div>
  );
};


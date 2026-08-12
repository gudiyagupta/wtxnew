'use client';

import React from 'react';
import { AlertTriangle, MessageSquare, Eye } from 'lucide-react';
import styles from './actions-panel.module.css';

interface ActionsPanelProps {
  onRaiseDispute?: () => void;
  onMessageVendor?: () => void;
  onViewProfile?: () => void;
  /** Name shown on the message button; falls back to the generic "Vendor". */
  messageRecipientName?: string;
  className?: string;
}

export const ActionsPanel: React.FC<ActionsPanelProps> = ({
  onRaiseDispute,
  onMessageVendor,
  onViewProfile,
  messageRecipientName,
  className = '',
}) => {
  return (
    <div className={`${styles.card} ${className}`}>
      <h3 className={styles.cardTitle}>Actions</h3>
      <div className={styles.actionsList}>
        <button
          type="button"
          className={`${styles.actionButton} ${styles.disputeButton}`}
          onClick={onRaiseDispute}
        >
          <AlertTriangle size={18} />
          <span className={styles.buttonText}>Raise Dispute</span>
        </button>
        <button
          type="button"
          className={`${styles.actionButton} ${styles.secondaryButton}`}
          onClick={onMessageVendor}
        >
          <MessageSquare size={18} />
          <span className={styles.buttonText}>
            Message {messageRecipientName?.trim() || 'Vendor'}
          </span>
        </button>
        <button
          type="button"
          className={`${styles.actionButton} ${styles.secondaryButton}`}
          onClick={onViewProfile}
        >
          <Eye size={18} />
          <span className={styles.buttonText}>View Profile</span>
        </button>
      </div>
    </div>
  );
};

export default ActionsPanel;
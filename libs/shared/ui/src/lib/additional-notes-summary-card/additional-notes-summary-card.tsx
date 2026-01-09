'use client';

import React from 'react';
import styles from './additional-notes-summary-card.module.css';

export interface AdditionalNotesSummaryCardProps {
  notes?: string;
  furtherNegotiationText?: string;
  hideFooter?: boolean;
}

export const AdditionalNotesSummaryCard: React.FC<AdditionalNotesSummaryCardProps> = ({
  notes = 'N/A',
  furtherNegotiationText,
  hideFooter = false,
}) => {
  const furtherText =
    furtherNegotiationText && furtherNegotiationText.trim().length > 0
      ? furtherNegotiationText
      : 'No';

  return (
    <div className={styles.card}>
      <div className={styles.header}>Additional Notes</div>
      <div className={styles.body}>{notes}</div>
      {!hideFooter && (
        <div className={styles.footer}>
          <span className={styles.footerLabel}>Further Negotiation Possible</span>
          <span className={styles.footerValue}>{furtherText}</span>
        </div>
      )}
    </div>
  );
};



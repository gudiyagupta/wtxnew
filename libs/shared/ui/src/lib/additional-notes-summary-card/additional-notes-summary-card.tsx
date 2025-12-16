'use client';

import React from 'react';
import styles from './additional-notes-summary-card.module.css';

export interface AdditionalNotesSummaryCardProps {
  notes?: string;
  furtherNegotiationText?: string;
}

export const AdditionalNotesSummaryCard: React.FC<AdditionalNotesSummaryCardProps> = ({
  notes = 'N/A',
  furtherNegotiationText,
}) => {
  const furtherText =
    furtherNegotiationText && furtherNegotiationText.trim().length > 0
      ? furtherNegotiationText
      : 'N/A';

  return (
    <div className={styles.card}>
      <div className={styles.header}>Additional Notes</div>
      <div className={styles.body}>{notes}</div>
      <div className={styles.footer}>
        <span className={styles.footerLabel}>Further Negotiation Possible</span>
        <span className={styles.footerValue}>{furtherText}</span>
      </div>
    </div>
  );
};



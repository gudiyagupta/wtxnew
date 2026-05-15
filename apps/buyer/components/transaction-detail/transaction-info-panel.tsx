'use client';

import React from 'react';
import styles from './transaction-info-panel.module.css';

interface TransactionInfoPanelProps {
  transactionId: string;
  poId: string;
  date?: string;
  totalPaid: number;
  className?: string;
}

export const TransactionInfoPanel: React.FC<TransactionInfoPanelProps> = ({
  transactionId,
  poId,
  date,
  totalPaid,
  className = '',
}) => {
  return (
    <div className={`${styles.card} ${className}`}>
      <h3 className={styles.cardTitle}>Transaction Info</h3>
      <div className={styles.infoList}>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>TRANSACTION ID</span>
          <span className={styles.infoValue}>{transactionId || 'N/A'}</span>
        </div>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>PO ID</span>
          <span className={styles.infoValue}>{poId || 'N/A'}</span>
        </div>
        {date && (
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>DATE</span>
            <span className={styles.infoValue}>{date}</span>
          </div>
        )}
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>TOTAL PAID</span>
          <span className={styles.infoValueGreen}>${totalPaid.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default TransactionInfoPanel;
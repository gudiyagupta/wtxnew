'use client';

import React from 'react';
import styles from './ReviewProcessInfo.module.css';

export const ReviewProcessInfo: React.FC = () => {
  return (
    <div className={styles.infoBox}>
      <div className={styles.infoHeader}>
        <div className={styles.infoIcon}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="2" />
            <path
              d="M10 6V10M10 14H10.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h4 className={styles.infoTitle}>Application Review Process</h4>
      </div>

      <ul className={styles.infoList}>
        <li>Review typically takes 3-5 business days</li>
        <li>You&apos;ll receive email notifications about status updates</li>
        <li>Farm verification is valid for 12 months</li>
        <li>Maximum 3 applications per farm within 6 months</li>
      </ul>
    </div>
  );
};


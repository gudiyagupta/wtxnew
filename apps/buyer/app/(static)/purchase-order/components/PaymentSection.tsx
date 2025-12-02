'use client';

import styles from '../page.module.css';

interface PaymentSectionProps {
  paymentData: {
    status: string;
    paymentMethod: string;
    paidOn: string;
    itemSubtotal: number;
    platformFee: number;
    taxFee?: number;
    subtotal: number;
    total: number;
    currency: string;
  };
}

export default function PaymentSection({ paymentData }: PaymentSectionProps) {
  return (
    <div className={styles.paymentContent}>
          <div className={styles.paymentStatusSection}>
            <h6 className={`mb-4 fw-bold ${styles.sectionTitle}`}>Payment status</h6>
            <div className={styles.sectionDivider}></div>
            <div className={`${styles.paymentStatusInfo} mt-3`}>
              <div className={styles.paymentStatusText}>{paymentData.status}</div>
              <div className={styles.paymentMethodText}>{paymentData.paymentMethod}</div>
              <div className={styles.paymentDateText}>Paid on {paymentData.paidOn}</div>
            </div>
          </div>
          
          <div className={`${styles.paymentSummarySection} mt-4 pt-3 border-top`}>
            <h6 className={`mb-4 fw-bold ${styles.sectionTitle}`}>Payment Summery</h6>
            <div className={styles.paymentSummaryList}>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>Item subtotal</span>
                <span className={styles.paymentSummaryAmount}>
                  {paymentData.currency} {paymentData.itemSubtotal.toFixed(2)}
                </span>
              </div>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>Platform Fee</span>
                <span className={styles.paymentSummaryAmount}>
                  {paymentData.currency} {paymentData.platformFee.toFixed(2)}
                </span>
              </div>
              <div className={styles.paymentSummarySeparator}>
                <span>---</span>
                <span>---</span>
              </div>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>SubTotal</span>
                <span className={styles.paymentSummaryAmount}>
                  {paymentData.currency} {paymentData.subtotal.toFixed(2)}
                </span>
              </div>
              <div className={styles.paymentSummaryTotal}>
                <span className={styles.paymentSummaryTotalLabel}>Total</span>
                <span className={styles.paymentSummaryTotalAmount}>
                  {paymentData.currency} {paymentData.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
    </div>
  );
}


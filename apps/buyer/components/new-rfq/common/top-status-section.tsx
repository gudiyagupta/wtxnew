import styles from './top-status.module.css';
export const TopStatusSection = ({
  totalView,
  currentBids,
  getExpiryDays,
  expiryStatus,
  type,
}: {
  totalView: number;
  currentBids: number;
  getExpiryDays: () => string;
  expiryStatus?: { isExpired: boolean; daysLeft: number; daysExpired: number } | null;
  type: string;
}) => {
  const isExpired = expiryStatus?.isExpired ?? false;
  const expiryLabel = expiryStatus
    ? isExpired
      ? `Expired ${expiryStatus.daysExpired} days ago`
      : expiryStatus.daysLeft === 0
        ? 'Expiring today'
        : expiryStatus.daysLeft === 1
          ? 'Expiring tomorrow'
          : `Expiring in ${expiryStatus.daysLeft} days`
    : `Expiring in ${getExpiryDays()}`;

  return (
    <div className={styles.statusSection}>
      <div className={styles.statusButtons}>
        <button
          className={`${styles.statusButton} ${isExpired ? styles.statusButtonDanger : styles.statusButtonActive}`}
        >
          {isExpired ? 'Expired' : 'Active'}
        </button>
        <button className={styles.statusButton}>{type === 'invited' ? 'Invited RFQ' : 'Open RFQ'}</button>
        <button className={styles.statusButton}>{totalView || 0} Viewed</button>
        <button className={styles.statusButton}>
          {currentBids || 0} New Quotations
        </button>
      </div>
      <div className={styles.statusRightSection}>
        <button className={`${styles.statusButton} ${isExpired ? styles.statusButtonDanger : ''}`}>
          {expiryLabel}
        </button>
      </div>
    </div>
  );
};

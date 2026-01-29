import styles from './top-status.module.css';
export const TopStatusSection = ({
  totalView,
  currentBids,
  getExpiryDays,
  type,
}: {
  totalView: number;
  currentBids: number;
  getExpiryDays: () => string;
  type: string;
}) => {
  return (
    <div className={styles.statusSection}>
      <div className={styles.statusButtons}>
        <button
          className={`${styles.statusButton} ${styles.statusButtonActive}`}
        >
          Active
        </button>
        <button className={styles.statusButton}>{type === 'invited' ? 'Invited RFQ' : 'Open RFQ'}</button>
        <button className={styles.statusButton}>{totalView || 0} Viewed</button>
        <button className={styles.statusButton}>
          {currentBids || 0} New Quotations
        </button>
      </div>
      <div className={styles.statusRightSection}>
        <button className={styles.statusButton}>
          Expiring in {getExpiryDays()}
        </button>
      </div>
    </div>
  );
};

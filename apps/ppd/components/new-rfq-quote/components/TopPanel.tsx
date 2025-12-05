import React from 'react';
import styles from '../rfq-quote.module.css';

const TopPanel: React.FC = () => {
  return (
    <div className={styles.topWrapper}>
      <div className={styles.statusRow}>
        <div className={styles.statusChips}>
          <span className={`${styles.chip} ${styles.chipActive}`}>Active</span>
          <span className={styles.chip}>Open RFQ</span>
          <span className={styles.chip}>For PPD</span>
        </div>
        <span className={styles.expiryPill}>Expiring in 3 More Days</span>
      </div>

      <div className={styles.sellerCard}>
        <span className={styles.verifiedBadge}>✔ Verified Profile</span>

        <div className={styles.sellerTopRow}>
          <div className={styles.sellerInfo}>
            <div className={styles.sellerAvatar}>WT</div>
            <div>
              <div className={styles.sellerTitle}>
                Buyer Company Pvt. LTD
                <span className={styles.stars}>★★★★★</span>
              </div>
              <div className={styles.sellerAddress}>
                258 Eastport Manor Road Juárez United States Brookhaven New York 11949
              </div>
            </div>
          </div>
          <button className={styles.viewProfile}>View Profile</button>
        </div>

        <div className={styles.sellerGrid}>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>RFQ ID</span>
            <span className={styles.gridValue}>RFQ423234</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Qty for quote</span>
            <span className={styles.gridValue}>1000</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>RFQ Raised Date</span>
            <span className={styles.gridValue}>10/30/2025, 18:00</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Integrity Tracker Required</span>
            <span className={styles.gridValue}>Yes</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Expected Delivery Date</span>
            <span className={styles.gridValue}>11/30/2025, 18:00</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Expected Price</span>
            <span className={styles.gridValue}>$50</span>
          </div>
          <a className={styles.seeMore} href="#">
          See More  v
        </a>
        </div>

       
      </div>
    </div>
  );
};

export default TopPanel;


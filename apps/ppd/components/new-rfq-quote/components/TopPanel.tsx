import React, { useState } from 'react';
import styles from '../rfq-quote.module.css';

const TopPanel: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  const preferredVendorLocation =
    'New York City, New York, Los Angeles, California, Chicago, Illinois';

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
        </div>
      

          {!expanded && (
            <button
              type="button"
              className={styles.seeMore}
              style={{ paddingTop: '0' }}
              onClick={() => setExpanded(true)}
            >
              See More ▼
            </button>
          )}

          {expanded && (
            <>
              <div className={styles.expandableSection}>
                <div className={styles.sectionRow}>
                  <div className={styles.sectionLabel}>Preferred Vendor Location</div>
                  <div className={styles.sectionContent}>{preferredVendorLocation}</div>
                </div>

                <div className={styles.sectionDetailsRow}>
                  <div className={styles.sectionLabel}>Requirement Details</div>
                  <div className={styles.sectionContent}>
                    <div className={styles.requirementTitle}>
                      Fresh Apple and Grapes Procurement
                    </div>
                    <div className={styles.requirementBody}>
                      Our organization is currently looking to procure 2 tons of freshly harvested
                      apples and grapes to support our upcoming bulk distribution and processing
                      operations. We aim to partner with reliable suppliers, farmers, or distributors
                      who can consistently deliver high-quality, farm-fresh produce that meets our
                      grading, freshness, and packaging standards.
                    </div>

                    <div className={styles.attachmentsRow}>
                      <div className={styles.attachmentChip}>
                        📄 Certificate from FMCG and Guideline
                      </div>
                      <div className={styles.attachmentChip}>📄 ProductGuideline</div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className={styles.seeMore}
                onClick={() => setExpanded(false)}
              >
                See less ▲
              </button>
            </>
          )}
      </div>
    </div>
  );
};

export default TopPanel;


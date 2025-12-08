import React, { useState } from 'react';
import styles from '../rfq-quote.module.css';

type TopPanelProps = {
  isViewRfq?: boolean;
  isChangeRequest?: boolean;
};

const TopPanel: React.FC<TopPanelProps> = ({ isViewRfq = false, isChangeRequest = false }) => {
  const [expanded, setExpanded] = useState(false);

  const preferredVendorLocation =
    'New York City, New York, Los Angeles, California, Chicago, Illinois';

  return (
    <div className={styles.topWrapper}>
      <div className={isChangeRequest ? styles.changeRequestStatusRow : styles.statusRow}>
        <div className={styles.statusChips}>
          <span className={`${styles.chip} ${styles.chipActive}`}>Active</span>
          <span className={styles.chip}>Open RFQ</span>
          <span className={styles.chip}>For PPD</span>
        </div>
        {isViewRfq ? (
          <div className={styles.statusActions}>
            <button type="button" className={styles.iconButton} aria-label="Message">
              <span aria-hidden>💬</span>
            </button>
            <button type="button" className={styles.iconButton} aria-label="More options">
              <span aria-hidden>⋮</span>
            </button>
          </div>
        ) : (
          <span className={styles.expiryPill}>Expiring in 3 More Days</span>
        )}
      </div>

      {isChangeRequest && (
        <div className={styles.changeRequestCard}>
          <div className={styles.changeRequestHeader}>
            <div className={styles.changeRequestTitle}>Change Request</div>
            <div className={styles.changeRequestActions}>
              <button type="button" className={styles.actionButton}>
                <span aria-hidden className={styles.actionIcon}>
                  🧾
                </span>
                Update Quotation
              </button>
              <button type="button" className={styles.actionButton}>
                <span aria-hidden className={styles.actionIcon}>
                  💬
                </span>
                Reply on Chat
              </button>
            </div>
          </div>
          <div className={styles.changeRequestBody}>
            <div className={styles.changeRequestMeta}>
              <div className={styles.changeRequestName}>Buyer Business Name</div>
              <div className={styles.changeRequestTime}>20 Minutes Ago</div>
            </div>
            <div className={styles.changeRequestText}>
              Can you please update your price and timeline to ₹35,000 and 20 days? We have a delivery deadline
              on 15 March, so we’re looking for someone who can complete it within this timeline.
            </div>
          </div>
        </div>
      )}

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


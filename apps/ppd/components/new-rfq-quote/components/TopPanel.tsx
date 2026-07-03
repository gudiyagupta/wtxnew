import React, { useState } from 'react';
import moment from 'moment';
import styles from '../rfq-quote.module.css';
import BuyerProfileModal from './BuyerProfileModal';

type TopPanelProps = {
  isViewRfq?: boolean;
  isChangeRequest?: boolean;
  rfqData?: any;
  onUpdateQuotation?: () => void;
};

const TopPanel: React.FC<TopPanelProps> = ({ isViewRfq = false, isChangeRequest = false, rfqData, onUpdateQuotation }) => {
  const [expanded, setExpanded] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const formatAddress = (address: any) => {
    if (!address) return '';
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.pincode,
    ].filter(Boolean);
    return parts.join(' ');
  };

  const formatDate = (date: string) => {
    if (!date) return '';
    return moment(date).format('MM/DD/YYYY, HH:mm');
  };

  const buyerName = rfqData?.buyerName || rfqData?.businessName || 'Buyer Company Pvt. LTD';
  const buyerImage = rfqData?.buyerImage;
  const buyerRating = rfqData?.buyerRating || 5;
  const buyerAddress = formatAddress(rfqData?.buyerAddress) || '258 Eastport Manor Road Juárez United States Brookhaven New York 11949';
  const rfqId = rfqData?.id || 'RFQ423234';
  const quantity = rfqData?.quantity || '1000';
  const rfqRaisedDate = formatDate(rfqData?.createdAt);
  const integrityTracker = rfqData?.integrityTracker ? 'Yes' : 'No';
  const expectedDeliveryDate = formatDate(rfqData?.expectedDeliveryDate);
  const expectedPrice = rfqData?.expectedPrice ? `$${rfqData.expectedPrice}` : '$50';
  const preferredVendorLocation = (() => {
    const details = rfqData?.preferredLocationDetails;
    if (Array.isArray(details) && details.length > 0) {
      return details
        .map((d: any) => [d?.city, d?.state, d?.country].filter(Boolean).join(', '))
        .filter(Boolean)
        .join(' | ');
    }
    return rfqData?.preferredLocation || 'New York City, New York, Los Angeles, California, Chicago, Illinois';
  })();
  const productName = rfqData?.productName || 'Fresh Apple and Grapes Procurement';
  const detailRequirements = rfqData?.detailRequirements || 'N/A';
  const attachments = rfqData?.attachments || [];

  const renderStars = (rating: number) => {
    return '★'.repeat(Math.floor(rating || 5));
  };

  const handleViewProfile = () => {
    if (!rfqData?.buyerId) {
      console.error('Buyer ID not available');
      return;
    }
    setIsProfileModalOpen(true);
  };

  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
  };

  // Extract change request data (it's an array)
  const changeRequestArray = Array.isArray(rfqData?.changeRequest) ? rfqData.changeRequest : [];
  const firstChangeRequest = changeRequestArray?.[0];
  const shouldShowChangeRequest = isChangeRequest && !!firstChangeRequest?.message;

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

      {shouldShowChangeRequest && (
        <div className={styles.changeRequestCard}>
          <div className={styles.changeRequestHeader}>
            <div className={styles.changeRequestTitle}>Change Request</div>
            <div className={styles.changeRequestActions}>
              {onUpdateQuotation && (
                <button type="button" className={styles.actionButton} onClick={onUpdateQuotation}>
                  <span aria-hidden className={styles.actionIcon}>
                    🧾
                  </span>
                  Update Quotation
                </button>
              )}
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
              <div className={styles.changeRequestName}>{rfqData?.buyerName || rfqData?.businessName || 'Buyer'}</div>
              <div className={styles.changeRequestTime}>
                {firstChangeRequest.read ? 'Read' : 'Unread'}
              </div>
            </div>
            <div className={styles.changeRequestText}>
              {firstChangeRequest.message}
            </div>
          </div>
        </div>
      )}

      <div className={styles.sellerCard}>
        <span className={styles.verifiedBadge}>✔ Verified Profile</span>

        <div className={styles.sellerTopRow}>
          <div className={styles.sellerInfo}>
            {buyerImage ? (
              <img src={buyerImage} alt={buyerName} className={styles.sellerAvatar} style={{ borderRadius: '8px', width: '48px', height: '48px', objectFit: 'cover' }} />
            ) : (
              <div className={styles.sellerAvatar}>{buyerName?.charAt(0)?.toUpperCase() || 'WT'}</div>
            )}
            <div>
              <div className={styles.sellerTitle}>
                {buyerName}
                <span className={styles.stars}>{renderStars(buyerRating)}</span>
              </div>
              <div className={styles.sellerAddress}>
                {buyerAddress}
              </div>
            </div>
          </div>
          <button className={styles.viewProfile} onClick={handleViewProfile}>View Profile</button>
        </div>

        <div className={styles.sellerGrid}>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>RFQ ID</span>
            <span className={styles.gridValue}>{rfqId}</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Qty for quote</span>
            <span className={styles.gridValue}>{quantity}</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>RFQ Raised Date</span>
            <span className={styles.gridValue}>{rfqRaisedDate || '10/30/2025, 18:00'}</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Integrity Tracker Required</span>
            <span className={styles.gridValue}>{integrityTracker}</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Expected Delivery Date</span>
            <span className={styles.gridValue}>{expectedDeliveryDate || '11/30/2025, 18:00'}</span>
          </div>
          <div className={styles.sellerGridItem}>
            <span className={styles.gridLabel}>Expected Price</span>
            <span className={styles.gridValue}>{expectedPrice}</span>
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
                      {productName}
                    </div>
                    <div className={styles.requirementBody}>
                      {detailRequirements}
                    </div>

                    {attachments.length > 0 && (
                      <div className={styles.attachmentsRow}>
                        {attachments.map((att: any, index: number) => (
                          <div key={index} className={styles.attachmentChip}>
                            📄 {att.name || att.desc || `Attachment ${index + 1}`}
                          </div>
                        ))}
                      </div>
                    )}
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

      {/* Profile Modal */}
      {rfqData?.buyerId && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={handleCloseProfileModal}
          buyerId={rfqData.buyerId}
          userType="buyer"
        />
      )}
    </div>
  );
};

export default TopPanel;


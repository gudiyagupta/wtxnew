'use client';

import { useState } from 'react';
import moment from 'moment';
import { ChevronUp, ChevronDown } from 'lucide-react';
import styles from './rfq-details-card.module.css';

interface RfqDetailsCardProps {
  rfqDetails?: {
    id?: string;
    createdAt?: string;
    expectedDeliveryDate?: string;
    quantity?: number;
    unit?: string;
    integrityTracker?: boolean;
    transportedBy?: string; // Preferred transport type for TransxRFQ
    address?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
    };
    deliveryAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
    };
    buyerName?: string;
    phoneNumber?: string;
    preferredLocation?: string;
    productName?: string;
    detailRequirements?: string;
    productUnitPrice?: number;
    attachments?: Array<{
      id?: string;
      name?: string;
      type?: string;
      url?: string;
    }>;
  };
  sourcing?: string; // 'SellerRFQ' | 'TransxRFQ' | 'PpdrRFQ'
}

export default function RfqDetailsCard({
  rfqDetails,
  sourcing,
}: RfqDetailsCardProps) {
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const isTransxRFQ = sourcing === 'TransxRFQ';

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return moment(dateString).format('MM/DD/YYYY, HH:mm');
  };

  const formatAddress = () => {
    if (!rfqDetails?.address) return 'N/A';
    const addr = rfqDetails.address;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.zipCode,
      addr.country,
    ].filter(Boolean);
    return parts.join(' ') || 'N/A';
  };

  const formatAddressLine1 = () => {
    if (!rfqDetails?.address) return '';
    const addr = rfqDetails.address;
    const parts = [addr.addressLine1, addr.city].filter(Boolean);
    return parts.join(' ') || '';
  };

  const formatAddressLine2 = () => {
    if (!rfqDetails?.address) return '';
    const addr = rfqDetails.address;
    const parts = [addr.country, addr.state, addr.zipCode].filter(Boolean);
    return parts.join(' ') || '';
  };

  // Format delivery address for TransxRFQ (used in quote card, kept for optional display)
  const formatDeliveryAddress = () => {
    if (!rfqDetails?.deliveryAddress) return '';
    const addr = rfqDetails.deliveryAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.zipCode,
      addr.country,
    ].filter(Boolean);
    return parts.join(' ');
  };

  // Format transport type for display
  const formatTransportType = () => {
    if (!rfqDetails?.transportedBy) return 'N/A';
    const type = rfqDetails.transportedBy.toLowerCase();
    if (type === 'road') return 'Road Transport';
    if (type === 'air') return 'Air Transport';
    if (type === 'sea') return 'Sea Transport';
    if (type === 'rail') return 'Rail Transport';
    // Handle comma-separated values (e.g., "Road Transport, Courier")
    if (rfqDetails.transportedBy.includes(',')) {
      return rfqDetails.transportedBy;
    }
    return rfqDetails.transportedBy;
  };

  return (
    <div className={styles.rfqDetailsSection}>
      {/* Header Banner - Outside the box */}
      <div className={styles.rfqDetailsHeader}>
        <h2 className={styles.rfqDetailsTitle}>RFQ Details</h2>
      </div>
      
      {/* Content Box */}
      <div className={styles.rfqDetailsContainer}>
        {/* Left Column - RFQ Details */}
        <div className={styles.rfqDetailsLeft}>
          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>RFQ ID:</span>
            <span className={styles.rfqDetailValue}>
              {rfqDetails?.id || 'N/A'}
            </span>
          </div>

          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>RFQ Raised Date:</span>
            <span className={styles.rfqDetailValue}>
              {formatDate(rfqDetails?.createdAt)}
            </span>
          </div>

          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>
              Expected Delivery Date:
            </span>
            <span className={styles.rfqDetailValue}>
              {formatDate(rfqDetails?.expectedDeliveryDate)}
            </span>
          </div>
          {/* SellerRFQ: show Qty/Integrity in See More; TransxRFQ handled on right */}
          {!isTransxRFQ && showMoreDetails && (
            <>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Qty for quote:</span>
                <span className={styles.rfqDetailValue}>
                  {rfqDetails?.quantity || 0} {rfqDetails?.unit || ''}
                </span>
              </div>

              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>
                  Integrity Tracker Required:
                </span>
                <span className={styles.rfqDetailValue}>
                  {rfqDetails?.integrityTracker ? 'Yes' : 'No'}
                </span>
              </div>
            </>
          )}

          {/* Show More Button - Only when there are extra details */}
          {(rfqDetails?.preferredLocation ||
            rfqDetails?.detailRequirements ||
            (rfqDetails?.attachments && rfqDetails.attachments.length > 0)) && (
            <button
              className={styles.showMoreButton}
              onClick={() => setShowMoreDetails(!showMoreDetails)}
            >
              {showMoreDetails ? (
                <>
                  <span>See less</span>
                  <ChevronUp size={16} />
                </>
              ) : (
                <>
                  <span>See More</span>
                  <ChevronDown size={16} />
                </>
              )}
            </button>
          )}
        </div>

        {/* Right Column - Conditional layout */}
        {isTransxRFQ ? (
          <div className={styles.rfqDetailsRight}>
            

            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>Qty for quote:</span>
              <span className={styles.rfqDetailValue}>
                {rfqDetails?.quantity || 0} {rfqDetails?.unit || ''}
              </span>
            </div>

            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>
                Integrity Tracker Required:
              </span>
              <span className={styles.rfqDetailValue}>
                {rfqDetails?.integrityTracker ? 'Yes' : 'No'}
              </span>
            </div>

            {formatTransportType() && (
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>
                  Preferred Transport Type:
                </span>
                <span className={styles.rfqDetailValue}>
                  {formatTransportType()}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className={styles.rfqDetailsRight}>
            <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>

            <div className={styles.addressLines}>
              <div className={styles.addressLine}>{formatAddressLine1()}</div>
              <div className={styles.addressLine}>{formatAddressLine2()}</div>
            </div>

            {/* <div className={styles.contactPerson}>
              {rfqDetails?.buyerName || 'N/A'}
            </div> */}
          </div>
        )}
      </div>

      {/* Expanded Details (Show More) */}
      {showMoreDetails && (
        <div className={styles.expandedDetails}>
          {/* Preferred Vendor Location */}
          {rfqDetails?.preferredLocation && (
            <div className={styles.preferredLocationSection}>
              <h3 className={styles.sectionTitle}>Preferred Vendor Location</h3>
              <p className={styles.preferredLocationText}>
                {rfqDetails.preferredLocation}
              </p>
            </div>
          )}

          {/* Product/Procurement Details */}
          {rfqDetails?.detailRequirements && (
            <div className={styles.procurementSection}>
              <h3 className={styles.sectionTitle}>
                {rfqDetails?.productName || 'Product Procurement'}
              </h3>
              <p className={styles.procurementDescription}>
                {rfqDetails.detailRequirements}
              </p>
            </div>
          )}

          {/* Attached Documents */}
          {rfqDetails?.attachments && rfqDetails.attachments.length > 0 && (
            <div className={styles.attachmentsSection}>
              <h3 className={styles.sectionTitle}>Attached Documents</h3>
              <div className={styles.attachmentsList}>
                {rfqDetails.attachments.map((attachment, index) => {
                  const fileExtension =
                    attachment.url?.split('.').pop()?.toLowerCase() || '';
                  const fileName = attachment.name || attachment.url || '';
                  const lowerFileName = fileName.toLowerCase();

                  // Determine file type
                  const isPDF =
                    fileExtension === 'pdf' ||
                    attachment.type === 'pdf' ||
                    lowerFileName.endsWith('.pdf');
                  const isWord =
                    fileExtension === 'doc' ||
                    fileExtension === 'docx' ||
                    attachment.type === 'word' ||
                    attachment.type === 'doc' ||
                    attachment.type === 'docx' ||
                    lowerFileName.endsWith('.doc') ||
                    lowerFileName.endsWith('.docx');
                  const isImage =
                    attachment.type === 'image' ||
                    ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(
                      fileExtension
                    );

                  // Get attachment icon class and letter
                  let iconClass = styles.attachmentIconDefault;
                  let iconLetter = '?';

                  if (isPDF) {
                    iconClass = styles.attachmentIconPdf;
                    iconLetter = 'A';
                  } else if (isWord) {
                    iconClass = styles.attachmentIconWord;
                    iconLetter = 'W';
                  } else if (isImage) {
                    iconClass = styles.attachmentIconImage;
                    iconLetter = 'I';
                  }

                  return (
                    <a
                      key={attachment.id || index}
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.attachmentLink}
                    >
                      <div className={iconClass}>
                        <span className={styles.attachmentIconLetter}>
                          {iconLetter}
                        </span>
                      </div>
                      <span className={styles.attachmentName}>
                        {attachment.name || `Document ${index + 1}`}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

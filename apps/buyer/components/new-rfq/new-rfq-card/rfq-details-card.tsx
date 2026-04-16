'use client';

import { useState } from 'react';
import moment from 'moment';
import { ChevronUp, ChevronDown } from 'lucide-react';
import styles from './rfq-details-card.module.css';
import { AttachmentList } from './attachment-List';

interface RfqDetailsCardProps {
  rfqDetails?: {
    id?: string;
    createdAt?: string;
    expectedDeliveryDate?: string;
    quantity?: number;
    unit?: string;
    totalNewQuote?: number;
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
    pickupAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
      phone?: string;
    };
    pickUpAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
      phone?: string;
    };
    deliveryaddress?: {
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
  const isPpdrRFQ = sourcing === 'PpdrRFQ';

  const formatQuoteQuantity = (preferTotalNewQuote = false) => {
    const quantityValue = preferTotalNewQuote
      ? rfqDetails?.totalNewQuote ?? rfqDetails?.quantity ?? 0
      : rfqDetails?.quantity ?? 0;
    const unit = rfqDetails?.unit?.trim() || '';

    return unit ? `${quantityValue} ${unit}` : `${quantityValue}`;
  };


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

  const getBuyerName = () => rfqDetails?.buyerName || 'N/A';

  const formatBuyerPhone = () => {
    const phone =
      rfqDetails?.phoneNumber ||
      rfqDetails?.pickupAddress?.phone ||
      rfqDetails?.pickUpAddress?.phone ||
      '';
    if (!phone) return 'N/A';
    return phone.startsWith('+') ? phone : `+${phone}`;
  };

  // Format delivery address for TransxRFQ (used in quote card, kept for optional display)
  const formatDeliveryAddress = () => {
    if (!rfqDetails?.deliveryaddress) return '';
    const addr = rfqDetails.deliveryaddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.zipCode,
      addr.country,
    ].filter(Boolean);
    return parts.join(', ');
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
      {/* Main Card Container */}
      <div className={`${styles.rfqDetailsCard} ${showMoreDetails ? styles.rfqDetailsCardExpanded : ''}`}>
        {/* Header */}
        <div className={styles.rfqDetailsHeader}>
          <h2 className={styles.rfqDetailsTitle}>RFQ Details</h2>
        </div>

        {/* Top Section - Always Visible */}
        <div className={styles.rfqDetailsContainer}>
          {/* Left Column - RFQ Details */}
          <div className={styles.rfqDetailsLeft}>
            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>RFQ ID</span>
              <span className={styles.rfqDetailLabel}>
                {rfqDetails?.id || 'N/A'}
              </span>
            </div>

            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>RFQ Raised Date</span>
              <span className={styles.rfqDetailLabel}>
                {formatDate(rfqDetails?.createdAt)}
              </span>
            </div>

            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>
                Expected Delivery Date
              </span>
              <span className={styles.rfqDetailLabel}>
                {formatDate(rfqDetails?.expectedDeliveryDate)}
              </span>
            </div>
            {/* SellerRFQ: show Qty/Integrity in See More; TransxRFQ handled on right */}
            {!isTransxRFQ && (
              <>
                <div className={styles.rfqDetailRow}>
                  <span className={styles.rfqDetailLabel}>Qty for quote</span>
                  <span className={styles.rfqDetailLabel}>
                    {formatQuoteQuantity(true)}
                  </span>
                </div>

                <div className={styles.rfqDetailRow}>
                  <span className={styles.rfqDetailLabel}>
                    Integrity Tracker Required
                  </span>
                  <span className={styles.rfqDetailLabel}>
                    {rfqDetails?.integrityTracker ? 'Yes' : 'No'}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right Column - Conditional layout */}
          {isTransxRFQ ? (
            <div className={styles.rfqDetailsRight}>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Qty for quote</span>
                <span className={styles.rfqDetailValue}>
                  {formatQuoteQuantity()}                
                </span>
              </div>

              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>
                  Integrity Tracker Required
                </span>
                <span className={styles.rfqDetailValue}>
                  {rfqDetails?.integrityTracker ? 'Yes' : 'No'}
                </span>
              </div>

              {formatTransportType() && (
                <div className={styles.rfqDetailRow}>
                  <span className={styles.rfqDetailLabel}>
                    Preferred Transport Type
                  </span>
                  <span className={styles.rfqDetailValue}>
                    {formatTransportType()}
                  </span>
                </div>
              )}
            </div>
          ) : !isPpdrRFQ ? (
            <div className={styles.rfqDetailsRight}>
              <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>

              <div className={styles.addressLines}>
                <div className={styles.rfqDetailValue}>
                  {formatAddressLine1() || formatDeliveryAddress()}
                </div>
                <div className={styles.rfqDetailValue}>
                  {formatAddressLine2()}
                </div>
              </div>
              <div className={styles.addressLines}>
                <div className={styles.rfqDetailValue}>
                  Buyer User: {getBuyerName()}
                </div>
                <div className={styles.rfqDetailValue}>
                  Buyer Number: {formatBuyerPhone()}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Expanded Details (Hidden by default) */}
        <div className={styles.expandedDetails}>
          {/* Preferred Vendor Location */}
          {rfqDetails?.preferredLocation && (
            <div className={styles.preferredLocationSection}>
              <h3 className={styles.sectionTitle}>Preferred Vendor Location</h3>
              <p
                className={`${styles.preferredLocationText} ${styles.procurementDescription}`}
              >
                {rfqDetails.preferredLocation}
              </p>
              <hr className={styles.horizontalRule} />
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
            <AttachmentList attachments={rfqDetails?.attachments} />
          )}
        </div>

        {/* Show More Button - Always at bottom */}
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
                  <span>See more</span>
                  <ChevronDown size={16} />
                </>
              )}
            </button>
          )}
      </div>
    </div>
  );
}

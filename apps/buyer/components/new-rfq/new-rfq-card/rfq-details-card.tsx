'use client';

import { useState } from 'react';
import moment from 'moment';
import { ChevronUp, ChevronDown } from 'lucide-react';
import styles from './rfq-details-card.module.css';
import { AttachmentList } from './attachment-List';
import { useConvertedPrice } from 'apps/buyer/utils/currency';

interface RfqDetailsCardProps {
  rfqDetails?: {
    id?: string;
    createdAt?: string;
    expectedDeliveryDate?: string;
    expectedPrice?: number | string;
    exceptedAmount?: number | string;
    quantity?: number;
    unit?: string;
    totalNewQuote?: number;
    integrityTracker?: boolean;
    requiredTracker?: boolean;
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
    __typename?: string;
  };
  sourcing?: string; // 'SellerRFQ' | 'TransxRFQ' | 'PpdrRFQ'
}

export default function RfqDetailsCard({
  rfqDetails,
  sourcing,
}: RfqDetailsCardProps) {
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const { convertPrice } = useConvertedPrice();
  const isTransxRFQ = sourcing === 'TransxRFQ';
  const isSellerRFQ = sourcing === 'SellerRFQ';
  const pickupAddress = rfqDetails?.pickupAddress || rfqDetails?.pickUpAddress;
  const deliveryAddress =
    rfqDetails?.deliveryAddress ||
    rfqDetails?.deliveryaddress ||
    rfqDetails?.address;

  const formatQuoteQuantity = () => {
    const quantityValue = rfqDetails?.quantity ?? 0;
    const unit = rfqDetails?.unit?.trim() || '';

    return unit ? `${quantityValue} ${unit}` : `${quantityValue}`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const parsedDate = moment.utc(dateString, moment.ISO_8601, true);
    if (!parsedDate.isValid()) {
      return String(dateString);
    }
    return parsedDate.format('MM/DD/YYYY, HH:mm');
  };

  const hasAddressValue = (address?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  }) => {
    if (!address) return false;

    return Boolean(
      [
        address.addressLine1,
        address.addressLine2,
        address.city,
        address.state,
        address.zipCode,
        address.country,
      ].filter(Boolean).length
    );
  };

  const getAddressLines = (address?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  }) => {
    if (!address) {
      return {
        line1: 'N/A',
        line2: '',
      };
    }

    const line1 = [
      address.addressLine1,
      address.addressLine2,
      address.city,
    ]
      .filter(Boolean)
      .join(' ');

    const line2 = [
      address.country,
      address.state,
      address.zipCode,
    ]
      .filter(Boolean)
      .join(' ');

    if (!line1 && !line2) {
      return {
        line1: 'N/A',
        line2: '',
      };
    }

    if (!line1) {
      return {
        line1: line2,
        line2: '',
      };
    }

    return {
      line1,
      line2,
    };
  };

  const formatTransportType = () => {
    if (!rfqDetails?.transportedBy) return 'N/A';
    const type = rfqDetails.transportedBy.toLowerCase();
    if (type === 'road') return 'Road Transport';
    if (type === 'air') return 'Air Transport';
    if (type === 'sea') return 'Sea Transport';
    if (type === 'rail') return 'Rail Transport';
    if (rfqDetails.transportedBy.includes(',')) {
      return rfqDetails.transportedBy;
    }
    return rfqDetails.transportedBy;
  };

  const formatExpectedPrice = () => {
const price =
        rfqDetails?.expectedPrice ??
        rfqDetails?.exceptedAmount ??
        (rfqDetails?.productUnitPrice != null
          ? Number(rfqDetails.productUnitPrice) * Number(rfqDetails?.quantity ?? 0)
          : undefined);
    if (price == null) return 'N/A';
    return convertPrice(price);
  };

  const hasPickupAddress = hasAddressValue(pickupAddress);
  const hasDeliveryAddress = hasAddressValue(deliveryAddress);
  const showSellerAddress = isSellerRFQ && hasDeliveryAddress;
  const showTransxAddresses =
    isTransxRFQ && (hasPickupAddress || hasDeliveryAddress);
  const showRightColumn = showSellerAddress || showTransxAddresses;
  const pickupAddressLines = getAddressLines(pickupAddress);
  const deliveryAddressLines = getAddressLines(deliveryAddress);

  return (
    <div className={styles.rfqDetailsSection}>
      {/* Main Card Container */}
      <div
        className={`${styles.rfqDetailsCard} ${showMoreDetails ? styles.rfqDetailsCardExpanded : ''}`}
      >
        {/* Header */}
        <div className={styles.rfqDetailsHeader}>
          <h2 className={styles.rfqDetailsTitle}>RFQ Details</h2>
        </div>

        {/* Top Section - Always Visible */}
        <div
          className={`${styles.rfqDetailsContainer} ${!showRightColumn ? styles.rfqDetailsContainerSingleColumn : ''}`}
        >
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
                Expected Delivery {rfqDetails?.__typename === "InvitedRFQ" ? "Days" : "Date"}
              </span>
              <span className={styles.rfqDetailLabel}>
                {formatDate(rfqDetails?.expectedDeliveryDate)}
              </span>
            </div>

            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>Qty for quote</span>
              <span className={styles.rfqDetailLabel}>
                {formatQuoteQuantity()}
              </span>
            </div>

            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqDetailLabel}>Expected Price</span>
              <span className={styles.rfqDetailLabel}>
                {formatExpectedPrice()}
              </span>
            </div>

            {!isTransxRFQ && (
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>
                  Integrity Tracker Required
                </span>
                <span className={styles.rfqDetailLabel}>
                  {rfqDetails?.integrityTracker ?? rfqDetails?.requiredTracker ? 'Yes' : 'No'}
                </span>
              </div>
            )}

            {isTransxRFQ && (
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>
                  Preferred Transport Type
                </span>
                <span className={styles.rfqDetailLabel}>
                  {formatTransportType()}
                </span>
              </div>
            )}
          </div>

          {/* Right Column - Conditional layout */}
          {showTransxAddresses ? (
            <div className={styles.rfqDetailsRight}>
              {hasPickupAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Pickup Address</h2>
                  <div className={styles.addressLines}>
                    <div className={styles.rfqDetailValue}>
                      {pickupAddressLines.line1}
                    </div>
                    {pickupAddressLines.line2 && (
                      <div className={styles.rfqDetailValue}>
                        {pickupAddressLines.line2}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {hasDeliveryAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>
                  <div className={styles.addressLines}>
                    <div className={styles.rfqDetailValue}>
                      {deliveryAddressLines.line1}
                    </div>
                    {deliveryAddressLines.line2 && (
                      <div className={styles.rfqDetailValue}>
                        {deliveryAddressLines.line2}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : showSellerAddress ? (
            <div className={styles.rfqDetailsRight}>
              <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>

              <div className={styles.addressLines}>
                <div className={styles.rfqDetailValue}>
                  {deliveryAddressLines.line1}
                </div>
                {deliveryAddressLines.line2 && (
                  <div className={styles.rfqDetailValue}>
                    {deliveryAddressLines.line2}
                  </div>
                )}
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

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
    shipmentType?: string;
    headcount?: number | string;
    avgWeightPerAnimal?: number | string;
    species?: string;
    breed?: string;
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
      contactName?: string;
      contactPhone?: string;
    };
    pickUpAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
      phone?: string;
      contactName?: string;
      contactPhone?: string;
    };
    deliveryaddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
      contactName?: string;
      contactPhone?: string;
    };
    deliveryAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
      contactName?: string;
      contactPhone?: string;
    };
    additionalNotes?:string;
    buyerName?: string;
    sellerName?: string;
    transxName?: string;
    phoneNumber?: string;
    preferredLocation?: string;
    preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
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
  const isHeadUnit = rfqDetails?.unit?.trim().toLowerCase() === 'head';
  const isLivestockShipment = (() => {
    const normalizedShipmentType = String(rfqDetails?.shipmentType || '')
      .toLowerCase()
      .replace(/[_\s-]+/g, '');
    if (normalizedShipmentType.includes('livestock')) return true;

    // Fallback for older payloads where livestock details are appended in notes.
    const normalizedDetails = String(rfqDetails?.detailRequirements || '').toLowerCase();
    return normalizedDetails.includes('livestock transport details');
  })();
  const isPpdrRFQ = sourcing === 'PpdrRFQ';
  const isSellerRFQ = sourcing === 'SellerRFQ';
  const pickupAddress = rfqDetails?.pickupAddress || rfqDetails?.pickUpAddress;
  const deliveryAddress =
    rfqDetails?.deliveryAddress ||
    rfqDetails?.deliveryaddress ||
    rfqDetails?.address;

  const formatQuoteQuantity = () => {
    const quantityValue = rfqDetails?.quantity ?? 0;
    const unit = (rfqDetails?.unit?.trim() || '').replace(/_/g, ' ');

    return unit ? `${quantityValue} ${unit}` : `${quantityValue}`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const parsedDate = moment.utc(dateString, moment.ISO_8601, true);
    if (!parsedDate.isValid()) {
      return String(dateString);
    }
    return parsedDate.format('MM/DD/YYYY');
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

  const formatHeadcount = () => {
    const value = rfqDetails?.headcount;
    if (value === null || value === undefined || value === '') return '-';
    return `${value} Head`;
  };

  const formatAverageWeight = () => {
    const value = rfqDetails?.avgWeightPerAnimal;
    if (value === null || value === undefined || value === '') return '-';
    const normalized = String(value).trim();
    if (/kg$/i.test(normalized)) return normalized;
    return `${normalized} kg`;
  };

  const getPickupAddress = () =>
    rfqDetails?.pickupAddress || rfqDetails?.pickUpAddress;

  const getDeliveryAddress = () =>
    rfqDetails?.deliveryaddress || rfqDetails?.deliveryAddress;
  const hasLivestockAddresses = Boolean(getPickupAddress() || getDeliveryAddress());

  const getAddressFirmName = (address?: any) =>
    address?.firmName ||
    address?.companyName ||
    address?.businessName ||
    address?.name ||
    rfqDetails?.transxName ||
    rfqDetails?.sellerName ||
    rfqDetails?.buyerName ||
    'N/A';

  const getAddressContactPerson = (address?: any) =>
    address?.contactName ||
    address?.contactPerson ||
    address?.name ||
    rfqDetails?.buyerName ||
    'N/A';

  const getAddressPhone = (address?: any) => {
    const phone =
      address?.contactPhone ||
      address?.contactNumber ||
      address?.mobileNumber ||
      address?.phone ||
      rfqDetails?.phoneNumber ||
      '';
    if (!phone) return 'N/A';
    return phone.startsWith('+') ? phone : `+${phone}`;
  };

  const getAddressPrimaryLine = (address?: any) => {
    if (!address) return 'N/A';
    const line = [address.addressLine1, address.addressLine2]
      .filter(Boolean)
      .join(' ');
    return line || 'N/A';
  };

  const getAddressSecondaryLine = (address?: any) => {
    if (!address) return 'N/A';
    const line = [
      address.country,
      address.city,
      address.state,
      address.zipCode || address.postalCode,
    ]
      .filter(Boolean)
      .join(' ');
    return line || 'N/A';
  };

  const getRequirementText = () => {
    const raw = String(
      rfqDetails?.detailRequirements || rfqDetails?.additionalNotes || ''
    );
    if (!raw) return '';
    if (!isLivestockShipment) return raw;

    // Older payloads can append livestock detail metadata in the same notes block.
    // Keep only buyer requirement instructions in this section.
    return raw
      .replace(/\s*livestock\s+transport\s+details\s*[:\-][\s\S]*$/i, '')
      .trim() || 'N/A';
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

  const cleanAddressValue = (value?: string | null) => {
    const text = (value ?? '').toString().trim();
    return text && text.toLowerCase() !== 'n/a' ? text : '';
  };

  const getAddressLabelName = (address?: any) =>
    cleanAddressValue(address?.addressLableName);

  const getAddressContactNameValue = (address?: any) =>
    cleanAddressValue(
      address?.contactName || address?.contactPerson || address?.name
    );

  const getAddressContactPhoneValue = (address?: any) => {
    const phone = cleanAddressValue(
      address?.phoneNumber || address?.phone || address?.contactPhone
    );
    if (!phone) return '';
    return phone.startsWith('+') ? phone : `+${phone}`;
  };

  const getAddressEmailValue = (address?: any) =>
    cleanAddressValue(address?.email);

  const isDefaultAddress = (address?: any) => {
    const value = address?.isDefault;
    return value === true || value === 'true' || value === 1;
  };

  const renderAddressHeadExtras = (address?: any) => {
    const label = getAddressLabelName(address);
    if (!isDefaultAddress(address) && !label) return null;
    return (
      <>
        {isDefaultAddress(address) && (
          <span className={styles.defaultBadge}>Default Address</span>
        )}
        {label && <div className={styles.addressMetaLabel}>{label}</div>}
      </>
    );
  };

  const renderAddressContactExtras = (address?: any) => {
    const name = getAddressContactNameValue(address);
    const phone = getAddressContactPhoneValue(address);
    const email = getAddressEmailValue(address);
    if (!name && !phone && !email) return null;
    return (
      <>
        {(name || phone) && (
          <div className={styles.addressContactLine}>
            {[name, phone].filter(Boolean).join(' | ')}
          </div>
        )}
        {email && <div className={styles.rfqDetailValue}>{email}</div>}
      </>
    );
  };

  const hasPickupAddress = hasAddressValue(pickupAddress);
  const hasDeliveryAddress = hasAddressValue(deliveryAddress);
  const showSellerAddress = isSellerRFQ && (hasPickupAddress || hasDeliveryAddress);
  const showTransxAddresses =
    isTransxRFQ && (hasPickupAddress || hasDeliveryAddress);
  const showRightColumn = showSellerAddress || showTransxAddresses;
  const pickupAddressLines = getAddressLines(pickupAddress);
  const deliveryAddressLines = getAddressLines(deliveryAddress);

  return (
    <div className={styles.rfqDetailsSection}>
      {/* Main Card Container */}
      <div
        className={`${styles.rfqDetailsCard} ${showMoreDetails ? styles.rfqDetailsCardExpanded : ''} ${
          isLivestockShipment && hasLivestockAddresses
            ? styles.rfqDetailsCardLivestock
            : ''
        }`}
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

            {!isTransxRFQ && !isHeadUnit && !isLivestockShipment && (
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>
                  Integrity Tracker Required
                </span>
                <span className={styles.rfqDetailLabel}>
                  {rfqDetails?.integrityTracker ?? rfqDetails?.requiredTracker ? 'Yes' : 'No'}
                </span>
              </div>
            )}

            {isTransxRFQ && !isLivestockShipment && !isHeadUnit && (
              <>
                <div className={styles.rfqDetailRow}>
                  <span className={styles.rfqDetailLabel}>
                    Integrity Tracker Required
                  </span>
                  <span className={styles.rfqDetailLabel}>
                    {rfqDetails?.integrityTracker ? 'Yes' : 'No'}
                  </span>
                </div>

                <div className={styles.rfqDetailRow}>
                  <span className={styles.rfqDetailLabel}>
                    Preferred Transport Type
                  </span>
                  <span className={styles.rfqDetailLabel}>
                    {formatTransportType()}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right Column - Conditional layout */}
          {isTransxRFQ && !isLivestockShipment && !isHeadUnit ? (
            <div className={styles.rfqDetailsRight}>
              {hasPickupAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Pickup Address</h2>
                  {renderAddressHeadExtras(pickupAddress)}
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
                  {renderAddressContactExtras(pickupAddress)}
                </div>
              )}

              {hasDeliveryAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>
                  {renderAddressHeadExtras(deliveryAddress)}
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
                  {renderAddressContactExtras(deliveryAddress)}
                </div>
              )}
            </div>
          ) : showTransxAddresses ? (
            <div className={styles.rfqDetailsRight}>
              {hasPickupAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Pickup Address</h2>
                  {renderAddressHeadExtras(pickupAddress)}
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
                  {renderAddressContactExtras(pickupAddress)}
                </div>
              )}

              {hasDeliveryAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>
                  {renderAddressHeadExtras(deliveryAddress)}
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
                  {renderAddressContactExtras(deliveryAddress)}
                </div>
              )}
            </div>
          ) : showSellerAddress ? (
            <div className={styles.rfqDetailsRight}>
              {hasPickupAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Pickup Address</h2>
                  {renderAddressHeadExtras(pickupAddress)}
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
                  {renderAddressContactExtras(pickupAddress)}
                </div>
              )}

              {hasDeliveryAddress && (
                <div className={styles.addressSection}>
                  <h2 className={styles.deliveryAddressTitle}>Delivery Address</h2>
                  {renderAddressHeadExtras(deliveryAddress)}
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
                  {renderAddressContactExtras(deliveryAddress)}
                </div>
              )}
            </div>
          ) : null}
        </div>

        {isLivestockShipment && (
          <div className={styles.livestockSection}>
            <h3 className={styles.sectionTitle}>Livestock Transport Details</h3>
            <div className={styles.livestockGrid}>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Transport Type</span>
                <span className={styles.rfqDetailValue}>{formatTransportType()}</span>
              </div>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Species</span>
                <span className={styles.rfqDetailValue}>{rfqDetails?.species || 'N/A'}</span>
              </div>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Breed</span>
                <span className={styles.rfqDetailValue}>{rfqDetails?.breed || 'N/A'}</span>
              </div>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Total Animals</span>
                <span className={styles.rfqDetailValue}>{formatHeadcount()}</span>
              </div>
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqDetailLabel}>Average Weight per Animal</span>
                <span className={styles.rfqDetailValue}>{formatAverageWeight()}</span>
              </div>
            </div>

            {(getPickupAddress() || getDeliveryAddress()) && (
              <div className={styles.livestockAddressSection}>
                <div className={styles.livestockAddressGrid}>
                  <div className={styles.livestockAddressCard}>
                    <div className={styles.livestockAddressHeading}>
                      Pickup Address
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>Firm Name:</span>
                      <span className={styles.livestockAddressVal}>
                        {getAddressFirmName(getPickupAddress())}
                      </span>
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>Address:</span>
                      <span className={styles.livestockAddressVal}>
                        <span className={styles.livestockAddressValueLine}>
                          {getAddressPrimaryLine(getPickupAddress())}
                        </span>
                        <span className={styles.livestockAddressValueLine}>
                          {getAddressSecondaryLine(getPickupAddress())}
                        </span>
                      </span>
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>
                        Contact Person:
                      </span>
                      <span className={styles.livestockAddressVal}>
                        {getAddressContactPerson(getPickupAddress())}
                      </span>
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>Phone Number:</span>
                      <span className={styles.livestockAddressVal}>
                        {getAddressPhone(getPickupAddress())}
                      </span>
                    </div>
                  </div>

                  <div className={styles.livestockAddressCard}>
                    <div className={styles.livestockAddressHeading}>
                      Delivery Address
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>Firm Name:</span>
                      <span className={styles.livestockAddressVal}>
                        {getAddressFirmName(getDeliveryAddress())}
                      </span>
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>Address:</span>
                      <span className={styles.livestockAddressVal}>
                        <span className={styles.livestockAddressValueLine}>
                          {getAddressPrimaryLine(getDeliveryAddress())}
                        </span>
                        <span className={styles.livestockAddressValueLine}>
                          {getAddressSecondaryLine(getDeliveryAddress())}
                        </span>
                      </span>
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>
                        Contact Person:
                      </span>
                      <span className={styles.livestockAddressVal}>
                        {getAddressContactPerson(getDeliveryAddress())}
                      </span>
                    </div>
                    <div className={styles.livestockAddressRow}>
                      <span className={styles.livestockAddressKey}>Phone Number:</span>
                      <span className={styles.livestockAddressVal}>
                        {getAddressPhone(getDeliveryAddress())}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Expanded Details (Hidden by default) */}
        <div className={styles.expandedDetails}>
          {/* Preferred Vendor Location */}
          {(rfqDetails?.preferredLocationDetails?.length || rfqDetails?.preferredLocation) && (
            <div className={styles.preferredLocationSection}>
              <h3 className={styles.sectionTitle}>Preferred Vendor Location</h3>
              {rfqDetails?.preferredLocationDetails?.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {rfqDetails.preferredLocationDetails.map((loc, i) => (
                    <p key={i} className={`${styles.preferredLocationText} ${styles.procurementDescription}`}>
                      {[loc.city, loc.state, loc.country].filter(Boolean).join(', ')}
                    </p>
                  ))}
                </div>
              ) : (
                <p className={`${styles.preferredLocationText} ${styles.procurementDescription}`}>
                  {rfqDetails.preferredLocation}
                </p>
              )}
              <hr className={styles.horizontalRule} />
            </div>
          )}

          {/* Product/Procurement Details */}
          {(rfqDetails?.detailRequirements || rfqDetails?.additionalNotes) && (
            <div className={styles.procurementSection}>
              <h3 className={styles.sectionTitle}>Requirement Details</h3>
              <p className={styles.procurementDescription}>
                {getRequirementText()}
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
          rfqDetails?.additionalNotes ||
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

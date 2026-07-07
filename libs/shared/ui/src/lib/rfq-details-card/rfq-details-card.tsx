'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Spinner } from '@wtx/shared/ui';
import styles from './rfq-details-card.module.css';
import pdfIcon from '../../assets/pdf-icon.png';
import msWordIcon from '../../assets/ms-word-icon.png';
import imageIcon from '../../assets/image-icon.jpg';
import Image from 'next/image';

export interface AttachmentItem {
  id?: string;
  url: string;
  type?: string;
  name?: string;
}

export interface BusinessAddress {
  address_line1?: string;
  addressLine1?: string;
  address_line2?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  postalCode?: string;
  zipCode?: string;
  addressLableName?: string;
  contactName?: string;
  contactPerson?: string;
  name?: string;
  contactPhone?: string;
  phoneNumber?: string;
  phone?: string;
  email?: string;
  isDefault?: boolean | null;
}

export interface BusinessDetails {
  fullName?: string;
  name?: string;
  businessName?: string;
  companyName?: string;
  rating?: number;
  ratingValue?: number;
  address?: BusinessAddress[];
}

export interface RFQDetailsData {
  id?: string;
  productName?: string;
  categoryName?: string;
  createdAt?: string;
  expiryDate?: string;
  expectedDeliveryDate?: string;
  quantity?: string;
  unit?: string;
  shipmentType?: string;
  headcount?: number | string;
  avgWeightPerAnimal?: number | string;
  species?: string;
  breed?: string;
  transportedBy?: string;
  detailRequirements?: string;
  integrityTracker?: boolean;
  expectedPrice?: number | string;
  productUnitPrice?: number | string;
  price?: number | string;
  buyerData?: {
    image?: string;
    address?: BusinessAddress[];
    buyerRating?: number;
    buyerName?: string;
  };
  buyerName?: string;
  address?: BusinessAddress;
  deliveryAddress?: BusinessAddress;
}

export interface RFQDetailsCardProps {
  // Raw data props (preferred way)
  rfqDetails?: RFQDetailsData;
  attachments?: AttachmentItem[];
  businessDetails?: BusinessDetails;
  businessAddress?: BusinessAddress;
  onViewProfile?: () => void;
  formatDate?: (dateValue: any, format?: string) => string;
  className?: string;
  hideIntegrityTrackerRow?: boolean;
  disableExpectedPriceFallbacks?: boolean;
  expectedPriceFallbackPlaceholder?: string;
  // Buyer rating and feedback status for BSG flow
  buyerAverageRating?: number;
  isFeedbackSubmitted?: boolean;

  // Direct props (for backward compatibility or direct usage)
  avatarUrl?: string;
  companyName?: string;
  rating?: number;
  address?: string;
  rfqId?: string;
  rfqRaisedDate?: string;
  expectedDeliveryDate?: string;
  quantity?: string;
  integrityTracker?: string;
  expectedPrice?: string;
  preferredVendorLocation?: string;
  preferredVendorLocationDisplay?: 'list' | 'inline'|'none';
  showpreferredVendorLocation?: boolean;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
  requirementTitle?: string;
  requirementDetails?: string;
}

const formatRfqId = (id: string): string => {
  if (!id) {
    return 'N/A';
  }

  if (id.toUpperCase().startsWith('RFQ')) {
    return id.toUpperCase();
  }

  const numbers = id.replace(/\D/g, '');
  return numbers ? `RFQ${numbers}` : id.toUpperCase();
};

const defaultFormatDate = (dateValue: any, format = 'MM/DD/YYYY'): string => {
  if (!dateValue) return 'N/A';

  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return 'N/A';

    if (format === 'MM/DD/YYYY') {
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${month}/${day}/${year}`;
    }

    return date.toLocaleString();
  } catch {
    return 'N/A';
  }
};

const formatAddress = (address?: BusinessAddress | any): string => {
  if (!address) {
    return '';
  }

  const parts = [
    address.address_line1 || address.addressLine1,
    address.address_line2 || address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.postal_code || address.postalCode || address.zipCode,
  ].filter(Boolean);

  return parts.join(' ');
};

const parseNumericValue = (value?: number | string | null): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsedValue =
    typeof value === 'number'
      ? value
      : Number(String(value).replace(/[^0-9.-]/g, ''));

  return Number.isFinite(parsedValue) ? parsedValue : null;
};

const shouldBypassExpectedDeliveryDateFormatting = (
  value?: string | number | null
): boolean => {
  if (value === null || value === undefined) {
    return false;
  }

  return /^\d+$/.test(String(value).trim());
};

export const RFQDetailsCard: React.FC<RFQDetailsCardProps> = ({
  // Raw data props
  rfqDetails,
  attachments = [],
  businessDetails,
  businessAddress,
  onViewProfile,
  formatDate = defaultFormatDate,
  className = '',
  hideIntegrityTrackerRow = false,
  disableExpectedPriceFallbacks = false,
  expectedPriceFallbackPlaceholder = 'N/A',
  // Direct props (for backward compatibility)
  avatarUrl: directAvatarUrl,
  companyName: directCompanyName,
  rating: directRating,
  address: directAddress,
  rfqId: directRfqId,
  rfqRaisedDate: directRfqRaisedDate,
  expectedDeliveryDate: directExpectedDeliveryDate,
  quantity: directQuantity,
  integrityTracker: directIntegrityTracker,
  expectedPrice: directExpectedPrice,
  preferredVendorLocation: directPreferredVendorLocation,
  preferredVendorLocationDisplay = 'list',
  showpreferredVendorLocation = true,
  preferredLocationDetails,
  requirementTitle: directRequirementTitle,
  requirementDetails: directRequirementDetails,
  // Buyer rating and feedback status for BSG flow
  buyerAverageRating,
  isFeedbackSubmitted,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSeeMoreClick = () => {
    setIsExpanded(!isExpanded);
  };

  const handleAttachmentDownload = (item: AttachmentItem) => {
    if (!item?.url) return;

    const fileName = item?.name || `attachment-${Date.now()}`;

    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = item.url;
    link.download = fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (item: AttachmentItem) => {
    const url = item?.url || '';
    const name = item?.name || '';
    const fileType = (url.split('.').pop() || name.split('.').pop() || '').toLowerCase();

    if (fileType === 'pdf') {
      return <Image src={pdfIcon} alt="PDF" width={20} height={20} />;
    } else if (fileType === 'doc' || fileType === 'docx') {
      return <Image src={msWordIcon} alt="Word Document" width={20} height={20} />;
    } else if (fileType === 'jpg' || fileType === 'jpeg' || fileType === 'png' || fileType === 'gif' || fileType === 'webp' || fileType === 'svg') {
      return <Image src={imageIcon} alt="Image" width={20} height={20} />;
    } else {
      return <Image src={imageIcon} alt="File" width={20} height={20} />;
    }
  };

  // If raw data is provided, process it; otherwise use direct props
  const isRawDataMode = !!rfqDetails;

  // Process raw data if provided
  const avatarUrl = isRawDataMode
    ? (rfqDetails as any)?.buyerData?.image
    : directAvatarUrl;

  const ratingValue = isRawDataMode
    ? Number(
      buyerAverageRating ??
      (businessDetails as any)?.rating ??
      (businessDetails as any)?.ratingValue ??
      (rfqDetails as any)?.buyerRating ??
      0
    )
    : (directRating ?? 0);

  const companyName = isRawDataMode
    ? (businessDetails?.businessName ||
      (businessDetails as any)?.companyName ||
      (rfqDetails as any)?.buyerName ||
      'Buyer Company Pvt. LTD')
    : (directCompanyName || 'Buyer Company Pvt. LTD');

  const address = isRawDataMode
    ? formatAddress(
      businessAddress ||
      (businessDetails as any)?.address?.[0] ||
      (rfqDetails as any)?.buyerData?.address?.[0] ||
      (rfqDetails as any)?.address
    )
    : directAddress;

  const rfqId = rfqDetails?.id;

  const rfqRaisedDate = isRawDataMode
    ? (rfqDetails?.createdAt
      ? formatDate(rfqDetails.createdAt, 'MM/DD/YYYY')
      : 'N/A')
    : (directRfqRaisedDate || 'N/A');

  let expectedDeliveryDate = 'N/A';
  if (isRawDataMode) {
    const resolvedExpectedDeliveryDate =
      rfqDetails?.expectedDeliveryDate || rfqDetails?.expiryDate;

    if (resolvedExpectedDeliveryDate) {
      expectedDeliveryDate = shouldBypassExpectedDeliveryDateFormatting(
        resolvedExpectedDeliveryDate
      )
        ? String(resolvedExpectedDeliveryDate)
        : formatDate(resolvedExpectedDeliveryDate, 'MM/DD/YYYY');
    } else if (rfqDetails?.createdAt) {
      const createdDate = new Date(rfqDetails.createdAt);
      const deliveryDate = new Date(createdDate);
      deliveryDate.setDate(deliveryDate.getDate() + 30);
      expectedDeliveryDate = formatDate(deliveryDate.toISOString(), 'MM/DD/YYYY');
    }
  } else {
    expectedDeliveryDate = directExpectedDeliveryDate || 'N/A';
  }

  const quantity = isRawDataMode
    ? (rfqDetails?.quantity
      ? `${rfqDetails.quantity} ${(rfqDetails.unit || '').replace(/_/g, ' ')}`.trim()
      : 'N/A')
    : (directQuantity || 'N/A');

  const integrityTracker = isRawDataMode
    ? (rfqDetails?.integrityTracker === false
      ? 'No'
      : rfqDetails?.integrityTracker === true
        ? 'Yes'
        : 'N/A')
    : (directIntegrityTracker || 'N/A');
  const computedExpectedPrice = isRawDataMode
    ? (() => {
      const quantityValue = parseNumericValue(rfqDetails?.quantity);
      const unitPriceValue = parseNumericValue(rfqDetails?.productUnitPrice);

      if (quantityValue === null || unitPriceValue === null) {
        return null;
      }

      return quantityValue * unitPriceValue;
    })()
    : null;
  const directExpectedPriceValue = isRawDataMode
    ? parseNumericValue((rfqDetails as any)?.expectedPrice)
    : null;
  const fallbackUnitPriceValue = isRawDataMode
    ? parseNumericValue((rfqDetails as any)?.productUnitPrice)
    : null;
  const fallbackPriceValue = isRawDataMode
    ? parseNumericValue((rfqDetails as any)?.price)
    : null;
  const resolvedExpectedPriceFallback = expectedPriceFallbackPlaceholder || 'N/A';
  const expectedPrice = isRawDataMode
    ? (directExpectedPriceValue !== null
      ? `$${directExpectedPriceValue.toLocaleString('en-US', {
        maximumFractionDigits: 2,
      })}`
      : disableExpectedPriceFallbacks
        ? resolvedExpectedPriceFallback
      : computedExpectedPrice !== null
        ? `$${computedExpectedPrice.toLocaleString('en-US', {
          maximumFractionDigits: 2,
        })}`
        : fallbackUnitPriceValue !== null
        ? `$${fallbackUnitPriceValue.toLocaleString('en-US', {
          maximumFractionDigits: 2,
        })}`
        : fallbackPriceValue !== null
          ? `$${fallbackPriceValue.toLocaleString('en-US', {
            maximumFractionDigits: 2,
          })}`
          : resolvedExpectedPriceFallback)
    : (directExpectedPrice || resolvedExpectedPriceFallback);

  const formatPreferredVendorLocation = (): string[] => {
    // Always prioritize directPreferredVendorLocation prop when provided
    if (directPreferredVendorLocation) {
      return directPreferredVendorLocation.split(',').map(loc => loc.trim()).filter(Boolean);
    }

    if (isRawDataMode) {
      // Process from rfqDetails data - get addresses from buyerData
      const buyerAddresses = (rfqDetails as any)?.buyerData?.address || [];
      if (buyerAddresses && buyerAddresses.length > 0) {
        return buyerAddresses
          .map((addr: any) => {
            const parts = [
              addr.city,
              addr.state,
              addr.country,
            ].filter(Boolean);
            return parts.join(', ');
          })
          .filter(Boolean);
      }
    }

    return [];
  };

  // Get preferred locations as an array
  const preferredVendorLocations = formatPreferredVendorLocation();

  // For backward compatibility, also provide as string
  const preferredVendorLocation = preferredVendorLocations.join(', ');

  // Extract and format delivery address
  const deliveryAddress = isRawDataMode
    ? formatAddress(
      businessAddress
    )
    : '';

  // Additional delivery address contact details (label, contact, email, default flag)
  const deliveryAddressLabel = isRawDataMode ? businessAddress?.addressLableName : undefined;
  const deliveryAddressIsDefault = isRawDataMode ? !!businessAddress?.isDefault : false;
  const deliveryContactLine = isRawDataMode
    ? [
      businessAddress?.contactName || businessAddress?.contactPerson,
      businessAddress?.phoneNumber || businessAddress?.contactPhone || businessAddress?.phone,
    ].filter(Boolean).join(' | ')
    : '';
  const deliveryEmail = isRawDataMode ? businessAddress?.email : undefined;

  const requirementTitle = isRawDataMode
    ? ((rfqDetails as any)?.productName
      ? `${(rfqDetails as any).productName}${(rfqDetails as any).categoryName ? ` and ${(rfqDetails as any).categoryName}` : ''} Procurement`
      : undefined)
    : directRequirementTitle;

  const requirementDetails = isRawDataMode
    ? (rfqDetails?.detailRequirements || undefined)
    : directRequirementDetails;

  const processedAttachments = isRawDataMode
    ? (attachments?.map((item) => ({
      url: item?.url,
      type: item?.type,
      name: item?.name,
    })) || [])
    : attachments || [];

  const handleViewProfileClick = () => {
    if (onViewProfile) {
      onViewProfile();
    } else {
      console.log('View profile clicked');
    }
  };

  const roundedRating = Math.max(0, Math.min(Math.round(ratingValue), 5));

  const cardContent = (
    <div className={`${styles.card} ${className}`}>
      {/* Header Section */}
      <div className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.avatarWrapper}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="company avatar"
                className={styles.avatar}
              />
            ) : (
              <div className={styles.avatarFallback}>
                {companyName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className={styles.identityCopy}>
            <div className={styles.titleRow}>
              <p className={styles.title}>{companyName}</p>
              <div className={styles.starRow} aria-label="company rating">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`${styles.star} ${idx < roundedRating ? styles.starFull : ''
                      }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            {address && <p className={styles.address}>{address}</p>}
          </div>
        </div>
        {(onViewProfile || isRawDataMode) && (
          <div className={styles.headerRightSection}>
            {isFeedbackSubmitted && (
              <span className={styles.feedbackSubmittedBadge}>Feedback Submitted</span>
            )}
            <button className={styles.viewProfileButton} onClick={handleViewProfileClick}>
              View Profile
            </button>
          </div>
        )}
      </div>

      {/* RFQ Details Section */}
      <div className={styles.rfqDetailsSection}>
        <div className={styles.rfqDetailsGrid}>
          {/* Left Column */}
          <div className={styles.rfqColumn}>
            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqLabel}>RFQ ID</span>
              <span className={styles.rfqValue}>{rfqId}</span>
            </div>
            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqLabel}>RFQ Raised Date</span>
              <span className={styles.rfqValue}>{rfqRaisedDate}</span>
            </div>
            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqLabel}>Expected Delivery Date</span>
              <span className={styles.rfqValue}>{expectedDeliveryDate}</span>
            </div>
          </div>

          {/* Vertical Divider */}
          <div className={styles.divider}></div>

          {/* Right Column */}
          <div className={styles.rfqColumn}>
            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqLabel}>Qty for quote</span>
              <span className={styles.rfqValue}>{quantity}</span>
            </div>
            {!hideIntegrityTrackerRow && (
              <div className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>Integrity Tracker Required</span>
                <span className={styles.rfqValue}>{integrityTracker}</span>
              </div>
            )}
            <div className={styles.rfqDetailRow}>
              <span className={styles.rfqLabel}>Expected Price ($)</span>
              <span className={styles.rfqValue}>{expectedPrice}</span>
            </div>
          </div>
        </div>

        {/* See More Button (only when collapsed) */}
        {!isExpanded && (preferredVendorLocation || deliveryAddress || requirementDetails || processedAttachments.length > 0) && (
          <button className={styles.seeMoreButton} onClick={handleSeeMoreClick}>
            See More
            <ChevronDown size={16} className={styles.chevronIcon} />
          </button>
        )}
      </div>

      {/* Expandable Section */}
      {isExpanded && (
        <div className={styles.expandedSection}>
          {/* Preferred Vendor Location */}
          {showpreferredVendorLocation && (preferredLocationDetails?.length || preferredVendorLocations.length > 0) && (
            <div className={styles.expandedSectionItem}>
              <h6 className={styles.expandedSectionTitle}>Preferred Vendor Location</h6>
              {preferredLocationDetails?.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {preferredLocationDetails.map((loc, i) => (
                    <p key={i} className={styles.expandedSectionContent} style={{ margin: 0 }}>
                      {[loc.city, loc.state, loc.country].filter(Boolean).join(', ')}
                    </p>
                  ))}
                </div>
              ) : (
                <p className={styles.expandedSectionContent}>{preferredVendorLocation}</p>
              )}
            </div>
          )}

          {/* Delivery Address */}
          {deliveryAddress && (
            <div className={styles.expandedSectionItem}>
              <h6 className={styles.expandedSectionTitle}>
                Delivery Address
                {deliveryAddressIsDefault && (
                  <span
                    style={{
                      display: 'inline-block',
                      marginLeft: '8px',
                      padding: '2px 8px',
                      fontSize: '11px',
                      fontWeight: 600,
                      borderRadius: '12px',
                      background: '#e0f2fe',
                      color: '#0369a1',
                      border: '1px solid #bae6fd',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Default Address
                  </span>
                )}
              </h6>
              {deliveryAddressLabel && (
                <p className={styles.expandedSectionContent} style={{ fontWeight: 600 }}>
                  {deliveryAddressLabel}
                </p>
              )}
              <p className={styles.expandedSectionContent}>{deliveryAddress}</p>
              {deliveryContactLine && (
                <p className={styles.expandedSectionContent}>{deliveryContactLine}</p>
              )}
              {deliveryEmail && (
                <p className={styles.expandedSectionContent}>{deliveryEmail}</p>
              )}
            </div>
          )}

          {/* Requirement Details */}
          {requirementDetails && (
            <div className={styles.expandedSectionItem}>
              <h6 className={styles.expandedSectionTitle}>Requirement Details</h6>
              {requirementTitle && (
                <h6 className={styles.requirementSubtitle}>{requirementTitle}</h6>
              )}
              <div className={styles.requirementContent}>
                {requirementDetails}
              </div>

              {/* Attachments */}
              {processedAttachments.length > 0 && (
                <div className={styles.attachmentsSection}>
                  {processedAttachments.map((item, index) => (
                    <div
                      key={index}
                      className={styles.attachmentItem}
                      onClick={() => handleAttachmentDownload(item)}
                      style={{ cursor: 'pointer' }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleAttachmentDownload(item);
                        }
                      }}
                    >
                      <span className={styles.attachmentIcon}>{getFileIcon(item)}</span>
                      <span className={styles.attachmentText}>
                        {item?.name || 'Attachment'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* See Less Button (at the bottom of expanded section) */}
          <button className={styles.seeMoreButton} onClick={handleSeeMoreClick}>
            See less
            <ChevronUp size={16} className={styles.chevronIcon} />
          </button>
        </div>
      )}
    </div>
  );

  // Wrap with Spinner if raw data mode and no rfqDetails
  if (isRawDataMode && !rfqDetails) {
    return (
      <Spinner show={true}>
        {cardContent}
      </Spinner>
    );
  }

  return cardContent;
};


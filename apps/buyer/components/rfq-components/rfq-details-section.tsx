'use client';

import React from 'react';
import moment from 'moment';
import styles from './new-rfq.module.css';

interface RFQDetailsSectionProps {
  rfqData?: {
    id?: string;
    productName?: string;
    createdAt?: string;
    quantity?: number;
    unit?: string;
    integrityTracker?: boolean;
    additionalNotes?: string;
    buyerData?: {
      fullName?: string;
      name?: string;
      phone?: string;
      businessName?: string;
    };
    PackageDimesions?: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      unit?: string;
      boxCount?: number;
    };
    deliveryData?: Array<{
      PackageDimesions?: {
        length?: number;
        width?: number;
        height?: number;
        weight?: number;
        measurementUnit?: string;
        unit?: string;
        boxCount?: number;
      };
    }>;
    pickupAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
    };
  };
  quoteData?: {
    id?: string;
    productName?: string;
    productQuotePrice?: number;
    overallPrice?: number;
    estimateTime?: number | number[];
    additionalNotes?: string;
    furtherNegotiationPossible?: boolean;
    sellerName?: string;
    transxName?: string;
    ppdName?: string;
    pickUpAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
    };
    pickupAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
    };
    packageDimensions?: Array<{
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      unit?: string;
      boxCount?: number;
    }>;
    PackageDimesions?: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      unit?: string;
      boxCount?: number;
    };
    trackerData?: {
      pallets?: number;
      boxesPerPallet?: number;
      trackerPerPallet?: number;
      trackerRequired?: number;
      trackerCost?: number;
    };
  };
  sourcing?: string;
  className?: string;
}

// Helper function to format date
const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return moment(dateString).local().format('D-MMM-YY, HH:mm');
};

// Helper function to format pickup address
const formatPickupAddress = (pickUpAddress?: any) => {
  if (!pickUpAddress) return null;
  const lines = [];

  // Line 1: addressLine1 + addressLine2 (or city if addressLine2 is missing)
  const line1 = [
    pickUpAddress.addressLine1,
    pickUpAddress.addressLine2 || pickUpAddress.city,
  ]
    .filter(Boolean)
    .join(' ');
  if (line1) lines.push(line1);

  // Line 2: country + city (or state if city already used)
  const line2 = [
    pickUpAddress.country,
    pickUpAddress.city || pickUpAddress.state,
  ]
    .filter(Boolean)
    .join(' ');
  if (line2) lines.push(line2);

  // Line 3: state + zipCode
  const line3 = [pickUpAddress.state, pickUpAddress.zipCode]
    .filter(Boolean)
    .join(' ');
  if (line3) lines.push(line3);

  return lines.length > 0 ? lines : null;
};

export default function RFQDetailsSection({
  rfqData,
  quoteData,
  sourcing,
  className = '',
}: RFQDetailsSectionProps) {
  // Get pickup address from quote first, then rfq level
  const pickupAddress = quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress;
  const pickupAddressLines = formatPickupAddress(pickupAddress);
  
  // Determine seller/transx name based on sourcing type
  const sellerName = sourcing === 'TransxRFQ'
    ? quoteData?.transxName || 'N/A'
    : quoteData?.sellerName || quoteData?.ppdName || 'N/A';
  
  // Get package dimensions - check multiple locations for TransxRFQ
  let packageDimensions: any = null;
  
  if (sourcing === 'TransxRFQ') {
    // For TransxRFQ, check in order: quote.PackageDimesions, rfq.deliveryData[0].PackageDimesions, rfq.PackageDimesions
    if (quoteData?.PackageDimesions) {
      packageDimensions = quoteData.PackageDimesions;
    } else if (rfqData?.deliveryData?.[0]?.PackageDimesions) {
      packageDimensions = rfqData.deliveryData[0].PackageDimesions;
    } else if (rfqData?.PackageDimesions) {
      packageDimensions = rfqData.PackageDimesions;
    }
  } else {
    // For SellerRFQ, use quote.packageDimensions (array format)
    if (quoteData?.packageDimensions?.[0]) {
      packageDimensions = quoteData.packageDimensions[0];
    }
  }

  return (
    <div className={className}>
      {/* Transport Details Card */}
      <div className={styles.combinedDetailsCard}>
        <div className={styles.transportHeader}>
          <h3 className={styles.transportTitle}>Transport Details</h3>
        </div>

        <div className={styles.transportGrid}>
          {/* Left column: Package + Tracker */}
          <div className={styles.transportLeft}>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>
                Package dimension/weight
              </div>
              <div className={styles.subSectionContent}>
                {packageDimensions ? (
                  <>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Length</span>
                      <span className={styles.detailValue}>
                        {packageDimensions.length}{' '}
                        {packageDimensions.measurementUnit || packageDimensions.dimensionUnit || ''}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Width</span>
                      <span className={styles.detailValue}>
                        {packageDimensions.width}{' '}
                        {packageDimensions.measurementUnit || packageDimensions.dimensionUnit || ''}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Height</span>
                      <span className={styles.detailValue}>
                        {packageDimensions.height}{' '}
                        {packageDimensions.measurementUnit || packageDimensions.dimensionUnit || ''}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>
                        Weight (Per Box)
                      </span>
                      <span className={styles.detailValue}>
                        {packageDimensions.weight}{' '}
                        {packageDimensions.unit || ''}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>No. of Boxes</span>
                      <span className={styles.detailValue}>
                        {packageDimensions.boxCount || 'N/A'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>N/A</span>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Tracker Requirement</div>
              <div className={styles.subSectionContent}>
                {quoteData?.trackerData ? (
                  <>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>
                        Trackers Required Per box
                      </span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.trackerRequired || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Total Cost</span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.trackerCost
                          ? `$${Number(
                              quoteData.trackerData.trackerCost
                            ).toFixed(2)}`
                          : 'N/A'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>N/A</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right column: Pickup Address + Seller Name */}
          <div className={styles.transportRight}>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Pickup Address</div>
              <div className={styles.subSectionContent}>
                {pickupAddressLines ? (
                  <div className={styles.addressBlock}>
                    {pickupAddressLines.map((line, index) => (
                      <p key={index} className={styles.addressLine}>
                        {line}
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className={styles.addressBlock}>
                    <p className={styles.addressLine}>N/A</p>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>{sellerName}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Notes Section */}
      <div className={styles.notesSection}>
        <div className={styles.sectionTitle}>Additional Notes</div>
        <div className={styles.notesContent}>
          <p className={styles.notesText}>
            {quoteData?.additionalNotes ||
              rfqData?.additionalNotes ||
              'No additional notes available.'}
          </p>
          <p className={styles.negotiationText}>Further Negotiation Possible</p>
          <span>{quoteData?.furtherNegotiationPossible ? 'Yes' : 'No'}</span>
        </div>
      </div>
    </div>
  );
}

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
  };
  quoteData?: {
    id?: string;
    productName?: string;
    productQuotePrice?: number;
    overallPrice?: number;
    estimateTime?: number;
    additionalNotes?: string;
    furtherNegotiationPossible?: boolean;
    pickUpAddress?: {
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
    trackerData?: {
      pallets?: number;
      boxesPerPallet?: number;
      trackerPerPallet?: number;
      trackerRequired?: number;
      trackerCost?: number;
    };
  };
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
  const line1 = [pickUpAddress.addressLine1, pickUpAddress.addressLine2 || pickUpAddress.city]
    .filter(Boolean)
    .join(' ');
  if (line1) lines.push(line1);
  
  // Line 2: country + city (or state if city already used)
  const line2 = [pickUpAddress.country, pickUpAddress.city || pickUpAddress.state]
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
  className = '',
}: RFQDetailsSectionProps) {
  const pickupAddressLines = formatPickupAddress(quoteData?.pickUpAddress);

  return (
    <div className={className}>
      {/* RFQ and Quote Summary Card */}
      <div className={styles.summaryCard}>
        <div className={styles.summaryGrid}>
          <div className={styles.summaryColumn}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>RFQ ID</span>
              <span className={styles.summaryValue}>{rfqData?.id?.slice(-6) || 'N/A'}</span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Quote ID</span>
              <span className={styles.summaryValue}>{quoteData?.id?.slice(-6) || 'N/A'}</span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Product Name</span>
              <span className={styles.summaryValue}>{rfqData?.productName || 'N/A'}</span>
            </div>
          </div>
          <div className={styles.summaryColumn}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>RFQ Raised Date</span>
              <span className={styles.summaryValue}>{formatDate(rfqData?.createdAt)}</span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Qty for Quote</span>
              <span className={styles.summaryValue}>
                {rfqData?.quantity || 'N/A'} {rfqData?.unit || ''}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Integrity Tracker required?</span>
              <span className={styles.summaryValue}>
                {rfqData?.integrityTracker ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Combined Details Card */}
      <div className={styles.combinedDetailsCard}>
        {/* Top Section: Quote Details and Pickup Address */}
        <div className={styles.detailsTopSection}>
          <div className={styles.detailsSubSection}>
            <div className={styles.subSectionTitle}>Quote Details</div>
            <div className={styles.subSectionContent}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Product Quote Price ($)</span>
                <span className={styles.detailValue}>
                  {quoteData?.productQuotePrice ? Number(quoteData.productQuotePrice).toLocaleString('en-US', { maximumFractionDigits: 0 }) : 'N/A'}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Overall Estimated Invoice amount ($)</span>
                <span className={styles.detailValue}>
                  {quoteData?.overallPrice ? Number(quoteData.overallPrice).toLocaleString('en-US', { maximumFractionDigits: 0 }) : 'N/A'}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Estimated Preparation Time (Days)</span>
                <span className={styles.detailValue}>
                  {quoteData?.estimateTime || rfqData?.estimateTime || 'N/A'}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Related Products</span>
                <span className={`${styles.detailValue} ${styles.linkValue}`}>
                  {quoteData?.productName || rfqData?.productName || 'N/A'}
                </span>
              </div>
            </div>
          </div>
          <div className={styles.detailsSubSection}>
            <div className={styles.subSectionTitle}>Pickup Address</div>
            <div className={styles.subSectionContent}>
              {pickupAddressLines ? (
                <div className={styles.addressBlock}>
                  {pickupAddressLines.map((line, index) => (
                    <p key={index} className={styles.addressLine}>{line}</p>
                  ))}
                </div>
              ) : (
                <div className={styles.addressBlock}>
                  <p className={styles.addressLine}>N/A</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Bottom Section: Package Dimension/Weight and Tracker Requirement */}
        <div className={styles.detailsBottomSection}>
          <div className={styles.detailsSubSection}>
            <div className={styles.subSectionTitle}>Package dimension/weight</div>
            <div className={styles.subSectionContent}>
              {quoteData?.packageDimensions?.[0] ? (
                <>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Length</span>
                    <span className={styles.detailValue}>
                      {quoteData.packageDimensions[0].length} {quoteData.packageDimensions[0].measurementUnit}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Width</span>
                    <span className={styles.detailValue}>
                      {quoteData.packageDimensions[0].width} {quoteData.packageDimensions[0].measurementUnit}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Height</span>
                    <span className={styles.detailValue}>
                      {quoteData.packageDimensions[0].height} {quoteData.packageDimensions[0].measurementUnit}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Weight (Per Box)</span>
                    <span className={styles.detailValue}>
                      {quoteData.packageDimensions[0].weight} {quoteData.packageDimensions[0].unit}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>No. of Boxes</span>
                    <span className={styles.detailValue}>
                      {quoteData.packageDimensions[0].boxCount || 'N/A'}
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
                    <span className={styles.detailLabel}>No of box</span>
                    <span className={styles.detailValue}>
                      {quoteData.packageDimensions?.[0]?.boxCount || quoteData.trackerData.pallets || 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Trackers Required</span>
                    <span className={styles.detailValue}>
                      {quoteData.trackerData.trackerRequired || 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Total Cost $</span>
                    <span className={styles.detailValue}>
                      {quoteData.trackerData.trackerCost ? Number(quoteData.trackerData.trackerCost).toFixed(2) : 'N/A'}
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
      </div>
      
      {/* Additional Notes Section */}
      <div className={styles.notesSection}>
        <div className={styles.sectionTitle}>Additional Notes</div>
        <div className={styles.notesContent}>
          <p className={styles.notesText}>
            {quoteData?.additionalNotes || rfqData?.additionalNotes || 'No additional notes available.'}
          </p>
          <p className={styles.negotiationText}>Further Negotiation Possible</p>
          <span>
            {quoteData?.furtherNegotiationPossible ? 'Yes' : 'No'}
          </span>
        </div>
      </div>
    </div>
  );
}


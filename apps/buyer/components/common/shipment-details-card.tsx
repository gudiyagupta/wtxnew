'use client';

import React from 'react';
import Image from 'next/image';
import styles from './shipment-details-card.module.css';
import { WTX_LOGO_2 } from '../../assets';

interface ShipmentDetailsCardProps {
  businessName: string;
  address: string;
  isInTransitStatus: boolean;
  isTrackableTransit?: boolean;
  isOnHold: boolean;
  isDelivered: boolean;
  isReviewAdded: boolean;
  isProcessing: boolean;
  rfqId: string;
  quotationId: string;
  formattedQuotationDate: string;
  poIdFormatted: string;
  formattedBuyerAcceptedDate: string;
  estimatedDelivery: string;
  currency: string;
  productQuotePrice: number;
  totalEstimatedValue: number;
  assignedDriver: string;
  vehicle: string;
  onTrackOrder: () => void;
  onAcceptOrder: () => void;
  onStartProcessing?: () => void;
  onSubmitFeedback?: () => void;
  showCarrierSection?: boolean;
  showShipmentDetails?: boolean;
  useCompletionActionButtons?: boolean;
  hideActions?: boolean;
  submitFeedbackLabel?: string;
  bottomContent?: React.ReactNode;
}

export default function ShipmentDetailsCard({
  businessName,
  address,
  isInTransitStatus,
  isTrackableTransit = false,
  isOnHold,
  isDelivered,
  isReviewAdded,
  isProcessing,
  rfqId,
  quotationId,
  formattedQuotationDate,
  poIdFormatted,
  formattedBuyerAcceptedDate,
  estimatedDelivery,
  currency,
  productQuotePrice,
  totalEstimatedValue,
  assignedDriver,
  vehicle,
  onTrackOrder,
  onAcceptOrder,
  onStartProcessing,
  onSubmitFeedback,
  showCarrierSection = true,
  showShipmentDetails = true,
  useCompletionActionButtons = false,
  hideActions = false,
  submitFeedbackLabel = 'Submit',
  bottomContent,
}: ShipmentDetailsCardProps) {
  const displayBusinessName =
    typeof businessName === 'string' ? businessName.trim() : '';
  const displayAddress = typeof address === 'string' ? address.trim() : '';

  const renderActions = () => {
    // Opt-in mode used by SellerOrderSummary: completed => Track Order, otherwise => Start Processing.
    if (useCompletionActionButtons) {
      if (isDelivered) {
        return (
          <button className={styles.primaryButton} onClick={onTrackOrder}>
            Track Order
          </button>
        );
      }
      return (
        <button
          className={styles.startProcessingButton}
          onClick={onStartProcessing}
          disabled={isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Start Processing'}
        </button>
      );
    }

    if (isInTransitStatus) {
      return (
        <div className="d-flex align-items-center gap-2">
          <button className={styles.secondaryButton} onClick={onTrackOrder}>
            Track Order
          </button>
          <button className={styles.primaryButton} onClick={onAcceptOrder}>
            Accept Order
          </button>
        </div>
      );
    }
    // Legs that are in transit to another party (e.g. seller -> PPD in the BSPG flow)
    // stay trackable for the buyer, but the buyer is not the receiver of that leg so
    // Accept Order must not appear here.
    if (isTrackableTransit) {
      return (
        <button className={styles.secondaryButton} onClick={onTrackOrder}>
          Track Order
        </button>
      );
    }
    if (isOnHold) {
      return (
        <button
          className={styles.startProcessingButton}
          onClick={onStartProcessing}
          disabled={isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Start Processing'}
        </button>
      );
    }
    if (isDelivered) {
      return !isReviewAdded ? (
        <button className={styles.primaryButton} onClick={onSubmitFeedback}>
          {submitFeedbackLabel}
        </button>
      ) : (
        <span className={styles.successBadge} role="status">
          Feedback Submitted
        </span>
      );
    }
    return null;
  };

  return (
    <>
      {showCarrierSection && (
        <div className={styles.carrierSection}>
          <div className={styles.carrierInfo}>
            <div className={styles.carrierLogo}>
              <Image
                src={WTX_LOGO_2}
                alt="WTX Logo"
                width={32}
                height={32}
                className={styles.flameIcon}
              />
            </div>
            <div className={styles.carrierDetails}>
              <div className={styles.carrierHeader}>
                {displayBusinessName ? (
                  <h3 className={styles.carrierName}>{displayBusinessName}</h3>
                ) : null}
                <div className={styles.ratingStars}>
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={`star-${i}`}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill={i < 4 ? '#FFB800' : '#E5E7EB'}
                      className={styles.starIcon}
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
              </div>
              {displayAddress ? (
                <p className={styles.carrierAddress}>{displayAddress}</p>
              ) : null}
            </div>
          </div>
          {!hideActions && <div className={styles.carrierActions}>{renderActions()}</div>}
        </div>
      )}

      {showShipmentDetails && <div className={styles.shipmentDetails}>
        <div className={styles.detailsColumn}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>RFQ ID:</span>
            <span className={styles.detailValue}>{rfqId}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation ID:</span>
            <span className={styles.detailValue}>{quotationId}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation Date:</span>
            <span className={styles.detailValue}>{formattedQuotationDate}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>PO ID:</span>
            <span className={styles.detailValue}>{poIdFormatted}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Buyer Accepted Dated:</span>
            <span className={styles.detailValue}>{formattedBuyerAcceptedDate}</span>
          </div>
        </div>

        <div className={styles.detailsColumn}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Estimated Delivery (days):</span>
            <span className={styles.detailValue}>{estimatedDelivery}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Product Quote Price ($):</span>
            <span className={styles.detailValue}>
              {currency}{' '}
              {productQuotePrice.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Total Estimated Value ($):</span>
            <span className={styles.detailValue}>
              {currency}{' '}
              {totalEstimatedValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Assigned Driver:</span>
            <span className={styles.detailValue}>
              {assignedDriver !== 'N/A' ? (
                <a>
                  {assignedDriver}
                </a>
              ) : (
                assignedDriver
              )}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Vehicle:</span>
            <span className={styles.detailValue}>{vehicle}</span>
          </div>
        </div>
      </div>}

      {bottomContent && (
        <div className={styles.bottomContent}>
          {bottomContent}
        </div>
      )}
    </>
  );
}

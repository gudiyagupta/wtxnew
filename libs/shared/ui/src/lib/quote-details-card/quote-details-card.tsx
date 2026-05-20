'use client';

import React from 'react';
import styles from './quote-details-card.module.css';

export interface QuoteDetailsCardProps {
  quotationDate?: string;
  estimatedPreparationText?: string;
  productQuotePrice?: string;
  totalEstimatedValue?: string;
  quantityText?: string;
  integrityTrackerText?: string;
  expiringInText?: string;
  productImageUrl?: string;
  productName?: string;
  productMeta?: string;
  ratingValue?: number | string;
  children?: React.ReactNode;
  // For custom label text (e.g., "Service Quote Price" for PPD)
  productQuotePriceLabel?: string;
  hideIntegrityTrackerRow?: boolean;
   productQuotePriceLabel?: string;
}

export const QuoteDetailsCard: React.FC<QuoteDetailsCardProps> = ({
  quotationDate = 'N/A',
  estimatedPreparationText = 'N/A',
  productQuotePrice = 'N/A',
  totalEstimatedValue = 'N/A',
  quantityText = 'N/A',
  integrityTrackerText = 'N/A',
  expiringInText = 'N/A',
  productImageUrl,
  productName,
  productMeta,
  ratingValue,
  children,
  productQuotePriceLabel = 'Product Quote Price ($)',
  hideIntegrityTrackerRow = false,
   productQuotePriceLabel = 'Product Quote Price ($)',
}) => {
  const ratingText =
    ratingValue !== undefined && ratingValue !== null
      ? Number(ratingValue).toFixed(1)
      : undefined;

  // Only show product section if at least one product-related prop is explicitly provided
  const shouldShowProductSection = Boolean(
    productImageUrl ||
    (productName && productName !== 'N/A') ||
    (productMeta && productMeta.trim() !== '') ||
    ratingText
  );

  return (
    <div className={styles.card}>
      <div className={styles.header}>Quote Details</div>

      <div className={styles.detailsRow}>
        <div className={styles.detailsColumn}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Quotation Date</span>
            <span className={styles.detailValue}>{quotationDate}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>
              Estimated Preparation Time (days)
            </span>
            <span className={styles.detailValue}>{estimatedPreparationText}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>{productQuotePriceLabel}</span>
            <span className={styles.detailValue}>{productQuotePrice}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Total Estimated Value ($)</span>
            <span className={styles.detailValue}>{totalEstimatedValue}</span>
          </div>
        </div>

        <div className={styles.detailsColumn}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Qty for quote</span>
            <span className={styles.detailValue}>{quantityText}</span>
          </div>
          {!hideIntegrityTrackerRow && (
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Integrity Tracker Required</span>
              <span className={styles.detailValue}>{integrityTrackerText}</span>
            </div>
          )}
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Expiring in </span>
            <span className={styles.detailValue}>{expiringInText}</span>
          </div>
        </div>
      </div>

      {shouldShowProductSection && (
        <div className={styles.productRow}>
          <div className={styles.productImageWrapper}>
            {productImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={productImageUrl}
                alt={productName || 'Product'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : null}
          </div>

          <div className={styles.productDetails}>
            {productName && productName !== 'N/A' && (
              <h4 className={styles.productName}>{productName}</h4>
            )}
            {productMeta && productMeta.trim() !== '' && (
              <p className={styles.productMeta}>{productMeta}</p>
            )}
          </div>

          {ratingText && (
            <div className={styles.ratingBox}>
              <span>{ratingText}</span>
              <span className={styles.ratingStar}>★</span>
            </div>
          )}
        </div>
      )}

      {children && <div className={styles.footerContent}>{children}</div>}
    </div>
  );
};



'use client';

import React from 'react';
import Image from 'next/image';
import { CheckCircle2, Box, Star } from 'lucide-react';
import styles from './order-overview-card.module.css';

interface OrderOverviewCardProps {
  title: string;
  category?: string;
  rating?: number;
  buyerName?: string;
  buyerId?: string;
  vendorName: string;
  isVendorVerified?: boolean;
  transactionId: string;
  poId: string;
  transactionDate?: string;
  paymentConfirmedDate?: string;
  escrowReleaseDate?: string;
  productQuotePrice?: number;
  totalEstimatedValue?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  paymentDate?: string;
  itemSubtotal?: number;
  platformFee?: number;
  trackerFee?: number;
  subTotal?: number;
  total?: number;
  matchPercentage?: number;
  image?: string;
  className?: string;
}

export const OrderOverviewCard: React.FC<OrderOverviewCardProps> = ({
  title,
  category,
  rating = 0,
  buyerName,
  buyerId,
  vendorName,
  isVendorVerified = false,
  transactionId,
  poId,
  transactionDate,
  paymentConfirmedDate,
  escrowReleaseDate,
  productQuotePrice = 0,
  totalEstimatedValue = 0,
  paymentStatus,
  paymentMethod,
  paymentDate,
  itemSubtotal = 0,
  platformFee = 0,
  trackerFee,
  subTotal,
  total = 0,
  matchPercentage,
  image,
  className = '',
}) => {
  return (
    <div className={`${styles.card} ${className}`}>
      <div className={styles.cardHeader}>
        <h2 className={styles.sectionTitle}>Order Overview</h2>
        {matchPercentage !== undefined && (
          <div className={styles.matchBadge}>
            <div className={styles.aiTag}>AI</div>
            <span className={styles.matchText}>
              Good match {matchPercentage}%
            </span>
            <div className={styles.matchRing}>
              <svg viewBox="0 0 36 36" className={styles.matchRingSvg}>
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3"
                  strokeDasharray={`${matchPercentage}, 100`}
                  strokeLinecap="round"
                />
              </svg>
              <span className={styles.matchValue}>{matchPercentage}%</span>
            </div>
          </div>
        )}
      </div>

      <div className={styles.cardBody}>
        {/* Product Header */}
        <div className={styles.productHeader}>
          {image && image.trim() !== '' ? (
            <div className={styles.imageContainer}>
              <Image
                src={image}
                alt={title}
                fill
                className={styles.productImage}
                placeholder="blur"
                blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFhAJ/wlseKgAAAABJRU5ErkJggg=="
              />
            </div>
          ) : (
            <div className={styles.productIcon}>
              <Box size={20} />
            </div>
          )}
          <div className={styles.productInfo}>
            <h3 className={styles.productName}>{title}</h3>
            {category && <p className={styles.productCategory}>{category}</p>}
          </div>
          {rating > 0 && (
            <div className={styles.ratingContainer}>
              <Star size={14} className={styles.starIcon} fill="#f59e0b" />
              <span className={styles.ratingValue}>{rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Buyer & Vendor Info */}
        <div className={styles.section}>
          <div className={styles.partyInfo}>
            <div className={styles.partyRow}>
              <span className={styles.partyLabel}>Buyer:</span>
              <span className={styles.partyValue}>
                {buyerName ?? buyerId ?? 'N/A'}
              </span>
            </div>
            <div className={styles.partyRow}>
              <span className={styles.partyLabel}>Vendor:</span>
              <div className={styles.vendorContainer}>
                <span className={styles.partyValue}>{vendorName}</span>
                {isVendorVerified && (
                  <CheckCircle2 size={14} className={styles.verifiedIcon} />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Transaction Details Grid */}
        <div className={styles.section}>
          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Transaction ID:</span>
              <span className={styles.detailValue}>
                {transactionId || 'N/A'}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>PO ID:</span>
              <span className={styles.detailValue}>{poId || 'N/A'}</span>
            </div>
            {transactionDate && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Transaction Date:</span>
                <span className={styles.detailValue}>{transactionDate}</span>
              </div>
            )}
            {paymentConfirmedDate && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Payment Confirmed:</span>
                <span className={styles.detailValue}>
                  {paymentConfirmedDate}
                </span>
              </div>
            )}
            {escrowReleaseDate && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Escrow Release:</span>
                <span className={styles.detailValue}>{escrowReleaseDate}</span>
              </div>
            )}
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Product Quote Price:</span>
              <span className={styles.detailValue}>
                ${productQuotePrice.toFixed(2)}
              </span>
            </div>
            {totalEstimatedValue > 0 && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  Total Estimated Value:
                </span>
                <span className={styles.detailValue}>
                  ${totalEstimatedValue.toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Status */}
        <div className={styles.section}>
          <div className={styles.paymentSection}>
            <h5 className={styles.sectionSubheading}>Payment status</h5>
            <div className={styles.paymentStatus}>
              <span className={styles.paymentStatusText}>
                {paymentStatus || 'Pending'}
              </span>
              {paymentMethod && (
                <span className={styles.paymentMethod}>
                  via {paymentMethod}
                </span>
              )}
              {paymentDate && (
                <span className={styles.paymentDate}>
                  Paid on {paymentDate}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className={styles.section}>
          <div className={styles.paymentSummarySection}>
            <h5 className={styles.sectionSubheading}>Payment Summary</h5>
            <div className={styles.paymentSummaryList}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Item subtotal</span>
                <span className={styles.summaryValue}>
                  ${itemSubtotal.toFixed(2)}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Platform Fee</span>
                <span className={styles.summaryValue}>
                  ${platformFee.toFixed(2)}
                </span>
              </div>
              {trackerFee !== undefined && (
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Tracker</span>
                  <span className={styles.summaryValue}>
                    {trackerFee === 0 ? '---' : `$${trackerFee.toFixed(2)}`}
                  </span>
                </div>
              )}
              {subTotal !== undefined && (
                <div className={`${styles.summaryItem} ${styles.subTotal}`}>
                  <span className={styles.summaryLabel}>SubTotal</span>
                  <span className={styles.summaryValue}>
                    USD {subTotal.toFixed(2)}
                  </span>
                </div>
              )}
              <div className={styles.totalRow}>
                <span className={styles.totalLabel}>Total</span>
                <span className={styles.totalValue}>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderOverviewCard;

'use client';

import React, { useMemo } from 'react';
import moment from 'moment';
import { CheckCircle2 } from 'lucide-react';
import styles from './order-overview.module.css';

export interface OrderOverviewProps {
  orderData: {
    seller?: any;
    ppd?: any;
    transx?: any;
    title?: string;
    transportedBy?: string;
    poType?: string;
    item?: {
      name?: string;
      image?: string;
      HSNCode?: string;
      categoryName?: string;
      subCategoryName?: string;
      price?: number;
      quantity?: number;
    };
    productName?: string;
    categoryName?: string;
    subcategoryName?: string;
    sellerPo?: {
      rfqId?: string;
      quoteId?: string;
    };
    transxPo?: {
      rfqId?: string;
      quoteId?: string;
    };
    ppdPo?: {
      rfqId?: string;
      quoteId?: string;
    };
    createdAt?: string;
    quoteCreatedAt?: string;
    updatedAt?: string;
    pickupDate?: string;
    averageRating?: number;
    currency?: string;
    subTotal?: number;
    total?: number;
    paymentMethod?: string;
    orderStatus?: string;
    paymentAmount?: number;
    integrityTracker?: boolean;
    trackerData?: {
      trackerCost?: number | string;
    };
    rfqType?: string;
    platformFeeItem?: {
      feeValue?: number;
    };
  };
  className?: string;
}

// Format currency value
const formatCurrency = (value: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// Format currency with decimals
const formatCurrencyWithDecimals = (value: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const OrderOverview: React.FC<OrderOverviewProps> = ({ orderData, className = '' }) => {
  if (!orderData) return null;

  // Get vendor information
  const vendor = orderData.seller || orderData.ppd || orderData.transx;
  const vendorName = vendor?.businessName || 'N/A';
  const isVerified = vendor?.isVerified || false;

  // Product information
  const productName = orderData.item?.name || orderData.productName || orderData.title || 'N/A';
  const productImage = orderData.item?.image || '';
  const hsCode = orderData.item?.HSNCode || orderData?.transportedBy || null;
  const category = orderData.categoryName || orderData.item?.categoryName || null;
  const subCategory =
    orderData.subcategoryName || orderData.item?.subCategoryName || null;
  const productCode = hsCode !== 'N/A' && hsCode ? hsCode : null;
  const productCategories = [
    category !== 'N/A' ? category : null,
    subCategory !== 'N/A' ? subCategory : null
  ].filter(Boolean).join(', ') || null;

  // Rating - default to 4.7 if not available
  const rating = orderData.averageRating || 0;

  // Order identifiers
  const quoteId =
    orderData.sellerPo?.quoteId ||
    orderData.transxPo?.quoteId ||
    orderData.ppdPo?.quoteId ||
    'N/A';

  // Dates
  const quotationDate = orderData.createdAt || orderData.quoteCreatedAt || '';
  const formattedQuotationDate = quotationDate
    ? moment(quotationDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Buyer accepted date
  const buyerAcceptedDate = orderData.updatedAt || orderData.createdAt || '';
  const formattedBuyerAcceptedDate = buyerAcceptedDate
    ? moment(buyerAcceptedDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Estimated preparation time (pickup date)
  const estimatedDate = orderData.pickupDate
    ? moment(orderData.pickupDate).format('DD MMM YYYY')
    : 'N/A';

  // Pricing
  const currency = orderData.currency || 'USD';
  const productQuotePrice = orderData.item?.price || orderData.subTotal || 0;
  const totalEstimatedValue = orderData.total || 0;

  // Payment information
  const paymentMethod = orderData.paymentMethod || 'Credit/debit card';
  const isPaymentCompleted =
    orderData.orderStatus === 'PAYMENT_INITIATED' ||
    orderData.orderStatus === 'PAYMENT_VERIFIED' ||
    orderData.orderStatus === 'ON_HOLD' ||
    orderData.orderStatus === 'PROCESSING' ||
    orderData.orderStatus === 'PROCESS';

  // Payment date
  const paymentDate = orderData.updatedAt || orderData.createdAt || '';
  const formattedPaymentDate = paymentDate
    ? moment(paymentDate).format('YYYY-MM-DD HH:mm:ss')
    : 'N/A';

  // Platform fee - can be passed as prop or calculated
  const platformFeeItem = orderData.platformFeeItem || null;

  // Integrity tracker information
  const integrityTracker = orderData.integrityTracker || false;
  const trackerCost = orderData.trackerData?.trackerCost 
    ? parseFloat(String(orderData.trackerData.trackerCost))
    : 0;
  const actualPaymentAmount = orderData.paymentAmount;

  // Calculate payment breakdown
  const paymentBreakdown = useMemo(() => {
    // Item subtotal is the base order amount (product quote price)
    const itemSubtotal = productQuotePrice;

    // Calculate platform fee
    const platformFee = platformFeeItem?.feeValue
      ? (itemSubtotal * platformFeeItem.feeValue) / 100
      : totalEstimatedValue - itemSubtotal; // Fallback: difference if platform fee API not available

    // Use actual payment amount if available, otherwise calculate
    const calculatedSubTotal = itemSubtotal + platformFee;
    const subTotal = actualPaymentAmount || calculatedSubTotal;

    // Total = item subtotal + platform fee + tracker (if integrity tracker is enabled)
    const total = itemSubtotal + platformFee + (integrityTracker && trackerCost ? trackerCost : 0);

    return {
      itemSubtotal,
      platformFee,
      tracker: integrityTracker && trackerCost ? trackerCost : null,
      subTotal,
      total,
    };
  }, [productQuotePrice, platformFeeItem, integrityTracker, trackerCost, totalEstimatedValue, actualPaymentAmount]);

  // Payment amount and status text
  const paymentAmount = paymentBreakdown.subTotal;
  const formatPaymentAmount = (amount: number): string => {
    return amount.toFixed(2);
  };
  const paymentStatusText = isPaymentCompleted
    ? `Full payment (${currency} ${formatPaymentAmount(paymentAmount)})`
    : 'Pending payment';

  return (
    <div className={`${styles.orderOverview} ${className}`}>
      <h2 className={styles.sectionTitle}>Order Overview</h2>

      <div className={styles.overviewContent}>
        {/* Left Column - Order Details */}
        <div className={styles.leftColumn}>
          {/* Product Information */}
          <div className={styles.productHeader}>
            {productImage && (
              <div className={styles.productImageContainer}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={productImage}
                  alt={productName}
                  width={50}
                  height={46}
                  className={styles.productImage}
                />
              </div>
            )}
            <div className={styles.productInfo}>
              <h3 className={styles.productName}>{productName}</h3>
              <p className={styles.productCode}>{productCode}, {productCategories}</p>
            </div>
            <div className={styles.ratingContainer}>
              <span className={styles.ratingValue}>{rating}</span>
              <span className={styles.ratingStar}>★</span>
            </div>
          </div>

          {/* Seller Company */}
          <div className={styles.sellerInfo}>
            <span className={styles.sellerLabel}>{orderData.poType === 'Ppd' ? 'PPD Company:' : 'Seller Company:'}</span>
            <div className={styles.sellerNameContainer}>
              <span className={styles.sellerName}>{vendorName}</span>
              {isVerified && (
                <CheckCircle2 className={styles.verifiedIcon} size={16} />
              )}
            </div>
          </div>

          {/* Order Identifiers */}
          <div className={styles.orderIdentifiers}>
            <div className={styles.identifierRow}>
              <span className={styles.identifierLabel}>Quotation ID:</span>
              <span className={styles.identifierValue}>{quoteId}</span>
            </div>
            <div className={styles.identifierRow}>
              <span className={styles.identifierLabel}>Quotation Date:</span>
              <span className={styles.identifierValue}>
                {formattedQuotationDate}
              </span>
            </div>
            <div className={styles.identifierRow}>
              <span className={styles.identifierLabel}>Buyer Accepted Dated:</span>
              <span className={styles.identifierValue}>
                {formattedBuyerAcceptedDate}
              </span>
            </div>
          </div>

          {/* Estimated Preparation Time */}
          <div className={styles.estimatedTime}>
            <span className={styles.estimatedTimeLabel}>
              Estimated Preparation Time (days):
            </span>
            <span className={styles.estimatedTimeValue}>{estimatedDate}</span>
          </div>

          {/* Pricing */}
          <div className={styles.pricingSection}>
            <div className={styles.pricingRow}>
              <span className={styles.pricingLabel}>
                Product Quote Price ($):
              </span>
              <span className={styles.pricingValue}>
                ${formatCurrency(productQuotePrice, currency)}
              </span>
            </div>
            <div className={styles.pricingRow}>
              <span className={styles.pricingLabel}>
                Total Estimated Value ($):
              </span>
              <span className={styles.pricingValue}>
                ${formatCurrency(totalEstimatedValue, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column - Payment Information */}
        <div className={styles.rightColumn}>
          <div className={styles.paymentSection}>
            <h5 className={styles.paymentHeading}>Payment status</h5>
            <div className={styles.paymentStatusContent}>
              <div className={styles.paymentStatusText}>
                {paymentStatusText}
              </div>
              <div className={styles.paymentMethodText}>{paymentMethod}</div>
              {isPaymentCompleted && (
                <div className={styles.paymentDateText}>
                  Paid on {formattedPaymentDate}
                </div>
              )}
            </div>
          </div>

          {/* Payment Summary Section */}
          <div className={styles.paymentSummarySection}>
            <h5 className={styles.paymentHeading}>Payment Summery</h5>
            <div className={styles.paymentSummaryList}>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>Item subtotal:</span>
                <span className={styles.paymentSummaryAmount}>
                  ${formatCurrency(paymentBreakdown.itemSubtotal, currency)}
                </span>
              </div>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>Platform Fee:</span>
                <span className={styles.paymentSummaryAmount}>
                  ${formatCurrency(paymentBreakdown.platformFee, currency)}
                </span>
              </div>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>Tracker:</span>
                <span className={styles.paymentSummaryAmount}>
                  {paymentBreakdown.tracker !== null ? (
                    `$${formatCurrency(paymentBreakdown.tracker, currency)}`
                  ) : (
                    '-- --'
                  )}
                </span>
              </div>
              <div className={`${styles.paymentSummaryItem} ${styles.paymentSummarySubtotal}`}>
                <span className={styles.paymentSummaryLabel}>SubTotal:</span>
                <span className={styles.paymentSummaryAmount}>
                  {currency} {formatCurrencyWithDecimals(paymentBreakdown.subTotal, currency)}
                </span>
              </div>
              <div className={styles.paymentSummaryTotal}>
                <span className={styles.paymentSummaryTotalLabel}>Total</span>
                <span className={styles.paymentSummaryTotalAmount}>
                  ${formatCurrency(paymentBreakdown.total, currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


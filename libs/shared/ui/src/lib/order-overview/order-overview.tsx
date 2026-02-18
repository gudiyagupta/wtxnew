'use client';

import React, { useMemo } from 'react';
import moment from 'moment';
import { CheckCircle2 } from 'lucide-react';
import styles from './order-overview.module.css';
import NO_IMAGE from '../../assets/noimage.jpg';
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
    transxImage?: string;
    connectedPpdServices?: any[];
  };
  poType?: 'Transx' | 'Ppd' | 'Seller';
  className?: string;
  useConnectedPpdServices?: boolean;
}
const TypeHeader = {
  Transx: 'GoX Solution ',
  Ppd: 'PPD Company',
  Seller: 'Seller Company',
}
// Format currency value
const formatCurrency = (value: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// Format currency with decimals
const formatCurrencyWithDecimals = (value: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const OrderOverview: React.FC<OrderOverviewProps> = ({
  orderData,
  poType = 'Seller',
  className = '',
  useConnectedPpdServices = false,
}) => {
  const hasOrderData = Boolean(orderData);
  const safeOrderData = orderData ?? {};
  // Get vendor information
  const vendor = safeOrderData.seller || safeOrderData.ppd || safeOrderData.transx;
  const vendorName = vendor?.businessName || 'N/A';
  const isVerified = Boolean(
    vendor?.isVerified ?? vendor?.is_verified ?? vendor?.verified
  );

  const connectedService = useConnectedPpdServices && Array.isArray(safeOrderData.connectedPpdServices)
    ? safeOrderData.connectedPpdServices[0]
    : null;
  const serviceSnapshot = connectedService?.snapshot || {};
  const serviceMedia = Array.isArray(serviceSnapshot.serviceMedia) ? serviceSnapshot.serviceMedia : [];
  const firstServiceMedia = serviceMedia[0];
  const connectedServiceImage =
    (typeof firstServiceMedia === 'string' ? firstServiceMedia : firstServiceMedia?.url) || '';
  const connectedServiceMeta = serviceSnapshot?.shortDescription || null;

  // Product information
  const productName =
    (useConnectedPpdServices ? serviceSnapshot?.title : null) ||
    safeOrderData.item?.name ||
    safeOrderData.productName ||
    safeOrderData.title ||
    'N/A';
  const productImage =
    (useConnectedPpdServices ? connectedServiceImage : '') ||
    safeOrderData.item?.image ||
    safeOrderData?.transxImage ||
    NO_IMAGE.src;
  const hsCode = safeOrderData.item?.HSNCode || safeOrderData?.transportedBy || null;
  const category = safeOrderData.categoryName || safeOrderData.item?.categoryName || null;
  const subCategory =
    safeOrderData.subcategoryName || safeOrderData.item?.subCategoryName || null;
  const productCode =
    useConnectedPpdServices && connectedServiceMeta ? null : (hsCode !== 'N/A' && hsCode ? hsCode : null);
  const productCategories = useConnectedPpdServices && connectedServiceMeta
    ? connectedServiceMeta
    : ([category !== 'N/A' ? category : null, subCategory !== 'N/A' ? subCategory : null]
        .filter(Boolean)
        .join(', ') || null);

  // Rating - default to 4.7 if not available
  const rating = useConnectedPpdServices && serviceSnapshot?.ppd_service_rating
    ? Number(serviceSnapshot.ppd_service_rating)
    : (safeOrderData.averageRating || 0);

  // Order identifiers
  const quoteId =
    safeOrderData.sellerPo?.quoteId ||
    safeOrderData.transxPo?.quoteId ||
    safeOrderData.ppdPo?.quoteId ||
    'N/A';

  // Dates
  const quotationDate = safeOrderData.createdAt || safeOrderData.quoteCreatedAt || '';
  const formattedQuotationDate = quotationDate
    ? moment(quotationDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Buyer accepted date
  const buyerAcceptedDate = safeOrderData.updatedAt || safeOrderData.createdAt || '';
  const formattedBuyerAcceptedDate = buyerAcceptedDate
    ? moment(buyerAcceptedDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Estimated preparation time (pickup date)
  const estimatedDate = safeOrderData.pickupDate
    ? moment(safeOrderData.pickupDate).format('DD MMM YYYY')
    : 'N/A';

  // Pricing
  const currency = safeOrderData.currency || 'USD';
  const productQuotePrice = safeOrderData.item?.price || safeOrderData.subTotal || 0;
  const totalEstimatedValue = safeOrderData.total || 0;

  // Payment information
  const paymentMethod = safeOrderData.paymentMethod || 'Credit/debit card';
  const isPaymentCompleted =
    safeOrderData.orderStatus === 'PAYMENT_INITIATED' ||
    safeOrderData.orderStatus === 'PAYMENT_VERIFIED' ||
    safeOrderData.orderStatus === 'ON_HOLD' ||
    safeOrderData.orderStatus === 'PROCESSING' ||
    safeOrderData.orderStatus === 'PROCESS';

  // Payment date
  const paymentDate = safeOrderData.updatedAt || safeOrderData.createdAt || '';
  const formattedPaymentDate = paymentDate
    ? moment(paymentDate).format('YYYY-MM-DD HH:mm:ss')
    : 'N/A';

  // Platform fee - can be passed as prop or calculated
  const platformFeeItem = safeOrderData.platformFeeItem || null;

  // Integrity tracker information
  const integrityTracker = safeOrderData.integrityTracker || false;
  const trackerCost = safeOrderData.trackerData?.trackerCost
    ? parseFloat(String(safeOrderData.trackerData.trackerCost))
    : 0;
  const actualPaymentAmount = safeOrderData.paymentAmount;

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

  if (!hasOrderData) return null;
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
                { }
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
              <p className={styles.productCode}>{productCode} {productCategories}</p>
            </div>
            <div className={styles.ratingContainer}>
              <span className={styles.ratingValue}>{rating}</span>
              <span className={styles.ratingStar}>★</span>
            </div>
          </div>

          {/* Seller Company */}
          <div className={styles.sellerInfo}>
            <span className={styles.sellerLabel}>{TypeHeader[poType as keyof typeof TypeHeader]}:</span>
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


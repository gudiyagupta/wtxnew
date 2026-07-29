'use client';

import React ,{useMemo} from 'react';
import moment from 'moment';
import { CheckCircle2 } from 'lucide-react';
import styles from './order-overview.module.css';
import NO_IMAGE from '../../assets/noimage.jpg';

interface OrderOverviewQuoteData {
  estimateTime?: number | number[] | string;
  overallPrice?: number;
  overAllPrice?: number;
  productQuotePrice?: number;
  productName?: string | null;
  totalEstimatedValue?: number;
  estimatedPreparationDays?: number;
  furtherNegotiationPossible?: boolean;
}

interface OrderOverviewData {
  seller?: any;
  ppd?: any;
  transx?: any;
  title?: string;
  transportedBy?: string;
  poType?: string;
  rfqId?: string;
  rfqRaisedDate?: string;
  item?: {
    name?: string;
    image?: string;
    HSNCode?: string;
    categoryName?: string;
    subCategoryName?: string;
    price?: number;
    quantity?: number;
    rating?: number;
    unit?: string;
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
  quotationDate?: string;
  buyerAcceptedDate?: string;
  averageRating?: number;
  currency?: string;
  paymentMethod?: string;
  // Payment mode from getOrder root (e.g. 'bank' | 'payx').
  paymentMode?: string;
  payment?: {
    paymentMethod?: string;
  };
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
  estimateTime?: string | number;
  estimatedDeliveryTime?: number | number[] | string;
  productQuotePrice?: number;
  quoteData?: OrderOverviewQuoteData;
  paymentFees?: number;
  subTotal?: number;
  total?: number;
  trackerFee?: number;
  totalEstimatedValue?: number;
  livestockData?: {
    shipmentDetails?: {
      shipmentType?: string;
    };
  };
  productData?: {
    attributes?: {
      productType?: string;
    };
  };
  productRating: number | null;
}

export interface OrderOverviewProps {
  orderData: OrderOverviewData;
  poType?: 'Transx' | 'Ppd' | 'Seller' | 'GOX';
  className?: string;
  useConnectedPpdServices?: boolean;
}
const TypeHeader = {
  Transx: 'GoX Solution ',
  GOX: 'GoX Solution ',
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

// getOrder returns paymentMode as a raw code ('bank', 'payx'); map the known
// codes to their display labels and pass anything else through untouched.
const PAYMENT_MODE_LABELS: Record<string, string> = {
  bank: 'Direct Bank Transfer',
  directbanktransfer: 'Direct Bank Transfer',
  direct_bank_transfer: 'Direct Bank Transfer',
  payx: 'PayX',
};

const formatPaymentMode = (mode?: string): string | null => {
  const raw = String(mode ?? '').trim();
  if (!raw) {
    return null;
  }
  return PAYMENT_MODE_LABELS[raw.toLowerCase()] ?? raw;
};

const formatCurrencyWithoutDecimals = (value: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.trunc(value));
};

const formatCurrencyWithTwoDecimals = (value: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatAmountOrPlaceholder = (
  value?: number | null,
  currency = 'USD',
  withSymbol = true
): string => {
  if (value == null) return '-- --';
  const formattedValue = formatCurrencyWithTwoDecimals(value, currency);

  return withSymbol ? `$${formattedValue}` : `${currency} ${formattedValue}`;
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

  // Rating - sourced from productRating field returned by getOrderDetailsById API
  const rating = orderData?.productRating ? Math.round(Number(orderData?.productRating) * 10) / 10 : 0;

  // Order identifiers
  const rfqId =
    safeOrderData.rfqId ??
    safeOrderData.sellerPo?.rfqId ??
    safeOrderData.transxPo?.rfqId ??
    safeOrderData.ppdPo?.rfqId ??
    'N/A';
  const quoteId =
    safeOrderData.sellerPo?.quoteId ||
    safeOrderData.transxPo?.quoteId ||
    safeOrderData.ppdPo?.quoteId ||
    'N/A';

  // Dates
  const quotationDate =
    safeOrderData.rfqRaisedDate ??
    safeOrderData.quotationDate ??
    safeOrderData.quoteCreatedAt ??
    '';
  const formattedQuotationDate = quotationDate
    ? moment(quotationDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Buyer accepted date
  const buyerAcceptedDate =
    safeOrderData.buyerAcceptedDate ??
    safeOrderData.updatedAt ??
    safeOrderData.createdAt ??
    '';
  const formattedBuyerAcceptedDate = buyerAcceptedDate
    ? moment(buyerAcceptedDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Estimated preparation time (pickup date)
  const normalizedEstimatedDeliveryTime = Array.isArray(
    safeOrderData.estimatedDeliveryTime
  )
    ? safeOrderData.estimatedDeliveryTime[0]
    : safeOrderData.estimatedDeliveryTime;
  const estimatedDate =
    normalizedEstimatedDeliveryTime ??
    safeOrderData.estimateTime ??
    (safeOrderData.pickupDate
      ? moment(safeOrderData.pickupDate).format('DD MMM YYYY')
      : 'N/A');

  // Pricing
  const currency = safeOrderData.currency || 'USD';
  const productQuotePrice =
    safeOrderData.productQuotePrice ??
    safeOrderData.item?.price ??
    safeOrderData.subTotal ??
    0;
  const totalEstimatedValue =
    safeOrderData.totalEstimatedValue ??
    safeOrderData.quoteData?.overallPrice ??
    safeOrderData.quoteData?.overAllPrice ??
    safeOrderData.total ??
    0;
  const primaryIdentifierLabel = poType === 'Ppd' ? 'RFQ ID:' : 'Quotation ID:';
  const primaryIdentifierValue = poType === 'Ppd' ? rfqId : quoteId;

  // Payment information
  const paymentMethod =
    formatPaymentMode(safeOrderData?.paymentMode) ??
    formatPaymentMode(safeOrderData?.paymentMethod) ??
    formatPaymentMode(safeOrderData?.payment?.paymentMethod) ??
    'Direct Bank Transfer';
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
  const isLivestockOrder =
    String(safeOrderData?.livestockData?.shipmentDetails?.shipmentType || '')
      .toLowerCase()
      .trim() === 'livestock' ||
    String(safeOrderData?.item?.unit || '').toLowerCase().trim() === 'head' ||
    String(safeOrderData?.productData?.attributes?.productType || '')
      .toLowerCase()
      .trim() === 'livestock';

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

    const shouldShowTracker = !isLivestockOrder;
    // Total = item subtotal + platform fee + tracker (only for non-livestock)
    const total =
      itemSubtotal +
      platformFee +
      (shouldShowTracker && integrityTracker && trackerCost ? trackerCost : 0);

    return {
      itemSubtotal,
      platformFee,
      tracker:
        shouldShowTracker && integrityTracker && trackerCost ? trackerCost : null,
      subTotal,
      total,
    };
  }, [
    productQuotePrice,
    platformFeeItem,
    integrityTracker,
    trackerCost,
    totalEstimatedValue,
    actualPaymentAmount,
    isLivestockOrder,
  ]);
  const paymentSummary = {
    itemSubtotal: totalEstimatedValue,
    platformFee: safeOrderData.paymentFees ?? null,
    tracker: safeOrderData.trackerFee ?? null,
    subTotal: safeOrderData.subTotal ?? null,
    total: safeOrderData.total ?? null,
  };

  // Payment amount and status text
  const paymentAmount = paymentSummary.subTotal;
  const formatPaymentAmount = (amount: number): string => {
    return amount.toFixed(2);
  };
  const paymentStatusText = isPaymentCompleted
    ? paymentAmount != null
      ? `Full payment (${currency} ${formatPaymentAmount(paymentAmount)})`
      : 'Full payment (-- --)'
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
              <span className={styles.identifierLabel}>{primaryIdentifierLabel}</span>
              <span className={styles.identifierValue}>{primaryIdentifierValue}</span>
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
                {poType === 'Transx' || poType === 'GOX'
                  ? 'Transport'
                  : poType === 'Ppd'
                  ? 'Service'
                  : 'Product'} Quote Price ($):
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
            <h5 className={styles.paymentHeading}>Payment Summary</h5>
            <div className={styles.paymentSummaryList}>
              <div className={styles.paymentSummaryItem}>
                <span className={styles.paymentSummaryLabel}>Item Subtotal:</span>
                <span className={styles.paymentSummaryAmount}>
                  {formatAmountOrPlaceholder(paymentSummary.itemSubtotal, currency)}
                </span>
              </div>
              {paymentSummary.platformFee != null && paymentSummary.platformFee > 0 && (
                <div className={styles.paymentSummaryItem}>
                  <span className={styles.paymentSummaryLabel}>Platform Fee:</span>
                  <span className={styles.paymentSummaryAmount}>
                    {formatAmountOrPlaceholder(paymentSummary.platformFee, currency)}
                  </span>
                </div>
              )}
              {!isLivestockOrder && paymentSummary.tracker != null && paymentSummary.tracker > 0 && (
                <div className={styles.paymentSummaryItem}>
                  <span className={styles.paymentSummaryLabel}>Tracker:</span>
                  <span className={styles.paymentSummaryAmount}>
                    {formatAmountOrPlaceholder(paymentSummary.tracker, currency)}
                  </span>
                </div>
              )}
              
              <div className={`${styles.paymentSummaryItem} ${styles.paymentSummarySubtotal}`}>
                <span className={styles.paymentSummaryLabel}>SubTotal:</span>
                <span className={styles.paymentSummaryAmount}>
                  {formatAmountOrPlaceholder(paymentSummary.subTotal, currency, false)}
                </span>
              </div>
              <div className={styles.paymentSummaryTotal}>
                <span className={styles.paymentSummaryTotalLabel}>Total</span>
                <span className={styles.paymentSummaryTotalAmount}>
                  {formatAmountOrPlaceholder(paymentSummary.total, currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


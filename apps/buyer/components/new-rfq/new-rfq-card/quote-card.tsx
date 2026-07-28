import { useState } from 'react';
import moment from 'moment';
import Image from 'next/image';
import styles from './quote-card.module.css';
import { WTX_LOGO_2 } from 'apps/buyer/assets';
import PERCENT_ARC from '../../../assets/rfq/percentArc.svg';
import VERIFY_BADGE from '../../../assets/verify-badge.png';
import VERIFIED_CHECK from '../../../assets/rightVerified.png';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { formatUnit } from '@wtx/helper';
import Tooltip from '../../tooltip/DynamicTooltip';

export interface ServiceSnapshot {
  serviceId?: string;
  title?: string;
  slug?: string;
  shortDescription?: string;
  detailedDescription?: string;
  snapshotCreatedAt?: string;
  serviceMedia?: Array<any>;
  complianceDocuments?: Array<any>;
  useCases?: Array<any>;
  ppd_service_rating?: string | number;
}

export interface ConnectedPpdService {
  id: string;
  serviceId: string;
  attachedAt: string;
  snapshot?: ServiceSnapshot;
}

export interface QuoteCardData {
  id: string;
  productName: string;
  productId: string;
  productImage?: string | { url?: string; image?: string } | Array<string | { url?: string; image?: string }>;
  type?: string;
  tooltipText?: string;
  sellerName: string;
  sellerImage?: string;
  isVerified: boolean;
  averageRating: number;
  productRating: number;
  address: string;
  farmName?: string;
  aiMatch?: number;
  estimatedDays: number;
  productQuotePrice: number;
  overallInvoiceAmount: number;
  currency?: string;
  hsCode?: string;
  category?: string;
  subCategory?: string;
  isHighlighted?: boolean;
  isSelectedForPayment?: boolean;
  quotationDate?: string;
  // 'New_Quote_Received' | 'Quote_Updated' | '' - derived from the quote's
  // newQuote/quoteUpdated flags, used by the "Update type" toolbar filter.
  updateType?: string;
  // Transport RFQ specific fields
  transportType?: string;
  vehicleType?: string;
  transxName?: string;
  ppdName?: string;
  quantity?: number;
  unit?: string;
  businessInfo?: any;
  integrityTracker?: boolean;
  shipmentType?: string;
  isLivestock?: boolean;
  transportQuotePrice?: number;
  // PPD Services
  connectedPpdServices?: ConnectedPpdService[];
}

interface QuoteCardProps {
  quote: QuoteCardData;
  handlequoteclick?: any;
  onPayClick?: any;
  showpay?: boolean;
  isExpired?: boolean;
  onViewProduct?: any;
  handleMore?: any;
  sourcing?: string; // 'SellerRFQ' | 'TransxRFQ' | 'PpdrRFQ'

  // Top section visibility controls
  /**
   * When true, all top action buttons will be shown.
   * When false/undefined, each button can be controlled individually.
   */
  showAllTopButtons?: boolean;
  /** Optional: control visibility of "View Product" button */
  showViewProductButton?: boolean;
  /** Optional: control visibility of "View Quotation" button */
  showViewQuotationButton?: boolean;
  /** Optional: control visibility of "View Service" button */
  showViewServiceButton?: boolean;
  /** Optional: control visibility of "More" button */
  showMoreButton?: boolean;

  /** Optional: control visibility of Quotation ID section */
  showQuotationId?: boolean;
  /** Optional: control visibility of AI Match section */
  showAiMatch?: boolean;
  quoteId?: string;
  type?: string;
  businessInfo?: any;
}

export const QuoteCard = ({
  quote,
  handlequoteclick,
  onPayClick,
  quoteId,
  showpay,
  isExpired,
  onViewProduct,
  handleMore,
  sourcing,
  businessInfo,
  showAllTopButtons,
  showViewProductButton,
  showViewQuotationButton,
  showViewServiceButton,
  showMoreButton,
  showQuotationId = true,
  showAiMatch = true,
  type,
}: QuoteCardProps) => {
  const hasAnyTopButtons =
    !!showAllTopButtons ||
    !!showViewProductButton ||
    !!showViewServiceButton ||
    !!showViewQuotationButton ||
    !!showMoreButton;
  const showTopRight = showAiMatch || hasAnyTopButtons;
  const cardClasses = [styles.quoteCard];
  // Add light green border for verified sellers
  if (quote.isVerified) {
    cardClasses.push(styles.quoteCardVerified);
  }
  if (quote.isHighlighted) {
    cardClasses.push(styles.quoteCardHighlighted);
  }
  const { convertPrice } = useConvertedPrice();
  const [productImageError, setProductImageError] = useState(false);
  // Sourcing flag
  const isTransxRFQ = sourcing === 'TransxRFQ';
  const isPpdrRFQ = sourcing === 'PpdrRFQ';
  const isLivestockRFQ = (() => {
    if (quote.isLivestock === true) return true;
    const shipmentType = String(quote.shipmentType || '')
      .trim()
      .toLowerCase()
      .replace(/[_\s-]+/g, '');
    if (shipmentType.includes('livestock')) return true;
    const unit = String(quote.unit || '').trim().toLowerCase();
    return unit === 'head';
  })();
  // Calculate star fill
  const fullStars = Math.floor(quote.averageRating);
  const hasHalfStar = quote.averageRating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  // Label adjustments
  const viewProductLabel = isTransxRFQ ? 'View Service' : 'View Product';

  // Format quotation date
  const formatQuotationDate = () => {
    if (!quote.quotationDate) return 'N/A';
    return moment(quote.quotationDate).format('DD MMM YYYY h:mm A');
  };

  // Format product code (HS Code + Category)
  const formatProductCode = () => {
    // For TransxRFQ, don't show product code
    if (sourcing === 'TransxRFQ') {
      return '';
    }
    // Filter out N/A values and empty strings
    const parts = [quote.hsCode, quote.category, quote.subCategory].filter(
      (part) => part && part !== 'N/A' && part.trim() !== ''
    );
    // Return empty string if no valid parts, so it won't render
    return parts.length > 0 ? parts.join(', ') : '';
  };

  // Format transport type for display
  const formatTransportType = () => {
    if (!quote.transportType) return '';
    // Convert camelCase or lowercase to readable format
    const type = quote.transportType.toLowerCase();
    if (type === 'road') return 'Road Transport';
    if (type === 'air') return 'Air Transport';
    if (type === 'sea') return 'Sea Transport';
    if (type === 'rail') return 'Rail Transport';
    return quote.transportType;
  };

  // Format address from address object
  const formatAddress = () => {
    const addressObj = businessInfo?.address || quote.businessInfo?.address;
    if (addressObj) {
      const parts = [
        addressObj.addressLine1,
        addressObj.addressLine2,
        addressObj.city,
        addressObj.state,
        addressObj.country,
        addressObj.zipCode,
      ].filter(Boolean);
      return parts.length > 0 ? parts.join(', ') : quote.address || 'N/A';
    }
    return quote.address || 'N/A';
  };
  const showEstimatedRow = !isTransxRFQ || (quote.estimatedDays && quote.estimatedDays > 0);
  const showQuotePriceRow =
    !isTransxRFQ ||
    (quote.transportQuotePrice !== undefined &&
      quote.transportQuotePrice !== null &&
      Number(quote.transportQuotePrice) > 0) ||
    (quote.productQuotePrice !== undefined &&
      quote.productQuotePrice !== null &&
      Number(quote.productQuotePrice) > 0);

  // Format currency value
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const tooltipContent = quote?.tooltipText ? (
    <div className={styles.aiTooltipContent}>
      <div className={styles.aiTooltipTitle}>AI Match: {quote.aiMatch}%</div>
      <div>{quote.tooltipText}</div>
    </div>
  ) : (
    <h6 className="text-center mt-2">No match details available</h6>
  );

  const resolvedProductImage = (() => {
    // Check for PPD service media first if available
    if (isPpdrRFQ && quote.connectedPpdServices?.[0]?.snapshot?.serviceMedia?.[0]) {
      const serviceMedia = quote.connectedPpdServices[0].snapshot.serviceMedia[0];
      const url = typeof serviceMedia === 'string' ? serviceMedia : serviceMedia?.url || serviceMedia?.thumbnailUrl;
      if (url) return url.trim();
    }
    
    // Fallback to product image
    if (!quote.productImage) return '';
    if (typeof quote.productImage === 'string') return quote.productImage.trim();
    if (Array.isArray(quote.productImage)) {
      const first = quote.productImage[0];
      return typeof first === 'string'
        ? first.trim()
        : (first as any)?.url?.trim() || (first as any)?.image?.trim() || '';
    }
    return (quote.productImage as any)?.url?.trim() ||
      (quote.productImage as any)?.image?.trim() ||
      '';
  })();
  console.log("🚀 ~ QuoteCard ~ resolvedProductImage:", resolvedProductImage)
  const serviceSlug = quote.connectedPpdServices?.[0]?.snapshot?.slug?.trim() || '';

  return (
    <div className={`${cardClasses.join(' ')} position-relative`}>
      {/* Verified Profile Badge - Outside Top Left Corner */}
      {quote.isVerified && (
        <div className={styles.verifiedBadgeContainer}>
          <img
            src={VERIFY_BADGE.src}
            alt="Verified"
            className={styles.verifiedBadge}
          />
        </div>
      )}

      {/* Top Section: Quotation ID, AI Match, Action Buttons */}
      <div className={`${styles.topSection} ${!hasAnyTopButtons ? styles.topSectionNoButtons : ''
        }`}>
        {/* Left: Quotation ID + AI Match */}
        <div className={styles.topLeft}>
          <div className={styles.topLeftRow}>
            {/* Quotation ID */}
            {showQuotationId && (
              <span className={styles.quotationId}>QTI {quoteId ? quoteId : quote.id}</span>
            )}
          </div>
        </div>

        {/* Right: Action Buttons */}
        {showTopRight && (
          <div className={styles.topRight}>
            {showAiMatch && quote.aiMatch !== undefined && quote.aiMatch !== null && !(sourcing === 'SellerRFQ' && type === 'invited') && (
              <Tooltip customTrigger={
                <div className={styles.aiMatchContainer}>
                  <div className={styles.aiSquare}>AI</div>
                  <span className={styles.aiMatchLabel}>
                    {quote.aiMatch === 0 ? 'Bad match' : 'Good match'}
                  </span>
                  <span className={styles.aiMatchValue}>{quote.aiMatch}%</span>
                  <div className={styles.aiMatchGauge}>
                    <div className={styles.gaugeWrapper}>
                      {/* Arc background image */}
                      <Image
                        src={PERCENT_ARC}
                        alt="gauge"
                        width={41}
                        height={21}
                        className={styles.gaugeArc}
                      />
                      {/* Tick/needle overlay */}
                      <svg
                        width="41"
                        height="21"
                        viewBox="0 0 41 21"
                        className={styles.gaugeTick}
                      >
                        {/* Needle/tick based on percentage - moves based on aiMatch */}
                        <line
                          x1="20.5"
                          y1="20.5"
                          x2={
                            20.5 +
                            16 * Math.cos(Math.PI - (quote.aiMatch / 100) * Math.PI)
                          }
                          y2={
                            20.5 -
                            16 * Math.sin(Math.PI - (quote.aiMatch / 100) * Math.PI)
                          }
                          stroke="#404040"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        {/* Center dot */}
                        <circle cx="20.5" cy="20.5" r="2" fill="#404040" />
                      </svg>
                    </div>
                  </div>
                </div>
              }>
                {tooltipContent}
              </Tooltip>
            )}
            {(sourcing === 'SellerRFQ') && (
              <button
                className={styles.actionButton}
                onClick={(e) => {
                  if (isTransxRFQ) {
                    window.location.href = `/app/price_comparison`;
                    return;
                  }
                  else {

                    e.stopPropagation();
                    onViewProduct?.(quote);
                  }
                }}
              >
                View Product
              </button>
            )}

            {(showAllTopButtons || showViewQuotationButton || showViewServiceButton) && isPpdrRFQ && serviceSlug && (
              <button
                className={styles.actionButton}
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = serviceSlug;
                }}
              >
                View Service
              </button>
            )}

            {(showAllTopButtons || showViewQuotationButton) && (
              <button
                className={`${styles.actionButton} ${isExpired ? styles.actionButtonDisabled : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isExpired) handlequoteclick?.(quote);
                }}
                disabled={isExpired}
              >
                View Quotation
              </button>
            )}

            {/* {(showAllTopButtons || showMoreButton) && (
              <button
                className={styles.actionButton}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMore?.(quote);
                }}
              >
                More
              </button>
            )} */}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className={styles.cardDivider}></div>

      {/* Bottom Section: Main Content */}
      <div className={styles.bottomSection}>
        <div className={styles.mainContent}>
          {/* Left Section: Product Details */}
          <div className={styles.leftSection}>
            {/* Top Section: Image, Title, Rating */}
            <div className={styles.leftTop}>
              <div className={styles.productImageWrapper}>
                <Image
                  src={productImageError ? WTX_LOGO_2.src : (resolvedProductImage || WTX_LOGO_2.src)}
                  alt={isPpdrRFQ && quote.connectedPpdServices?.[0]?.snapshot?.title ? quote.connectedPpdServices[0].snapshot.title : quote.productName}
                  className={styles.productImage}
                  width={100}
                  height={100}
                  unoptimized
                  onError={() => setProductImageError(true)}
                />
              </div>

              <div className={styles.productTitleSection}>
                {isTransxRFQ ? (
                  <h3 className={styles.productName}>
                    Transport Type: {formatTransportType()}
                  </h3>
                ) : isPpdrRFQ && quote.connectedPpdServices?.[0]?.snapshot?.title ? (
                  <>
                    <h3 className={styles.productName}>
                      {quote.connectedPpdServices[0].snapshot.title}
                    </h3>
                    {quote.connectedPpdServices[0].snapshot?.shortDescription && (
                      <p className={styles.ppdServiceDescription}>
                        {quote.connectedPpdServices[0].snapshot.shortDescription}
                      </p>
                    )}
                  </>
                ) : (
                  <h3 className={styles.productName}>{quote.productName}</h3>
                )}
                {!isTransxRFQ && !isPpdrRFQ && formatProductCode() && (
                  <p className={styles.productCode}>{formatProductCode()}</p>
                )}
              </div>

              {quote?.productRating !== undefined &&
                quote?.productRating !== null &&
                Number(quote.productRating) > 0 && (
                <div className={styles.ratingBox}>
                  <span className={styles.ratingValue}>
                    {quote?.productRating?.toFixed(1)}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="#404040"
                    className={styles.ratingStarIcon}
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Bottom Section: Firm Name with Stars, Address */}
            <div className={styles.leftBottom}>
              <div className={styles.firmNameRow}>
                <p className={styles.firmName}>
                  {(businessInfo || quote.businessInfo)?.businessName ||
                    (isTransxRFQ ? quote.transxName
                      : isPpdrRFQ ? quote.ppdName
                        : quote.sellerName || 'N/A')}

                </p>
                {/* <div className={styles.stars}>
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={`star-${i}`}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="#FFB800"
                      className={styles.starIcon}
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div> */}
              </div>
              <p className={styles.firmAddress}>
                {quote.farmName && !isTransxRFQ && (
                  <span>{quote.farmName}, </span>
                )}
                {formatAddress()}
              </p>
            </div>
            {isPpdrRFQ && quote.ppdName && (
              <div className={styles.ppdMetaRow}>
                <span className={styles.ppdLabel}>PPD Company</span>
                <span className={styles.ppdValue}>
                  {quote.ppdName}
                  {quote.isVerified && (
                    <img
                      src={VERIFIED_CHECK.src}
                      alt="Verified PPD"
                      className={styles.ppdVerifiedIcon}
                    />
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className={styles.verticalDivider}></div>

          {/* Right Section: Quotation Details */}
          <div className={styles.rightSection}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Quotation Date</span>
              <span className={styles.detailValue}>{formatQuotationDate()}</span>
            </div>
            {/* {showEstimatedRow && ( */}
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>
                {isTransxRFQ
                  ? 'Estimated Transport Time (days)'
                  : 'Estimated Preparation Time (days)'}
              </span>
              <span className={styles.detailValue}>{quote.estimatedDays}</span>
            </div>
            {/* )} */}
            {showQuotePriceRow && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  {isTransxRFQ
                    ? `Transport Quote Price `
                    : `Product Quote Price `}
                </span>
                <span className={styles.detailValue}>

                  {
                    isTransxRFQ && quote.transportQuotePrice !== undefined
                      ? convertPrice(quote.transportQuotePrice)
                      : convertPrice(quote.productQuotePrice)
                  }
                </span>
              </div>
            )}
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>
                Total Estimated Value
              </span>
              <span className={styles.detailValue}>

                {convertPrice(quote.overallInvoiceAmount)}
              </span>
            </div>
            {isTransxRFQ && quote.quantity !== undefined && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel} no-translate>{
                  isTransxRFQ ? 'Qty for quote' : 'Qty for Boxes'}
                </span>
                <span className={styles.detailValue}>
                  {quote.quantity || 'N/A'} {formatUnit(quote.unit) || ''}
                </span>
              </div>
            )}
            {isTransxRFQ && !isLivestockRFQ && quote.integrityTracker !== undefined && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Integrity tracker</span>
                <span className={styles.detailValue}>
                  {quote.integrityTracker ? 'Yes' : 'No'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pay Button - If selected for payment */}
      {quote.isSelectedForPayment && showpay && (
        <div className={styles.payButtonSection}>
          <button
            className={`${styles.payButton} ${isExpired ? styles.payButtonDisabled : ''}`}
            disabled={isExpired}
            onClick={(e) => {
              e.stopPropagation();
              if (!isExpired) handlequoteclick?.(quote);
            }}
          >
            Pay

          </button>
        </div>
      )}
    </div>
  );
};

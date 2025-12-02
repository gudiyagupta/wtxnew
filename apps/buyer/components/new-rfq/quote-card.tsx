import moment from 'moment';
import styles from './quote-card.module.css';
import { NO_PROFILE_IMAGE } from '../../assets';

export interface QuoteCardData {
  id: string;
  productName: string;
  productId: string;
  productImage?: string;
  sellerName: string;
  sellerImage?: string;
  isVerified: boolean;
  rating: number;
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
}

interface QuoteCardProps {
  quote: QuoteCardData;
  handlequoteclick?: any;
  onPayClick?: any;
  showpay?: boolean;
  onViewProduct?: any;
  handleMore?: any;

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
  /** Optional: control visibility of "More" button */
  showMoreButton?: boolean;

  /** Optional: control visibility of Quotation ID section */
  showQuotationId?: boolean;
  /** Optional: control visibility of AI Match section */
  showAiMatch?: boolean;
}

export const QuoteCard = ({
  quote,
  handlequoteclick,
  onPayClick,
  showpay,
  onViewProduct,
  handleMore,
  showAllTopButtons,
  showViewProductButton,
  showViewQuotationButton,
  showMoreButton,
  showQuotationId = true,
  showAiMatch = true,
}: QuoteCardProps) => {
  const hasAnyTopButtons =
    !!showAllTopButtons ||
    !!showViewProductButton ||
    !!showViewQuotationButton ||
    !!showMoreButton;
  const cardClasses = [styles.quoteCard];
  // Add light green border for verified sellers
  if (quote.isVerified) {
    cardClasses.push(styles.quoteCardVerified);
  }
  if (quote.isHighlighted) {
    cardClasses.push(styles.quoteCardHighlighted);
  }

  // Calculate star fill
  const fullStars = Math.floor(quote.rating);
  const hasHalfStar = quote.rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  // Format quotation date
  const formatQuotationDate = () => {
    if (!quote.quotationDate) return 'N/A';
    return moment(quote.quotationDate).format('DD MMM YYYY h:mm A');
  };

  // Format product code (HS Code + Category)
  const formatProductCode = () => {
    const parts = [quote.hsCode, quote.category, quote.subCategory].filter(
      Boolean
    );
    return parts.join(', ') || 'N/A';
  };

  // Format currency value
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className={`${cardClasses.join(' ')} position-relative`}>
      {/* Verified Profile Badge - Top Left */}
      {quote.isVerified && (
        <div className={`${styles.verifiedBadgeContainer} position-absolute`}>
          <span
            className={`${styles.verifiedBadge} d-inline-flex align-items-center`}
          >
            <div className={styles.shieldIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="#000000"
                className={styles.shieldSvg}
              >
                <path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.checkmarkSvg}
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span className={styles.verifiedText}>Verified Profile</span>
          </span>
        </div>
      )}

      {/* Top Section: Quotation ID, AI Match, Action Buttons */}
      <div
        className={`${styles.topSection} ${
          !hasAnyTopButtons ? styles.topSectionNoButtons : ''
        }`}
      >
        {/* Quotation ID (optional) */}
        {showQuotationId && (
          <div className={styles.topLeft}>
            <span className={styles.quotationId}>QTI{quote.id}</span>
          </div>
        )}

        {/* AI Match (optional) */}
        {showAiMatch && quote.aiMatch && (
          <div className={styles.topCenter}>
            <div
              className={`${styles.aiMatchContainer} d-flex align-items-center`}
            >
              <div
                className={`${styles.aiSquare} d-inline-flex align-items-center justify-content-center`}
              >
                AI
              </div>
              <span className={styles.aiMatchLabel}>Good match</span>
              <span className={styles.aiMatchValue}>{quote.aiMatch}%</span>
              <div
                className={`${styles.aiMatchGauge} d-flex align-items-center justify-content-center`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <defs>
                    <linearGradient
                      id={`gaugeGradient-${quote.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#F5B23D" />
                      <stop offset="50%" stopColor="#257DD6" />
                      <stop offset="100%" stopColor="#30FA0E" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 4 12 A 8 8 0 0 1 20 12"
                    stroke="#E5E7EB"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 4 12 A 8 8 0 0 1 20 12"
                    stroke={`url(#gaugeGradient-${quote.id})`}
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${(quote.aiMatch / 100) * 25.13} 25.13`}
                  />
                  <line
                    x1="12"
                    y1="12"
                    x2={
                      12 +
                      8 * Math.cos(Math.PI - (quote.aiMatch / 100) * Math.PI)
                    }
                    y2={
                      12 -
                      8 * Math.sin(Math.PI - (quote.aiMatch / 100) * Math.PI)
                    }
                    stroke="#257DD6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* Top Action Buttons (optional / combined control) */}
        {hasAnyTopButtons && (
          <div className={styles.topRight}>
            {(showAllTopButtons || showViewProductButton) && (
              <button
                className={styles.actionButton}
                onClick={(e) => {
                  onViewProduct?.(quote);
                }}
              >
                View Product
              </button>
            )}

            {(showAllTopButtons || showViewQuotationButton) && (
              <button
                className={`${styles.actionButton} ${styles.actionButtonActive}`}
                onClick={(e) => {
                  handlequoteclick?.(quote);
                }}
              >
                View Quotation
              </button>
            )}

            {(showAllTopButtons || showMoreButton) && (
              <button
                className={styles.actionButton}
                onClick={(e) => {
                  handleMore?.(quote);
                }}
              >
                More
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content Section */}
      <div className={styles.mainContent}>
        {/* Left Section: Product Details */}
        <div className={styles.leftSection}>
          <div className={`${styles.productImageWrapper} flex-shrink-0`}>
            <img
              src={quote.productImage || NO_PROFILE_IMAGE.src}
              alt={quote.productName}
              className={`${styles.productImage} w-100 h-100`}
            />
          </div>

          <div className={styles.productInfo}>
            <div className={styles.productHeader}>
              <div className={styles.productTitleSection}>
                <h3 className={styles.productName}>{quote.productName}</h3>
                <p className={styles.productCode}>{formatProductCode()}</p>
              </div>
              {/* {quote.rating > 0 && ( */}
              <div className={styles.ratingBoxTopRight}>
                <span className={styles.ratingValueBox}>
                  {quote.rating.toFixed(1)}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="#101828"
                  className={styles.ratingStarIcon}
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
              {/* )} */}
            </div>
            <p className={styles.sellerName}>{quote.sellerName}</p>
            {/* {quote.rating > 0 && ( */}
            <div className={`${styles.rating} d-flex align-items-center`}>
              <div className={`${styles.stars} d-flex align-items-center`}>
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={`star-${i}`}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="#FFB800"
                    className={styles.starIcon}
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
              <span className={styles.ratingValueInline}>
                {quote.rating.toFixed(1)}
              </span>
            </div>
            {/* )} */}
            <p className={styles.address}>
              {quote.farmName && (
                <span className={styles.farmName}>{quote.farmName}, </span>
              )}
              {quote.address}
            </p>
          </div>
        </div>

        {/* Right Section: Quotation Details */}
        <div className={styles.rightSection}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation Date</span>
            <span className={styles.detailValue}>{formatQuotationDate()}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              Estimated Preparation Time (days)
            </span>
            <span className={styles.detailValue}>{quote.estimatedDays}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              Product Quote Price ({quote.currency || '$'})
            </span>
            <span className={styles.detailValue}>
              {quote.currency || '$'}
              {formatCurrency(quote.productQuotePrice)}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              Total Estimated Value ({quote.currency || '$'})
            </span>
            <span className={styles.detailValue}>
              {quote.currency || '$'}
              {formatCurrency(quote.overallInvoiceAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Pay Button - If selected for payment */}
      {quote.isSelectedForPayment && showpay && (
        <div className={styles.payButtonSection}>
          <button
            className={styles.payButton}
            onClick={(e) => {
              e.stopPropagation();
              handlequoteclick?.(quote);
            }}
          >
            Pay 
           
          </button>
        </div>
      )}
    </div>
  );
};

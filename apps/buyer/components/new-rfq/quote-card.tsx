import Image from 'next/image';
import styles from './quote-card.module.css';
import { NO_PROFILE_IMAGE } from '../../assets';

export interface QuoteCardData {
  id: string;
  productName: string;
  productImage?: string;
  sellerName: string;
  sellerImage?: string;
  isVerified: boolean;
  rating: number;
  address: string;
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
}

interface QuoteCardProps {
  quote: QuoteCardData;
  handlequoteclick?:any;
  onPayClick?: () => void;
  showpay?: boolean;
}

export const QuoteCard = ({ quote, handlequoteclick, onPayClick,showpay}: QuoteCardProps) => {
  const cardClasses = [styles.quoteCard];
  // Add light green border for verified sellers
  if (quote.isVerified) {
    cardClasses.push(styles.quoteCardVerified);
  }
  if (quote.isHighlighted) {
    cardClasses.push(styles.quoteCardHighlighted);
  }

  // Calculate star fill - show 5 solid stars for 4.7 rating
  const fullStars = Math.floor(quote.rating);
  const hasHalfStar = quote.rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`${cardClasses.join(' ')} position-relative cursor-pointer`}
    onClick={()=>handlequoteclick(quote)}>
      {/* Verified Profile Badge - Top Left, overlapping border */}
      {quote.isVerified && (
        <div className={`${styles.verifiedBadgeContainer} position-absolute`}>
          <span className={`${styles.verifiedBadge} d-inline-flex align-items-center`}>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.checkIcon}
            >
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Verified Profile
          </span>
        </div>
      )}

      {/* Main Card Content - Horizontal Layout */}
      <div className={`${styles.cardContent} d-flex align-items-center`}>
        {/* Product Image - Left */}
        <div className={`${styles.productImageWrapper} flex-shrink-0`}>
          <img 
            src={quote.productImage || NO_PROFILE_IMAGE.src} 
            alt={quote.productName} 
            className={`${styles.productImage} w-100 h-100`} 
          />
        </div>

        {/* Product Name and Rating - Middle Left */}
        <div className={`${styles.productNameSection} flex-shrink-0`}>
          <h3 className={styles.productName}>{quote.productName}</h3>
          <div className={`${styles.rating} d-flex align-items-center`}>
            <span className={styles.ratingValue}>{quote.rating}</span>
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
          </div>
        </div>

        {/* Seller Name and Address - Middle */}
        <div className={`${styles.sellerSection} flex-grow-1`}>
          <p className={`${styles.sellerName} mb-0`}>{quote.sellerName}</p>
          <p className={`${styles.address} mb-0`}>{quote.address}</p>
        </div>

        {/* AI Match Section - Right */}
        {quote.aiMatch && (
          <div className={`${styles.aiMatchSection} flex-shrink-0 d-flex align-items-center`}>
            <div className={`${styles.aiMatchContainer} d-flex align-items-center`}>
              <div className={`${styles.aiSquare} d-inline-flex align-items-center justify-content-center`}>AI</div>
              <div className={`${styles.aiMatchText} d-flex flex-column`}>
               
                <div className={`${styles.aiMatchValueContainer} d-flex align-items-center`}>
                <span className={styles.aiMatchLabel}>Good match</span>
                  <span className={styles.aiMatchValue}>{quote.aiMatch}%</span>
                  <div className={`${styles.aiMatchGauge} d-flex align-items-center justify-content-center`}>
                    {/* Speedometer-like icon with gradient */}
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <defs>
                        <linearGradient id={`gaugeGradient-${quote.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#FF6B35" />
                          <stop offset="50%" stopColor="#F7B801" />
                          <stop offset="100%" stopColor="#10B981" />
                        </linearGradient>
                      </defs>
                      {/* Background arc (semi-circle from left to right) */}
                      <path
                        d="M 4 12 A 8 8 0 0 1 20 12"
                        stroke="#E5E7EB"
                        strokeWidth="2.5"
                        fill="none"
                        strokeLinecap="round"
                      />
                      {/* Filled arc based on match percentage */}
                      <path
                        d="M 4 12 A 8 8 0 0 1 20 12"
                        stroke={`url(#gaugeGradient-${quote.id})`}
                        strokeWidth="2.5"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${(quote.aiMatch / 100) * 25.13} 25.13`}
                      />
                      {/* Needle pointing based on percentage (from center, pointing up-left to up-right) */}
                      <line
                        x1="12"
                        y1="12"
                        x2={12 + 8 * Math.cos(Math.PI - (quote.aiMatch / 100) * Math.PI)}
                        y2={12 - 8 * Math.sin(Math.PI - (quote.aiMatch / 100) * Math.PI)}
                        stroke="#10B981"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pay Button - Right Side */}
        {quote.isSelectedForPayment  && showpay && (
          <div className={`${styles.payButtonSection} flex-shrink-0`}>
            <button
              className={styles.payButton}
              onClick={(e) => {
                e.stopPropagation();
                onPayClick?.();
              }}
            >
              Pay {quote.currency || '$'} {quote.overallInvoiceAmount}
            </button>
          </div>
        )}
      </div>

      {/* Details Section - Two Column Layout */}
      <div className={styles.detailsSection}>
        <div className={styles.detailsContent}>
          {/* Left Section */}
          <div className={styles.detailsLeft}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>HS Code</span>
              <span className={styles.detailValue}>{quote.hsCode || 'N/A'}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Category</span>
              <span className={styles.detailValue}>{quote.category || 'N/A'}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Sub-Category</span>
              <span className={styles.detailValue}>{quote.subCategory || 'N/A'}</span>
            </div>
          </div>

          {/* Right Section */}
          <div className={styles.detailsRight}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Estimated Preparation Time (Days)</span>
              <span className={styles.detailValue}>{quote.estimatedDays}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Product Quote Price ({quote.currency || '$'})</span>
              <span className={styles.detailValue}>{quote.currency || '$'} {quote.productQuotePrice}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Overall Estimated Invoice amount ({quote.currency || '$'})</span>
              <span className={styles.detailValue}>{quote.currency || '$'} {quote.overallInvoiceAmount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


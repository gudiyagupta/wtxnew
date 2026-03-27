import React, { useEffect, useRef, useState } from 'react';
import { NFTCard } from '../nft-card/NftCard';
import { MoreVertical } from 'lucide-react';
import moment from 'moment';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import styles from './ProductListingCard.module.css';

export interface ProductListingCardProps {
  // Product identification
  id: string;
  productName: string;
  productId?: string;
  
  // NFT Card data
  quantity: number;
  unit: string;
  productImage?: string; // Product image URL for NFT card
  
  // Product details
  description?: string;
  enableDescriptionToggle?: boolean;
  descriptionPreviewLimit?: number;
  categoryName?: string;
  subcategoryName?: string;
  
  // Pricing
  listedPrice?: number;
  actualCost?: number; // Your Actual Cost (for secondary orders page)
  
  // Dates
  createdAt?: string;
  expiresIn?: string | number; // Can be string (date) or number (days)
  expiryDate?: string; // Original expiry date string for checking if expired
  preparationTime?: number;
  
  // Status
  status?: 'active' | 'inactive' | 'expired';
  statusLabel?: string; // Custom status label (e.g., "Ongoing", "Sold", "Received")
  orderType?: 'AUCTION' | 'FIXED_PRICE';
  
  // Footer badge (only for secondary orders page)
  showFooterBadge?: boolean;
  footerBadgeText?: string; // Badge text for footer (e.g., "Sell", "Buy")
  viewCount?: number; // Number of views
  
  // Actions
  onClick?: () => void;
  onMenuClick?: () => void;
  
  // Styling
  className?: string;
}

// Utility function to format time ago
const formatTimeAgo = (dateString: string | undefined): string => {
  if (!dateString) return '';
  
  const date = moment(dateString);
  const now = moment();
  const diffInMinutes = now.diff(date, 'minutes');
  const diffInHours = now.diff(date, 'hours');
  const diffInDays = now.diff(date, 'days');
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes} ${diffInMinutes === 1 ? 'Minute' : 'Minutes'} ago`;
  if (diffInHours < 24) return `${diffInHours} ${diffInHours === 1 ? 'Hour' : 'Hours'} ago`;
  if (diffInDays < 7) return `${diffInDays} ${diffInDays === 1 ? 'Day' : 'Days'} ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} ${Math.floor(diffInDays / 7) === 1 ? 'Week' : 'Weeks'} ago`;
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} ${Math.floor(diffInDays / 30) === 1 ? 'Month' : 'Months'} ago`;
  return `${Math.floor(diffInDays / 365)} ${Math.floor(diffInDays / 365) === 1 ? 'Year' : 'Years'} ago`;
};

// Calculate days until expiry
const calculateDaysUntilExpiry = (expiryDate: string | number | undefined): number => {
  if (!expiryDate) return 0;
  // If it's already a number (days), return it
  if (typeof expiryDate === 'number') return expiryDate >= 0 ? expiryDate : 0;
  // If it's a date string, calculate the difference
  const expiry = moment(expiryDate);
  const now = moment();
  const diffInDays = expiry.diff(now, 'days');
  return diffInDays > 0 ? diffInDays : 0;
};

// Format quantity with unit
const formatQuantity = (qty: number, unit: string): string => {
  if (!qty) return 'N/A';
  if (qty >= 1000) {
    return `${(qty / 1000).toFixed(1)} Ton`;
  }
  return `${qty} ${unit}`;
};

export const ProductListingCard: React.FC<ProductListingCardProps> = ({
  id,
  productName,
  productId,
  quantity,
  unit,
  productImage,
  description = 'No description available',
  enableDescriptionToggle = false,
  descriptionPreviewLimit = 180,
  categoryName,
  subcategoryName,
  listedPrice = 0,
  actualCost,
  createdAt,
  expiresIn,
  expiryDate,
  preparationTime = 0,
  status = 'active',
  statusLabel,
  orderType = 'FIXED_PRICE',
  showFooterBadge = false,
  footerBadgeText,
  viewCount,
  onClick,
  onMenuClick,
  className = '',
}) => {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isDescriptionOverflowing, setIsDescriptionOverflowing] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement | null>(null);
  const { convertPrice } = useConvertedPrice();
  const daysUntilExpiry = calculateDaysUntilExpiry(expiresIn);
  const isActive = status === 'active';
  const normalizedDescriptionLength = (description || '').trim().length;
  const effectiveToggleLimit =
    descriptionPreviewLimit > 0 ? Math.min(descriptionPreviewLimit, 120) : 120;
  const hasLongDescriptionByLimit =
    normalizedDescriptionLength > effectiveToggleLimit;
  const hasLongDescription =
    enableDescriptionToggle && (hasLongDescriptionByLimit || isDescriptionOverflowing);
  const descriptionStateClass = enableDescriptionToggle
    ? isDescriptionExpanded
      ? styles.descriptionExpanded
      : styles.descriptionCollapsed
    : styles.descriptionCollapsed;
  // Check if expired: daysUntilExpiry is 0 and expiryDate exists (meaning date has passed)
  const isExpired = daysUntilExpiry === 0 && expiryDate && expiresIn !== undefined;
  
  // Get status label based on status prop or custom label
  const getStatusLabel = () => {
    if (statusLabel) return statusLabel;
    if (status === 'active') return 'Ongoing';
    if (status === 'inactive') return 'Inactive';
    if (status === 'expired') return 'Expired';
    return 'Ongoing';
  };

  // Get status style class based on label
  const getStatusStyleClass = () => {
    const label = getStatusLabel();
    if (label === 'Sold') {
      return styles.statusSold;
    }
    if (label === 'Ongoing') {
      return styles.statusOngoing;
    }
    return isActive ? styles.statusActive : styles.statusInactive;
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on menu or status button
    if ((e.target as HTMLElement).closest(`.${styles.menuButton}`) || 
        (e.target as HTMLElement).closest(`.${styles.statusButton}`)) {
      return;
    }
    
    onClick?.();
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMenuClick?.();
  };

  const handleDescriptionToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsDescriptionExpanded((previous) => !previous);
  };

  useEffect(() => {
    if (!enableDescriptionToggle || isDescriptionExpanded) {
      return;
    }

    const element = descriptionRef.current;
    if (!element) return;

    const measureOverflow = () => {
      const hasOverflow =
        element.scrollHeight > element.clientHeight + 1 ||
        element.scrollWidth > element.clientWidth + 1;
      setIsDescriptionOverflowing(hasOverflow);
    };

    measureOverflow();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measureOverflow())
        : null;

    if (observer) {
      observer.observe(element);
    } else {
      window.addEventListener('resize', measureOverflow);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener('resize', measureOverflow);
      }
    };
  }, [description, enableDescriptionToggle, isDescriptionExpanded]);

  return (
    <div
      className={`${styles.cardWrapper} ${isDescriptionExpanded ? styles.cardWrapperExpanded : ''} ${className}`}
      onClick={handleCardClick}
    >
      {/* Left Panel - NFT Card */}
      <div className={styles.nftSection}>
        <div className={styles.nftCardContainer}>
          {/* {orderType === 'AUCTION' ? (
            <span className={`${styles.badge} ${styles.badgeAuction}`}>AUCTION</span>
          ) : (
            <span className={`${styles.badge} ${styles.badgeFixedPrice}`}>Fixed Price</span>
          )} */}
          <NFTCard
            id={id}
            name={productName}
            quantity={quantity}
            unit={unit}
            size="secondary-market"
            productImage={productImage}
          />
        </div>
      </div>

      {/* Right Panel - Product Details */}
      <div className={`${styles.detailsSection} ${isDescriptionExpanded ? styles.detailsSectionExpanded : ''}`}>
        {/* Header with timestamp */}
        <div className={styles.header}>
          <span className={styles.timestamp}>{formatTimeAgo(createdAt)}</span>
          <div className={styles.headerActions}>
            {/* Active/Inactive Badge based on expiry */}
            {expiryDate && (
              <span className={`${styles.statusBadge} ${isExpired ? styles.statusBadgeInactive : styles.statusBadgeActive}`}>
                {isExpired ? 'Inactive' : 'Active'}
              </span>
            )}
            <button 
              className={styles.menuButton}
              onClick={handleMenuClick}
              aria-label="More options"
            >
              <MoreVertical size={18} />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className={styles.title}>{productName}</h3>

        {/* Category Tags - Only show if not null */}
        {(categoryName || subcategoryName) && (
          <div className={styles.categories}>
            {categoryName && <span className={styles.categoryTag}>{categoryName}</span>}
            {subcategoryName && <span className={styles.categoryTag}>{subcategoryName}</span>}
          </div>
        )}

        {/* Description */}
        <div className={styles.descriptionBlock}>
          <p
            ref={descriptionRef}
            className={`${styles.description} ${descriptionStateClass}`}
          >
            {description}
          </p>
          {hasLongDescription && (
            <button
              type="button"
              className={styles.readMoreInlineButton}
              onClick={handleDescriptionToggle}
            >
              {isDescriptionExpanded ? 'Read less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Key Metrics */}
        <div className={styles.metrics}>
          {actualCost !== undefined ? (
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Your Actual Cost</span>
              <span className={`${styles.metricValue} ${styles.metricPrice}`}>{convertPrice(actualCost)}</span>
            </div>
          ) : (
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Quantity</span>
              <span className={styles.metricValue}>{formatQuantity(quantity, unit)}</span>
            </div>
          )}
          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Est. Preparation Time</span>
            <span className={styles.metricValue}>{preparationTime} {preparationTime === 1 ? 'Day' : 'Days'}</span>
          </div>
          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Expires In</span>
            <span className={styles.metricValue}>
              {isExpired ? (
                <span style={{ color: '#DC2626', fontWeight: 500 }}>Expired</span>
              ) : (
                `${daysUntilExpiry} ${daysUntilExpiry === 1 ? 'Day' : 'Days'}`
              )}
            </span>
          </div>
          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Listed Price</span>
            <span className={`${styles.metricValue} ${styles.metricPrice}`}>{convertPrice(listedPrice)}</span>
          </div>
        </div>

        {/* Footer with Badge and Status - Only shown when showFooterBadge is true */}
        {showFooterBadge && (
          <div className={styles.footer}>
            {footerBadgeText && (
              <span className={`${styles.badge} ${styles.badgeCustom}`}>{footerBadgeText}</span>
            )}
            <div className={styles.statusGroup}>
              <button 
                className={`${styles.statusButton} ${getStatusStyleClass()}`}
                onClick={(e) => e.stopPropagation()}
              >
                {getStatusLabel()}
              </button>
              {viewCount !== undefined && (
                <span className={styles.viewCount}>{viewCount} Viewed</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


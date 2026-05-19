'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import styles from './ongoing-rfq-card.module.css';
import { RfqItem, RfqStatus } from '../rfq-card/types';
import messageIcon from '../../assets/message-icon.png';
import Image from 'next/image';
import maskGroupIcon from '../../assets/Mask group.svg';

type ToneKey = 'Success' | 'Warning' | 'Info' | 'Neutral' | 'Danger';

const statusMeta: Record<
  RfqStatus,
  {
    label: string;
    tone: ToneKey;
  }
> = {
  Open: { label: 'Open', tone: 'Success' },
  Invited: { label: 'Invited', tone: 'Info' },
  draft: { label: 'Draft', tone: 'Neutral' },
  pending: { label: 'Pending', tone: 'Warning' },
  awarded: { label: 'Awarded', tone: 'Info' },
  expired: { label: 'Expired', tone: 'Danger' },
};

const formatDateTime = (dateString?: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const formatDateTimeDisplay = (dateString?: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const isNewRfq = (createdAt: string): boolean => {
  if (!createdAt) return false;
  const now = new Date();
  const created = new Date(createdAt);
  const diffInMs = now.getTime() - created.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);
  return diffInHours <= 24 && !Number.isNaN(diffInHours);
};

const isRecentlyUpdated = (updatedAt?: string): boolean => {
  if (!updatedAt) return false;
  const now = new Date();
  const updated = new Date(updatedAt);
  const diffInMs = now.getTime() - updated.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);
  return diffInHours <= 24 && !Number.isNaN(diffInHours);
};

export interface OngoingRfqCardProps {
  rfq: RfqItem;
  onCardClick?: (rfqId: string) => void;
  onChangeRequestClick?: (rfqId: string) => void;
  onMessageClick?: (rfqId: string) => void;
  onMenuClick?: (rfqId: string, event: React.MouseEvent) => void;
  onCancelOrder?: (rfqId: string) => void;
  className?: string;
  hideBadges?: boolean;
  prefix?: string;
  customMetricColumns?: Array<Array<{ label: string; value: string }>>;
  showMoreOptions?: boolean;
  showTitleMessageButton?: boolean;
  showHeaderActionGroup?: boolean;
  showHeaderMessageButton?: boolean;
  showHeaderChangeRequestButton?: boolean;
  hideIntegrityTrackerForHeadUnit?: boolean;
  notificationCount?: number;
  // For custom label text (e.g., "Service Quote Price" for PPD)
  productQuotePriceLabel?: string;
}

export const OngoingRfqCard: React.FC<OngoingRfqCardProps> = ({
  rfq,
  onCardClick,
  onChangeRequestClick,
  onMessageClick,
  onMenuClick,
  onCancelOrder,
  className = '',
  hideBadges = false,
  prefix = 'RFQ',
  customMetricColumns,
  showMoreOptions = true,
  showTitleMessageButton = true,
  showHeaderActionGroup = true,
  showHeaderMessageButton = true,
  showHeaderChangeRequestButton = true,
  hideIntegrityTrackerForHeadUnit = false,
  notificationCount = 0,
  productQuotePriceLabel = 'Product Quote Price ($)',
}) => {
  const { label: statusLabel, tone } = statusMeta[rfq.status];
  const orderId = rfq.id; // Order ID for title
  const rfqIdFromSellerPo = rfq.id || rfq.rfqId; // RFQ ID from sellerPo for RFQ ID field
  const isNew = isNewRfq(rfq.createdAt);
  // const isUpdated = isRecentlyUpdated(rfq.updatedAt);
  const dateTime = formatDateTimeDisplay(rfq.createdAt);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleCardClick = useCallback(() => {
    if (onCardClick) {
      onCardClick(rfq.id);
    } else if (rfq.id) {
      if (rfq.status === 'Open') {
        window.location.href = `/app/onGoing-rfq-view-quote/${rfq.id}`;
      } else {
        window.location.href = `/app/onGoing-rfq-view-quote/${rfq.id}?type=InvitedRFQ`;
      }
    }
  }, [onCardClick, rfq.id]);

  const handleChangeRequestClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onChangeRequestClick) {
      onChangeRequestClick(rfq.id);
    } else {
      handleCardClick();
    }
  };
  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onMenuClick) {
      onMenuClick(rfq.id, e);
    }
  };
  const handleMessageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onMessageClick) {
      onMessageClick(rfq.id);
    } else {
      window.location.href = '/app/message';
    }
  };

  const quantityLabel =
    typeof rfq.quantity === 'number'
      ? `${rfq.quantity}${rfq.unit ? ` ${rfq.unit}` : ''}`
      : 'N/A';

  const integrityLabel =
    rfq.integrityTracker === true
      ? 'Yes'
      : rfq.integrityTracker === false
        ? 'No'
        : 'N/A';

  const quotePriceLabel =
    typeof rfq.productQuotePrice === 'number'
      ? `$${rfq.productQuotePrice.toLocaleString('en-US', {
        maximumFractionDigits: 2,
      })}`
      : 'N/A';

  const totalValueLabel =
    typeof rfq.totalEstimatedValue === 'number'
      ? `$${rfq.totalEstimatedValue.toLocaleString('en-US', {
        maximumFractionDigits: 2,
      })}`
      : 'N/A';

  const estimateDaysLabel =
    typeof rfq.estimatedPreparationTimeDays === 'number'
      ? `${rfq.estimatedPreparationTimeDays} days`
      : 'N/A';

  const hideIntegrityTrackerMetric =
    hideIntegrityTrackerForHeadUnit &&
    typeof rfq.unit === 'string' &&
    rfq.unit.trim().toLowerCase() === 'head';

  // Use custom metric columns if provided, otherwise use default
  const metricColumns = customMetricColumns || [
    [
      { label: 'Quotation Date', value: formatDateTime(rfq.createdAt) },
      { label: 'Estimated Preparation Time (days)', value: estimateDaysLabel },
      { label: productQuotePriceLabel, value: quotePriceLabel },
      { label: 'Total Estimated Value ($)', value: totalValueLabel },
    ],
    [
      { label: 'RFQ ID', value: rfqIdFromSellerPo || 'N/A' },
      { label: 'Qty for quote', value: quantityLabel },
      ...(!hideIntegrityTrackerMetric
        ? [{ label: 'Integrity Tracker Required', value: integrityLabel }]
        : []),
      { label: 'Expiring in', value: formatDateTime(rfq.expiresOn) },
    ],
  ];

  return (
    <article
      className={`${styles.rfqCard} ${rfq.hasChangeRequest ? styles.rfqCardChangeRequest : ''} ${className}`}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
    >
      <header className={styles.rfqCardHeader}>
        <div className={styles.rfqCardHeaderLeft}>
          {dateTime && (
            <p className={styles.rfqTimeAgo}>{dateTime}</p>
          )}
          <div className={styles.rfqTitleRow}>
            <h2 className={styles.rfqTitle}>
              {prefix} {orderId} - {rfq.title}
            </h2>
            <div className={styles.rfqCardHeaderRight}>
              {showTitleMessageButton && (
                <button
                  type="button"
                  className={styles.rfqMenuButton}
                  onClick={handleMessageClick}
                  aria-label="View messages"
                >
                  <Image
                    src={messageIcon}
                    alt="Messages"
                    width={26}
                    height={26}
                  />
                </button>
              )}
            </div>
          </div>
          <p className={styles.rfqSubtitle}>
            Posted by {rfq.buyer}
            {/* <span style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle' }}>
              <Image src={maskGroupIcon} alt="Verified" width={16} height={16} />
            </span> */}
          </p>
        </div>
        {showHeaderActionGroup && (
          <div className={styles.rfqCardHeaderRight}>
            {showHeaderMessageButton && (
              <button
                type="button"
                className={styles.rfqMenuButton}
                onClick={handleMessageClick}
                aria-label="View messages"
              >
                <Image src={messageIcon} alt="Messages" width={26} height={26} />
              </button>
            )}
            {notificationCount > 0 && (
              <div className={styles.notificationBadge}>
                {String(notificationCount).padStart(2, '0')}
              </div>
            )}
            {showHeaderChangeRequestButton && rfq.hasChangeRequest && (
              <button
                type="button"
                className={styles.changeRequestButton}
                onClick={handleChangeRequestClick}
              >
                Change Request
              </button>
            )}
            {showMoreOptions && (
              <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
                <button
                  type="button"
                  className={styles.rfqMenuButton}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onMenuClick) onMenuClick(rfq.id, e);
                    setMenuOpen((prev) => !prev);
                  }}
                  aria-label="More options"
                >
                  <i className="bi bi-three-dots-vertical" />
                </button>
                {menuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      zIndex: 200,
                      background: '#ffffff',
                      border: '1px solid #e4e7ec',
                      borderRadius: '8px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                      minWidth: '150px',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '10px 16px',
                        background: 'transparent',
                        border: 'none',
                        textAlign: 'left',
                        fontSize: '14px',
                        color: '#b42318',
                        cursor: 'pointer',
                        fontWeight: 500,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(false);
                        if (onCancelOrder) onCancelOrder(rfq.id);
                      }}
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      <p className={styles.rfqDescription}>{rfq.description}</p>

      {!hideBadges && (
        <div className={styles.rfqCardFooter}>
          <div className={styles.rfqMeta}>
            <span
              className={`${styles.badge} ${rfq.status === 'Open' ? styles.badgeOpen : styles[`tone${tone}`]
                }`}
            >
              {statusLabel}
            </span>
            <span className={`${styles.badge} ${styles.badgeViewed}`}>
              {rfq.metrics.views} Viewed
            </span>
            {rfq?.preferredLocation && (
              <span className={styles.badge}>{rfq.preferredLocation}</span>
            )}
          </div>
        </div>
      )}

      <div className={styles.rfqDetailsSection}>
        <div className={styles.rfqDetailsGrid}>
          <div className={styles.rfqColumn}>
            {metricColumns[0].map((metric, idx) => (
              <div key={idx} className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>{metric.label}</span>
                <span className={styles.rfqValue}>{metric.value}</span>
              </div>
            ))}
          </div>
          <div className={styles.rfqColumn}>
            {metricColumns[1].map((metric, idx) => (
              <div key={idx} className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>{metric.label}</span>
                <span className={styles.rfqValue}>{metric.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};


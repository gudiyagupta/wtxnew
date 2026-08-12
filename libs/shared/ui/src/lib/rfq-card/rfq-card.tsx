'use client';

import React from 'react';
import styles from './rfq-card.module.css';
import { RfqCardProps, RfqStatus, RfqRecommendationBadge } from './types';
import Image from 'next/image';
import maskGroupIcon from '../../assets/Mask group.svg';
import { getCalendarDayDifference } from '@wtx/helper';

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

const recommendationBadgeLabels: Record<RfqRecommendationBadge, string> = {
  OVERSELL_RISK: 'Oversell Risk',
  BEST_MATCH: 'Best Match',
  STOCK_FIT: 'Stock Fit',
  MOQ_MATCH: 'MOQ Match',
  PRICE_FIT: 'Price Fit',
  HIGH_DEMAND: 'High Demand',
};

// Hover copy for each badge, per BA comments on the AI Recommended enhancement.
const recommendationBadgeDescriptions: Record<RfqRecommendationBadge, string> = {
  OVERSELL_RISK:
    'Your current pending quotations plus this RFQ may exceed your available stock. Consider reviewing your inventory before submitting a quotation.',
  BEST_MATCH:
    'This RFQ is an excellent fit for your product. It has a high compatibility score with an exact product match, sufficient stock, and MOQ requirements.',
  STOCK_FIT:
    'You have enough available stock to fulfill this RFQ based on your current inventory.',
  MOQ_MATCH: 'The requested quantity meets your minimum order quantity.',
  PRICE_FIT:
    "The buyer's expected price falls within your acceptable price range.",
  HIGH_DEMAND:
    'Large order opportunity. This RFQ requests a significantly higher quantity than typical, making it a potentially high-value sale.',
};

const MATCH_SCORE_DESCRIPTION =
  'How closely this RFQ matches your listings — scored on product match, available stock, MOQ and price range. A higher score means a stronger fit.';

// The % Match pill is only surfaced for strong fits; anything below this stays
// hidden rather than advertising a weak match on the card.
const MATCH_SCORE_DISPLAY_THRESHOLD = 85;

// Badge pill with a hover/focus tooltip describing what the badge means.
// Kept as a wrapper + sibling tooltip (not nested inside the pill) so the
// pill's own text content stays exactly the badge label.
const BadgeWithTooltip: React.FC<{
  className: string;
  description: string;
  children: React.ReactNode;
}> = ({ className, description, children }) => {
  const tooltipId = React.useId();

  return (
    <span className={styles.badgeTooltipWrap}>
      <span className={className} tabIndex={0} aria-describedby={tooltipId}>
        {children}
      </span>
      <span className={styles.badgeTooltip} id={tooltipId} role="tooltip">
        {description}
      </span>
    </span>
  );
};

const formatExpiryLabel = (expiresOn?: string) => {
  if (!expiresOn) {
    return 'No expiry date';
  }

  const diffInDays = getCalendarDayDifference(expiresOn);

  if (diffInDays === null) {
    return 'No expiry date';
  }

  if (diffInDays > 1) {
    return `Expiring in ${diffInDays} days`;
  }

  if (diffInDays === 1) {
    return 'Expiring tomorrow';
  }

  if (diffInDays === 0) {
    return 'Expiring today';
  }

  const absDays = Math.abs(diffInDays);
  if (absDays === 1) {
    return 'Expired 1 day ago';
  }

  return `Expired ${absDays} days ago`;
};

const isExpired = (expiresOn?: string): boolean => {
  if (!expiresOn) {
    return false;
  }

  const diffInDays = getCalendarDayDifference(expiresOn);
  return diffInDays !== null && diffInDays < 0;
};

const getExpiryTone = (
  expiresOn?: string
): 'expired' | 'expiring' | 'neutral' => {
  if (!expiresOn) {
    return 'neutral';
  }

  const diffInDays = getCalendarDayDifference(expiresOn);
  if (diffInDays === null) {
    return 'neutral';
  }

  if (diffInDays < 0) {
    return 'expired';
  }

  if (diffInDays >= 0) {
    return 'expiring';
  }

  return 'neutral';
};

const formatRelativeTime = (createdAt: string): string => {
  if (!createdAt) {
    return '';
  }

  const now = new Date();
  const created = new Date(createdAt);
  const diffInMs = now.getTime() - created.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(diffInMinutes)) {
    return '';
  }

  if (diffInMinutes < 1) {
    return 'Just now';
  }

  if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? 'Minute' : 'Minutes'} Ago`;
  }

  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'Hour' : 'Hours'} Ago`;
  }

  if (diffInDays === 1) {
    return '1 Day Ago';
  }

  if (diffInDays < 7) {
    return `${diffInDays} Days Ago`;
  }

  return created.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isNewRfq = (createdAt: string): boolean => {
  if (!createdAt) {
    return false;
  }

  const now = new Date();
  const created = new Date(createdAt);
  const diffInMs = now.getTime() - created.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);

  // Consider RFQ as "new" if created within last 24 hours
  return diffInHours <= 24 && !Number.isNaN(diffInHours);
};

const formatRfqId = (id: string): string => {
  if (!id) {
    return '';
  }

  if (id.toUpperCase().startsWith('RFQ')) {
    return id.toUpperCase();
  }

  const numbers = id.replace(/\D/g, '');
  return numbers ? `RFQ${numbers}` : id.toUpperCase();
};

export const RfqCard: React.FC<RfqCardProps> = ({
  rfq,
  onSubmitQuotation,
  onMenuClick,
  onUnverified,
  className = '',
  verificationStatus,
  showMoreOptions = true,
  isSubmittingQuotation = false,
}) => {
  const { label, tone } = statusMeta[rfq.status];
  const expiryTone = getExpiryTone(rfq.expiresOn);
  const expired = isExpired(rfq.expiresOn);
  const isNew = isNewRfq(rfq.createdAt);
  const relativeTime = formatRelativeTime(rfq.createdAt);
  const rfqId = formatRfqId(rfq.id);
  const showMatchScore =
    typeof rfq.matchScorePercent === 'number' &&
    rfq.matchScorePercent >= MATCH_SCORE_DISPLAY_THRESHOLD;

  const handleSubmitQuotation = () => {
    if (isSubmittingQuotation) {
      return;
    }
    const isVerified = !verificationStatus || verificationStatus === 'Verified';
    if (!isVerified) {
      if (onUnverified) {
        onUnverified();
      } else {
        window.location.href = '/app/dashboard';
      }
      return;
    }

    if (onSubmitQuotation) {
      onSubmitQuotation(rfq.id, rfq.status.toLowerCase() as 'open' | 'invited');
    } else if (rfq.id) {
      // Default behavior - can be overridden
      window.location.href = `/app/open-rfq-quote-form/${rfq.id}`;
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onMenuClick) {
      onMenuClick(rfq.id, e);
    }
  };

  return (
    <article
      className={`${styles.rfqCard} ${isNew ? styles.rfqCardNew : ''} ${
        expired ? styles.rfqCardExpired : ''
      } ${className}`}
    >
      {isNew && <span className={styles.newBadge}>New</span>}

      <header className={styles.rfqCardHeader}>
        <div className={styles.rfqCardHeaderLeft}>
          {relativeTime && <p className={styles.rfqTimeAgo}>{relativeTime}</p>}
          <h2 className={styles.rfqTitle}>
            {rfq?.id ? `RFQ ${rfq?.id} - ` : ''}
            {rfq.title}
          </h2>
          <p className={styles.rfqSubtitle}>
            Posted by {rfq.buyer}
            {/* <span style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle' }}>
              <Image src={maskGroupIcon} alt="Verified" width={16} height={16} />
            </span> */}
          </p>
        </div>
        <div className={styles.rfqCardHeaderRight}>
          <button
            type="button"
            className={styles.submitQuotationButton}
            onClick={handleSubmitQuotation}
            disabled={isSubmittingQuotation}
            aria-busy={isSubmittingQuotation}
          >
            {isSubmittingQuotation ? 'Please wait…' : 'Submit Quotation'}
          </button>
          {showMoreOptions && (
            <button
              type="button"
              className={styles.rfqMenuButton}
              onClick={handleMenuClick}
              aria-label="More options"
            >
              <i className="bi bi-three-dots-vertical"></i>
            </button>
          )}
        </div>
      </header>

      <p className={styles.rfqDescription}>{rfq.description}</p>

      <div className={styles.rfqCardFooter}>
        <div className={styles.rfqMeta}>
          {rfq.isAiRecommended ? (
            // BRD §10: at most two badges — slot 1 % Match, slot 2 one BRD
            // badge (Risk wins when risky). Status/views become plain text.
            <>
              {showMatchScore && (
                <BadgeWithTooltip
                  className={`${styles.badge} ${styles.badgeMatch}`}
                  description={MATCH_SCORE_DESCRIPTION}
                >
                  {rfq.matchScorePercent}% Match
                </BadgeWithTooltip>
              )}
              {rfq.recommendationBadge && (
                <BadgeWithTooltip
                  className={`${styles.badge} ${
                    rfq.recommendationBadge === 'OVERSELL_RISK'
                      ? styles.badgeRisk
                      : styles.badgePositive
                  }`}
                  description={
                    recommendationBadgeDescriptions[rfq.recommendationBadge]
                  }
                >
                  {recommendationBadgeLabels[rfq.recommendationBadge]}
                </BadgeWithTooltip>
              )}
              <span className={styles.metaText}>{label}</span>
              <span className={styles.metaText}>
                {rfq.metrics.views} Viewed
              </span>
              {rfq?.isSampleOrder && (
                <span className={styles.metaText}>Sample Product</span>
              )}
            </>
          ) : (
            <>
              {showMatchScore && (
                <BadgeWithTooltip
                  className={`${styles.badge} ${styles.badgeMatch}`}
                  description={MATCH_SCORE_DESCRIPTION}
                >
                  {rfq.matchScorePercent}% Match
                </BadgeWithTooltip>
              )}
              <span
                className={`${styles.badge} ${
                  rfq.status === 'Open'
                    ? styles.badgeOpen
                    : styles[`tone${tone}`]
                }`}
              >
                {label}
              </span>
              <span className={`${styles.badge} ${styles.badgeViewed}`}>
                {rfq.metrics.views} Viewed
              </span>
              {rfq?.isSampleOrder && (
                <span className={styles.badge}>Sample Product</span>
              )}
            </>
          )}
        </div>
        <div
          className={`${styles.expiryBadge} ${
            styles[
              `expiry${
                expiryTone.charAt(0).toUpperCase() + expiryTone.slice(1)
              }`
            ]
          }`}
        >
          {formatExpiryLabel(rfq.expiresOn)}
        </div>
      </div>
    </article>
  );
};

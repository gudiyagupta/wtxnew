import React from 'react';
import { RfqItem, RfqStatus } from './types';
import { ActionButton } from './ui component/rfq-ui';

type ToneKey = 'Success' | 'Warning' | 'Info' | 'Neutral' | 'Danger';

const statusMeta: Record<
  RfqStatus,
  {
    label: string;
    tone: ToneKey;
  }
> = {
  // active: { label: 'Active', tone: 'Success' },
  Open: { label: 'Open', tone: 'Success' },
  Invited: { label: 'Invited', tone: 'Info' },
  draft: { label: 'Draft', tone: 'Neutral' },
  pending: { label: 'Pending', tone: 'Warning' },
  awarded: { label: 'Awarded', tone: 'Info' },
  expired: { label: 'Expired', tone: 'Danger' },
};

const formatExpiryLabel = (expiresOn?: string) => {
  if (!expiresOn) {
    return 'No expiry date';
  }

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(diffInDays)) {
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

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  return diffInDays < 0 && !Number.isNaN(diffInDays);
};

const getExpiryTone = (expiresOn?: string): 'expired' | 'expiring' | 'neutral' => {
  if (!expiresOn) {
    return 'neutral';
  }

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays < 0) {
    return 'expired';
  }

  // All expiring items (not expired) should show in green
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

  return created.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
  // Format ID as RFQ followed by numbers (e.g., RFQ9839303)
  if (!id) {
    return '';
  }
  
  // If ID already starts with RFQ, return as is
  if (id.toUpperCase().startsWith('RFQ')) {
    return id.toUpperCase();
  }
  
  // Extract numbers from ID and format as RFQ + numbers
  const numbers = id.replace(/\D/g, '');
  return numbers ? `RFQ${numbers}` : id.toUpperCase();
};

export const RfqCard = ({
  rfq,
  styles,
   onSubmitQuotation,
}: {
  rfq: RfqItem;
  styles: Record<string, string>;
   onSubmitQuotation?: (rfqId: string, type: 'open' | 'invited') => void;
}) => {
  const { label, tone } = statusMeta[rfq.status];
  const expiryTone = getExpiryTone(rfq.expiresOn);
  const expired = isExpired(rfq.expiresOn);
  const isNew = isNewRfq(rfq.createdAt);
  const relativeTime = formatRelativeTime(rfq.createdAt);
  const rfqId = formatRfqId(rfq.id);

  const handleSubmitQuotation = () => {
    if (rfq.id) {
    const type = rfq.status === 'Invited' ? 'invited' : 'open';
      if (onSubmitQuotation) {
        onSubmitQuotation(rfq.id, type);
      } else {
        // Fallback to direct navigation if prop not provided
        window.location.href = `/app/open-rfq-quote-form/${rfq.id}`;
      }
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement menu dropdown functionality
  };

  return (
    <article className={`${styles.rfqCard} mt-3 ${isNew ? styles.rfqCardNew : ''} ${expired ? styles.rfqCardExpired : ''}`}>
      <span className={styles.newBadge}>New</span>
      
      <header className={styles.rfqCardHeader}>
        <div className={styles.rfqCardHeaderLeft}>
          {relativeTime && (
            <p className={styles.rfqTimeAgo}>{relativeTime}</p>
          )}
          <h2 className={styles.rfqTitle}>
            {`RFQ${rfq?.id} - `}{rfq.title}
          </h2>
          <p className={styles.rfqSubtitle}>Posted by {rfq.buyer}</p>
        </div>
        <div className={styles.rfqCardHeaderRight}>
          <ActionButton
            label='Submit Quotation'
            variant='primary'
            onClick={handleSubmitQuotation}
            styles={styles}
          />
          <button
            type="button"
            className={styles.rfqMenuButton}
            onClick={handleMenuClick}
            aria-label="More options"
          >
            <i className="bi bi-three-dots-vertical"></i>
          </button>
        </div>
      </header>

      <p className={styles.rfqDescription}>{rfq.description}</p>
      
      <div className={styles.rfqCardFooter}>
        <div className={styles.rfqMeta}>
          <span className={`${styles.badge} ${styles[`tone${tone}`]}`}>{label}</span>
          <span className={styles.badge}>
            {rfq.metrics.views} Viewed
          </span>
          {rfq?.preferredLocationDetails?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {rfq.preferredLocationDetails.map((loc, i) => (
                <span key={i} className={styles.badge}>
                  {[loc.city, loc.state, loc.country].filter(Boolean).join(', ')}
                </span>
              ))}
            </div>
          ) : rfq?.preferredLocation ? (
            <span className={styles.badge}>{rfq.preferredLocation}</span>
          ) : null}
         
        </div>
        <div className={`${styles.expiryBadge} ${styles[`expiry${expiryTone.charAt(0).toUpperCase() + expiryTone.slice(1)}`]}`}>
          {formatExpiryLabel(rfq.expiresOn)}
        </div>
      </div>
    </article>
  );
};
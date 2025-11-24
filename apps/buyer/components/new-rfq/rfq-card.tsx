

import { RfqItem, RfqStatus } from './types';

type ToneKey = 'Success' | 'Warning' | 'Info' | 'Neutral' | 'Danger';

const statusMeta: Record<
  RfqStatus,
  {
    label: string;
    tone: ToneKey;
  }
> = {
  active: { label: 'Active', tone: 'Success' },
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

const getExpiryTone = (expiresOn?: string): ToneKey => {
  if (!expiresOn) {
    return 'Neutral';
  }

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  // Expired RFQs show in red
  if (diffInDays < 0) {
    return 'Danger';
  }

  // Expiring tomorrow and future RFQs show in green
  return 'Success';
};

type CardVariant = 'default' | 'ongoing';

export const RfqCard = ({
  rfq,
  styles,
  variant = 'default',
  handleCardClick,
}: {
  rfq: RfqItem;
  styles: Record<string, string>;
  variant?: CardVariant;
  handleCardClick?: (id: string) => void;
}) => {
  const { label, tone } = statusMeta[rfq.status];
  const expiryTone = getExpiryTone(rfq.expiresOn);
  const cardClasses = [styles.rfqCard];

  if (variant === 'ongoing' && rfq.highlight) {
    cardClasses.push(styles.rfqCardOngoing);
  }

  const showApplied = typeof rfq.metrics?.applied === 'number';

  return (
    <article 
      className={`${cardClasses.join(' ')} cursor-pointer`}
      onClick={() => {
        if (handleCardClick && rfq.rfqStatus === 'Ongoing_Discussion') {
          handleCardClick(rfq.id);
        }
      }}>
      <header className={styles.rfqCardHeader}>
        <div>
          <h2 className={styles.rfqTitle}>{rfq.title}</h2>
          <p className={styles.rfqSubtitle}>For {rfq.buyer}</p>
        </div>
        <div className={styles.cardActions}>
          {variant !== 'ongoing' && (
            <div className={`${styles.expiryBadge} ${styles[`tone${expiryTone}`]}`}>
              {formatExpiryLabel(rfq.expiresOn)}
            </div>
          )}
          <button className={styles.menuButton} aria-label="RFQ options">
            <MoreIcon />
          </button>
        </div>
      </header>

      <p className={styles.rfqDescription}>{rfq.description}</p>
      
      {rfq.quantity && (
        <p className={styles.rfqQuantity} style={{ marginTop: '0.5rem', fontWeight: '500' }}>
          Quantity: {rfq.quantity}
        </p>
      )}
<div className='d-flex justify-content-between align-items-center'>
<div className={styles.rfqMeta}>
      {variant !== 'ongoing' && (
        
        <span className={`${styles.badge} ${styles[`tone${tone}`]}`}>{label}</span>
          )}
        {rfq.rfqType && (
          <span className={styles.badge}>{rfq.rfqType === 'open' ? 'Open RFQ' : 'Invited RFQ'}</span>
        )}
        {/* <span className={styles.badge}>
          {rfq.metrics.views.toString().padStart(2, '0')} Viewed
        </span> */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={styles.badge}>
            {rfq.rfqStatus}
          </span>
          {/* Notification badge for Ongoing status */}
       
        </div>
        {rfq.rfqStatus === 'Ongoing_Discussion'  && rfq.status==='active'&& (
          <span className={styles.badge}>
            {rfq.pendingActions !== undefined && rfq.pendingActions > 0 && (
              <span>
                {rfq.pendingActions!.toString().padStart(2, '0')} Applied
              </span>
            )}
          </span>
        )}
        {/* {variant === 'default' && (
          <>
            <span className={styles.badge}>
              {rfq.metrics.replies.toString().padStart(2, '0')} Replies
            </span>
            <span className={styles.badge}>
              {rfq.metrics.quotations.toString().padStart(2, '0')} New Quotations
            </span>
          </>
        )} */}
      </div>
      <div>
      {(rfq.rfqStatus === 'Ongoing_Discussion'  && rfq.status==='active') && 
           rfq.pendingActions !== undefined && rfq.pendingActions > 0 && (
            <span className={styles.notificationBadge}>
              {rfq.pendingActions.toString().padStart(2, '0')}
            </span>
          )}
      </div>
</div>
 
    </article>
  );
};

const MoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M8 9.33333C8.73638 9.33333 9.33333 8.73638 9.33333 8C9.33333 7.26362 8.73638 6.66667 8 6.66667C7.26362 6.66667 6.66667 7.26362 6.66667 8C6.66667 8.73638 7.26362 9.33333 8 9.33333Z"
      fill="currentColor"
    />
    <path
      d="M3.33333 9.33333C4.06971 9.33333 4.66667 8.73638 4.66667 8C4.66667 7.26362 4.06971 6.66667 3.33333 6.66667C2.59695 6.66667 2 7.26362 2 8C2 8.73638 2.59695 9.33333 3.33333 9.33333Z"
      fill="currentColor"
    />
    <path
      d="M12.6667 9.33333C13.403 9.33333 14 8.73638 14 8C14 7.26362 13.403 6.66667 12.6667 6.66667C11.9303 6.66667 11.3333 7.26362 11.3333 8C11.3333 8.73638 11.9303 9.33333 12.6667 9.33333Z"
      fill="currentColor"
    />
  </svg>
);


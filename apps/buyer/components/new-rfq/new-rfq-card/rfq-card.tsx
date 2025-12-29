import { EllipsisVertical } from 'lucide-react';
import { RfqItem, RfqStatus } from '../types';
import parse from 'html-react-parser';
import moment from 'moment';
import styles from './rfq-card.module.css';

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

  // Normalize dates to UTC start of day for accurate day calculation
  const now = new Date();
  const expiry = new Date(expiresOn);
  
  // Get UTC dates at start of day
  const nowUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const expiryUTC = new Date(Date.UTC(expiry.getUTCFullYear(), expiry.getUTCMonth(), expiry.getUTCDate()));
  
  // Calculate difference in days
  const diffInMs = expiryUTC.getTime() - nowUTC.getTime();
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));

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

  // Normalize dates to UTC start of day for accurate day calculation
  const now = new Date();
  const expiry = new Date(expiresOn);
  
  // Get UTC dates at start of day
  const nowUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const expiryUTC = new Date(Date.UTC(expiry.getUTCFullYear(), expiry.getUTCMonth(), expiry.getUTCDate()));
  
  // Calculate difference in days
  const diffInMs = expiryUTC.getTime() - nowUTC.getTime();
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));

  // Expired RFQs show in red
  if (diffInDays < 0) {
    return 'Danger';
  }

  // Expiring tomorrow and future RFQs show in green
  return 'Success';
};

const formatDateTime = (dateTimeStr: string): string => {
  if (!dateTimeStr) {
    return '';
  }

  try {
    return moment(dateTimeStr).format('DD MMM YYYY h:mm A');
  } catch (e) {
    return '';
  }
};

const getCreatedForLabel = (createdFor?: string, typename?: string): string => {
  // First try createdFor field
  if (createdFor) {
    if (createdFor === 'Seller') return 'Seller';
    if (createdFor === 'PPD') return 'PPD';
    if (createdFor === 'Transx') return 'GoX';
  }

  // Fallback to typename
  if (typename) {
    if (typename === 'SellerRFQ') return 'Seller';
    if (typename === 'PpdrRFQ') return 'PPD';
    if (typename === 'TransxRFQ') return 'GoX';
  }

  return 'Seller'; // Default fallback
};

type CardVariant = 'default' | 'ongoing';

export const RfqCard = ({
  rfq,
  variant = 'default',
  handleCardClick,
}: {
  rfq: RfqItem;
  variant?: CardVariant;
  handleCardClick?: (id: string, typename: any) => void;
}) => {
  const { label, tone } = statusMeta[rfq.status];
  const expiryTone = getExpiryTone(rfq.expiresOn);
  const cardClasses = [styles.rfqCard];
  const formattedDateTime = formatDateTime(rfq.createdAt);
  const createdForLabel = getCreatedForLabel(rfq.createdFor, rfq.typename);

  if (variant === 'ongoing' && rfq.highlight) {
    cardClasses.push(styles.rfqCardOngoing);
  }

  return (
    <article
      className={`${cardClasses.join(' ')} cursor-pointer ${rfq.status === 'expired' ? styles.rfqCardExpired : ''}`}
      onClick={() => {
        if (handleCardClick && rfq.rfqStatus === 'Ongoing_Discussion') {
          handleCardClick(rfq?.id, rfq?.typename);
        }
      }}
    >
      <div className={`${styles.rfqCardTopContainer} ${rfq.status === 'expired' ? styles.rfqCardTopContainerExpired : ''}`}>
        <header className={styles.rfqCardHeader}>
          <div>
            {formattedDateTime && (
              <p className={styles.rfqDateTime}>
                {formattedDateTime}
              </p>
            )}
            <h2 className={styles.rfqTitle}>
              {`RFQ${rfq?.id} - `}{rfq?.title}
            </h2>
            <p className={styles.rfqDateTime}>For {createdForLabel}</p>
          </div>
          <div className={styles.cardActions}>
            <div>
              {rfq.rfqStatus === 'Ongoing_Discussion' &&
                rfq.status === 'active' &&
                rfq.pendingActions !== undefined &&
                rfq.pendingActions > 0 && (
                  <span className={styles.notificationBadge}>
                    {rfq?.pendingActions}
                  </span>
                )}
            </div>
            <button className={styles.menuButton} aria-label="RFQ options">
              {/* <MoreIcon /> */}
              <EllipsisVertical size={20} />
            </button>
          </div>
        </header>

        <p className={styles.rfqDescription}>{parse(rfq.description)}</p>
      </div>

      <div className={styles.rfqCardDivider}></div>

      <div className={styles.rfqCardBottomContainer}>
        <div className="d-flex justify-content-between align-items-center">
          <div className={styles.rfqMeta}>
            {variant !== 'ongoing' && (
              <span className={`${styles.badge} ${styles[`tone${tone}`]}`}>
                {label}
              </span>
            )}
            {rfq.rfqType && (
              <span className={styles.badge}>
                {rfq.rfqType === 'open' ? 'Open' : 'Invited '}
              </span>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className={styles.badge}>{rfq.rfqStatus === 'Ongoing_Discussion' ? 'Ongoing Discussion' : rfq.rfqStatus}</span>
              {/* Notification badge for Ongoing status */}
            </div>
            <span className={styles.badge}>
              <span>
                {rfq?.metrics?.views}
              </span>
              Viewed</span>

            {rfq.pendingActions !== undefined && rfq.pendingActions > 0 && (
              <span className={styles.badge}>
                <span>{rfq?.pendingActions}  Applied</span>
              </span>
            )}

            <>
              {/* <span className={styles.badge}>
              {rfq?.metrics?.replies} Replies
            </span> */}
              <span className={styles.badge}>
                {rfq?.metrics?.quotations}  New Quotations
              </span>
              {rfq?.isSampleOrder && (
                <span className={styles.badge}>Sample Order</span>
              )}
            </>
          </div>
          <div>
            {variant !== 'ongoing' && (
              <div
                className={styles.expiryBadge}
              >
                {formatExpiryLabel(rfq?.expiresOn)}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

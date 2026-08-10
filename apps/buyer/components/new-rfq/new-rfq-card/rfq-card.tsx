import { EllipsisVertical } from 'lucide-react';
import { RfqItem, RfqStatus } from '../types';
import parse from 'html-react-parser';
import moment from 'moment';
import {
  getCalendarDayDifference,
  parseDatePreservingLocalDate,
} from '@wtx/helper';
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

const formatExpiryLabel = (expiresOn?: string): string => {
  if (!expiresOn) {
    return 'No expiry date';
  }

  const expiry = parseDatePreservingLocalDate(expiresOn);
  if (!expiry) {
    return 'No expiry date';
  }

  // Normalize both dates to start of the day (prevents time issues)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiryDate = new Date(expiry);
  expiryDate.setHours(0, 0, 0, 0);

  const diffInMs = expiryDate.getTime() - today.getTime();
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));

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
  return absDays === 1
    ? 'Expired 1 day ago'
    : `Expired ${absDays} days ago`;
};


const getExpiryTone = (expiresOn?: string): ToneKey => {
  if (!expiresOn) {
    return 'Neutral';
  }

  const diffInDays = getCalendarDayDifference(expiresOn);
  if (diffInDays === null) {
    return 'Neutral';
  }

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

const formatRfqStatusLabel = (status?: string): string => {
  if (!status) {
    return 'N/A';
  }

  return status.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
};

type CardVariant = 'default' | 'ongoing';

export const RfqCard = ({
  rfq,
  variant = 'default',
  handleCardClick,
  handlerfqclick,
  showPostButton = false,
  onPostClick,
  responsiveMode = 'default',
  hideViewAndQuotationBadges = false,
  hideNoExpiryBadge = false,
}: {
  rfq: RfqItem;
  variant?: CardVariant;
  handleCardClick?: (id: string, typename: any, type: 'open' | 'invited') => void;
  handlerfqclick?: (rfqId: string, typename: any, type: 'open' | 'invited', rfqStatus?: string, poId?: string) => void;
  showPostButton?: boolean;
  onPostClick?: (rfqId: string, typename: string) => void;
  responsiveMode?: 'default' | 'new-rfq';
  hideViewAndQuotationBadges?: boolean;
  hideNoExpiryBadge?: boolean;
}) => {
  const { label, tone } = statusMeta[rfq.status];
  const expiryTone = getExpiryTone(rfq.expiresOn);
  const cardClasses = [styles.rfqCard];
  const formattedDateTime = formatDateTime(rfq.createdAt);
  const createdForLabel = getCreatedForLabel(rfq.createdFor, rfq.typename);
  const isNewRfqMode = responsiveMode === 'new-rfq';
  const hasCustomBadges = Array.isArray(rfq.customBadges) && rfq.customBadges.length > 0;
  const hasDetailItems = Array.isArray(rfq.detailItems) && rfq.detailItems.length > 0;

  if (variant === 'ongoing' && rfq.highlight) {
    cardClasses.push(styles.rfqCardOngoing);
  }
  if (isNewRfqMode) {
    cardClasses.push(styles.rfqCardNewRfq);
  }

  return (
    <article
      className={`${cardClasses.join(' ')} cursor-pointer ${rfq.status === 'expired' ? styles.rfqCardExpired : ''}`}
      onClick={() => {
        if (handleCardClick && rfq.rfqStatus === 'Ongoing_Discussion') {
          handleCardClick(rfq?.id, rfq?.typename, rfq?.rfqType as 'open' | 'invited');
        }
        else {
          handlerfqclick?.(rfq?.id, rfq?.typename, rfq?.rfqType as 'open' | 'invited', rfq?.rfqStatus, rfq?.poId);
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
              {rfq?.title?.startsWith('PO ') ? '' : (
                <span translate="no" className="notranslate">{`RFQ ${rfq?.id} - `}</span>
              )}{rfq?.title}
            </h2>
            <p className={styles.rfqDateTime}>For {createdForLabel}</p>
          </div>
          <div className={styles.headerActionsRight}>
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
            {showPostButton && hasDetailItems && (
              <button
                className={styles.postButton}
                onClick={(e) => {
                  e.stopPropagation();
                  onPostClick?.(rfq.id, rfq.typename || '');
                }}
                aria-label="Post on Secondary Market"
              >
                Post on Secondary Market
              </button>
            )}
            {!isNewRfqMode && (
              <button className={styles.menuButton} aria-label="RFQ options">
                {/* <MoreIcon /> */}
                <EllipsisVertical size={20} />
              </button>
            )}
          </div>
        </header>

        <p className={styles.rfqDescription}>{parse(rfq.description)}</p>

        {hasDetailItems && (
          <section className={styles.detailGrid}>
            {rfq.detailItems?.map((item) => {
              const normalizedLabel =
                String(item.label || '').trim().toUpperCase() === 'AND'
                  ? 'ETA'
                  : item.label;

              return (
              <div key={`${rfq.id}-${item.label}`} className={styles.detailItem}>
                <p className={styles.detailLabel}>{normalizedLabel}</p>
                <p className={styles.detailValue}>{item.value}</p>
              </div>
              );
            })}
          </section>
        )}

        {showPostButton && !hasDetailItems && (
          <div className={styles.postButtonRow}>
            <button
              className={styles.postButton}
              onClick={(e) => {
                e.stopPropagation();
                onPostClick?.(rfq.id, rfq.typename || '');
              }}
              aria-label="Post on Secondary Market"
            >
              Post on Secondary Market
            </button>
          </div>
        )}
      </div>

      <div className={styles.rfqCardDivider}></div>

      <div className={`${styles.rfqCardBottomContainer} ${isNewRfqMode ? styles.rfqCardBottomContainerNewRfq : ''}`}>
        <div className={`${styles.rfqBottomRow} ${isNewRfqMode ? styles.rfqBottomRowNewRfq : ''}`}>
          <div className={styles.rfqMeta}>
            {hasCustomBadges ? (
              <>
                {rfq.customBadges?.map((badge, index) => (
                  <span
                    key={`${rfq.id}-${badge.label}-${index}`}
                    className={`${styles.badge} ${
                      badge.tone ? styles[`tone${badge.tone}`] : ''
                    }`}
                  >
                    {badge.label}
                  </span>
                ))}
              </>
            ) : (
              <>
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
                  <span className={styles.badge}>{rfq.rfqStatus === 'Ongoing_Discussion' ? 'Ongoing Discussion' : rfq.rfqStatus?.replace(/_/g, ' ')}</span>
                </div>
                {!hideViewAndQuotationBadges && (
                  <span className={styles.badge}>
                    <span>
                      {rfq?.metrics?.views}
                    </span>
                    Viewed
                  </span>
                )}

                {rfq.pendingActions !== undefined && rfq.pendingActions > 0 && (
                  <span className={styles.badge}>
                    <span>{rfq?.pendingActions}  Applied</span>
                  </span>
                )}

                {!hideViewAndQuotationBadges && (
                  <span className={styles.badge}>
                    {rfq?.metrics?.quotations} New Quotations
                  </span>
                )}
                {rfq?.isSampleOrder && (
                  <span className={styles.badge}>Sample Order</span>
                )}
              </>
            )}
          </div>
          <div>
            {variant !== 'ongoing' && rfq.rfqStatus !== 'Accepted' && !(hideNoExpiryBadge && !rfq?.expiresOn) && (
              <div
                className={`${styles.expiryBadge} ${styles[`tone${expiryTone}`]} ${isNewRfqMode ? styles.expiryBadgeTag : ''}`}
              >
                {rfq.expiryTextOverride || formatExpiryLabel(rfq?.expiresOn)}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

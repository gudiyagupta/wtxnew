import { useCallback, useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { RfqItem, RfqStatus } from 'apps/seller/components/new-rfq/types';
import styles from 'apps/seller/app/app/new-rfq/active-rfq.module.css';
import detailStyles from './SummaryInfoCard.module.css';
import { CANCEL_QUOTE } from 'apps/seller/graphql/mutation/direct-bank';
import toast from 'react-hot-toast';
import { formatUnit } from '@wtx/helper';

const formatDateTime = (dateString?: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatExpiryLabel = (expiresOn?: string) => {
  if (!expiresOn) return 'No expiry date';

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(diffInDays)) return 'No expiry date';
  if (diffInDays > 1) return `Expiring in ${diffInDays} days`;
  if (diffInDays === 1) return 'Expiring tomorrow';
  if (diffInDays === 0) return 'Expiring today';

  const absDays = Math.abs(diffInDays);
  if (absDays === 1) return 'Expired 1 day ago';
  return `Expired ${absDays} days ago`;
};

const formatRfqId = (id: string): string => {
  if (!id) return '';
  if (id.toUpperCase().startsWith('RFQ')) return id.toUpperCase();
  const numbers = id.replace(/\D/g, '');
  return numbers ? `RFQ${numbers}` : id.toUpperCase();
};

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

const formatRelativeTime = (createdAt: string): string => {
  if (!createdAt) return '';

  const now = new Date();
  const created = new Date(createdAt);
  const diffInMs = now.getTime() - created.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(diffInMinutes)) return '';
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? 'Minute' : 'Minutes'} Ago`;
  }
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'Hour' : 'Hours'} Ago`;
  }
  if (diffInDays === 1) return '1 Day Ago';
  if (diffInDays < 7) return `${diffInDays} Days Ago`;

  return created.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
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

interface OngoingRfqCardProps {
  rfq: RfqItem;
}

export const OngoingRfqCard = ({ rfq }: OngoingRfqCardProps) => {
  const router = useRouter();
  const { label: statusLabel, tone } = statusMeta[rfq.status];

  const [menuOpen, setMenuOpen] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [cancelQuote] = useMutation(CANCEL_QUOTE);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleCancelConfirm = async () => {
    try {
      setCancelLoading(true);
      const { data } = await cancelQuote({
        variables: { input: { quoteId: rfq.id, reason: "Don't need" } },
      });
      if (data?.cancelQuote?.success) {
        toast.success(data.cancelQuote.message || 'Order cancelled successfully');
        setShowCancelModal(false);
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(data?.cancelQuote?.message || 'Failed to cancel order');
        setShowCancelModal(false);
      }
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
      setShowCancelModal(false);
    } finally {
      setCancelLoading(false);
    }
  };

  const handleCardClick = useCallback(() => {
      window.location.href = `/app/onGoing-rfq-view-quote/${rfq.id}`;

  }, [router, rfq.id]);

  const rfqId = formatRfqId(rfq.id);
  const isNew = isNewRfq(rfq.createdAt);
  const relativeTime = formatRelativeTime(rfq.createdAt);

  const quantityLabel =
    typeof rfq.quantity === 'number'
      ? `${rfq.quantity}${rfq.unit ? ` ${formatUnit(rfq.unit)}` : ''}`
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

  const metricColumns = [
    [
      { label: 'Quotation Date', value: formatDateTime(rfq.createdAt) },
      { label: 'Estimated Preparation Time (days)', value: estimateDaysLabel },
      { label: 'Product Quote Price ($)', value: quotePriceLabel },
      { label: 'Total Estimated Value ($)', value: totalValueLabel },
    ],
    [
      { label: 'RFQ ID', value: rfqId || 'N/A' },
      { label: 'Qty for quote', value: quantityLabel },
      { label: 'Integrity Tracker Required', value: integrityLabel },
      { label: 'Expiring in', value: formatExpiryLabel(rfq.expiresOn) },
    ],
  ];

  return (
    <article
      className={`${styles.rfqCard} mt-3 ${isNew ? styles.rfqCardNew : ''}`}
      onClick={handleCardClick}
      role="button"
    >
      {isNew && <span className={styles.newBadge}>New</span>}

      {/* Top section – same style as Active RFQ card */}
      <header className={styles.rfqCardHeader}>
        <div className={styles.rfqCardHeaderLeft}>
          {relativeTime && (
            <p className={styles.rfqTimeAgo}>{relativeTime}</p>
          )}
          <h2 className={styles.rfqTitle}>
            { `RFQ${rfq?.id} - `}
            {rfq.title}
          </h2>
          <p className={styles.rfqSubtitle}>Posted by {rfq.buyer}</p>
          <p className={styles.rfqDescription}>{rfq.description}</p>
        </div>
        <div className={styles.rfqCardHeaderRight}>
          {rfq.hasChangeRequest && (
            <button
              type="button"
              className={styles.primaryActionButton}
              onClick={(e) => {
              
                handleCardClick();
              }}
            >
              Change Request
            </button>
          )}
          <button
            type="button"
            className={styles.rfqMenuButton}
            onClick={() => {
              window.location.href="app/message";
        
           
            }}
            aria-label="View messages"
          >
            <i className="bi bi-chat-dots" />
          </button>
          <div ref={menuRef} style={{ position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <button
              type="button"
              className={styles.rfqMenuButton}
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              aria-label="More options"
            >
              <i className="bi bi-three-dots-vertical"></i>
            </button>
            {menuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  zIndex: 100,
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
                    setShowCancelModal(true);
                  }}
                >
                  Cancel Order
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Status + badges row */}
      <div className={styles.rfqCardFooter}>
        <div className={styles.rfqMeta}>
          <span
            className={`${styles.badge} ${
              styles[`tone${tone}` as keyof typeof styles]
            }`}
          >
            {statusLabel}
          </span>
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
        <div className={styles.expiryBadge}>
          {formatExpiryLabel(rfq.expiresOn)}
        </div>
      </div>

      {/* Bottom quotation detail section – two columns */}
      <div className={detailStyles.rfqDetailsSection}>
        <div className={detailStyles.rfqDetailsGrid}>
          <div className={detailStyles.rfqColumn}>
            {metricColumns[0].map((metric, idx) => (
              <div key={idx} className={detailStyles.rfqDetailRow}>
                <span className={detailStyles.rfqLabel}>{metric.label}</span>
                <span className={detailStyles.rfqValue}>{metric.value}</span>
              </div>
            ))}
          </div>
          <div className={detailStyles.rfqColumn}>
            {metricColumns[1].map((metric, idx) => (
              <div key={idx} className={detailStyles.rfqDetailRow}>
                <span className={detailStyles.rfqLabel}>{metric.label}</span>
                <span className={detailStyles.rfqValue}>{metric.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {showCancelModal && (
        <div
          className="modal show d-block"
          style={{ background: '#00000080', position: 'fixed', inset: 0, zIndex: 1050 }}
          role="dialog"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Cancel Order</h5>
              </div>
              <div className="modal-body">
                <p style={{ margin: 0, fontSize: '15px', color: '#344054' }}>
                  Are you sure you want to cancel this order? This action cannot be undone.
                </p>
              </div>
              <div className="modal-footer" style={{ gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCancelModal(false);
                  }}
                  disabled={cancelLoading}
                >
                  No
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCancelConfirm();
                  }}
                  disabled={cancelLoading}
                >
                  {cancelLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                      Cancelling...
                    </>
                  ) : (
                    'Yes, Cancel'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default OngoingRfqCard;



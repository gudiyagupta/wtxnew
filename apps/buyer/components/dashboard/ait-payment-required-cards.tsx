'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { GET_MY_AIT_REROUTE_REQUESTS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import CancelAitRerouteModal from 'apps/buyer/components/modal/CancelAitRerouteModal';
import styles from './ait-payment-required-cards.module.css';

interface FreightAdjustment {
  min?: number | null;
  max?: number | null;
  baseFreightQuote?: number | null;
  approvedAmount?: number | null;
  currency?: string | null;
}

interface AitRerouteItem {
  listingId?: string | null;
  orderId?: string | null;
  requestId?: string | null;
  productName?: string | null;
  headcount?: number | null;
  status?: string | null;
  statusLabel?: string | null;
  expiryDate?: string | null;
  paymentWindowMinutes?: number | null;
  rerouteDistanceMiles?: number | null;
  freightAdjustment?: FreightAdjustment | null;
  finalPayment?: {
    dueAt?: string | null;
  } | null;
}

interface GetMyAitRerouteRequestsResponse {
  getMyAitRerouteRequests?: {
    success?: boolean;
    message?: string;
    data?: AitRerouteItem[];
  };
}

const URGENT_THRESHOLD_SECONDS = 5 * 60; // < 5 min = urgent

const formatCountdown = (totalSeconds: number): string => {
  if (totalSeconds <= 0) return '00:00:00';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
};

const formatCurrency = (value?: number | null, currency = 'USD'): string => {
  if (value == null || Number.isNaN(value)) return '-';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const getRemainingSeconds = (finalPaymentDueAt?: string | null): number => {
  if (finalPaymentDueAt) {
    const dueTime = new Date(finalPaymentDueAt).getTime();
    if (!Number.isNaN(dueTime)) {
      return Math.max(0, Math.floor((dueTime - Date.now()) / 1000));
    }
  }
  return 0;
};

const AitPaymentRequiredCards = () => {
  const router = useRouter();
  const [, setTick] = useState(0);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [selectedProductName, setSelectedProductName] = useState<string | null>(null);

  const { data, refetch } = useQuery<GetMyAitRerouteRequestsResponse>(
    GET_MY_AIT_REROUTE_REQUESTS,
    { fetchPolicy: 'cache-and-network' }
  );

  const items: AitRerouteItem[] = data?.getMyAitRerouteRequests?.data?.filter(
    (item) => Boolean(item?.listingId) && item?.status === 'GOX_APPROVED_AWAITING_PAYMENT'
  ) ?? [];

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (items.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.headerRow}>
        <h3 className={styles.title}>AIT Payment Required</h3>
        <span className={styles.pendingBadge}>{items.length} Pending</span>
      </div>

      <div className={styles.grid}>
        {items.map((item) => {
          const listingId = item.listingId!;
          const remainingSeconds = getRemainingSeconds(item.finalPayment?.dueAt);
          const isUrgent = remainingSeconds > 0 && remainingSeconds < URGENT_THRESHOLD_SECONDS;
          const isExpired = remainingSeconds === 0;

          const title = [
            item.productName,
            item.headcount != null ? `${item.headcount} Head` : null,
          ]
            .filter(Boolean)
            .join(' - ');

          const currency = item.freightAdjustment?.currency || 'USD';
          const freightMin = item.freightAdjustment?.min;
          const freightMax = item.freightAdjustment?.max;
          const freightRange =
            freightMin != null && freightMax != null
              ? `${formatCurrency(freightMin, currency)} - ${formatCurrency(freightMax, currency)}`
              : item.freightAdjustment?.baseFreightQuote != null
              ? formatCurrency(item.freightAdjustment.baseFreightQuote, currency)
              : '-';

          const goxAdjustment = formatCurrency(
            item.freightAdjustment?.approvedAmount,
            currency
          );

          const deviationMiles =
            item.rerouteDistanceMiles != null
              ? `${item.rerouteDistanceMiles} miles`
              : '-';

          const isOutOfRange =
            item.freightAdjustment?.approvedAmount != null &&
            item.freightAdjustment?.max != null &&
            item.freightAdjustment.approvedAmount > item.freightAdjustment.max;

          return (
            <article
              key={listingId}
              className={`${styles.card} ${isUrgent || isExpired ? styles.urgentCard : styles.warningCard}`}
            >
              <div className={styles.topLine}>
                <p className={`${styles.statusText} ${isUrgent || isExpired ? styles.statusTextUrgent : ''}`}>
                  {isUrgent ? 'Urgent Action' : isExpired ? 'Expired' : item.statusLabel || 'Action Required'}
                </p>
                <div className={`${styles.timerBox} ${isUrgent || isExpired ? styles.timerBoxUrgent : ''}`}>
                  <p className={styles.timerLabel}>
                    {isExpired ? 'Expired' : isUrgent ? 'Expiring Soon' : 'Payment Window'}
                  </p>
                  <p className={`${styles.timerValue} ${isUrgent || isExpired ? styles.timerValueUrgent : ''}`}>
                    {isExpired ? '00:00:00' : formatCountdown(remainingSeconds)}
                  </p>
                </div>
              </div>

              <p className={styles.cardTitle}>{title || '-'}</p>

              <div className={styles.metricWrap}>
                <div>
                  <p className={styles.metricLabel}>Reroute Deviation</p>
                  <p className={styles.metricValue}>{deviationMiles}</p>
                </div>
                <div>
                  <p className={styles.metricLabel}>System Estimated Freight</p>
                  <p className={styles.metricValue}>{freightRange}</p>
                </div>
              </div>

              <div className={`${styles.adjustment} ${isOutOfRange ? styles.urgentAdjustment : ''}`}>
                <p className={styles.adjustmentLabel}>GoX Requested Adjustment</p>
                <p className={styles.adjustmentValue}>{goxAdjustment}</p>
              </div>

              {isOutOfRange && (
                <p className={styles.urgentNote}>
                  This quote exceeds the expected range. You may decline the reroute and receive a refund of your intent fee.
                </p>
              )}

              <div className={styles.actionStack}>
                <button
                  type="button"
                  className={styles.btnPrimaryWide}
                  onClick={() => router.push(`/app/new-rfq/ait-reroute-rfq/${listingId}`)}
                >
                  View Details
                </button>
                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => router.push(`/app/new-rfq/ait-reroute-rfq/${listingId}/payment`)}
                  >
                    Accept Price
                  </button>
                  <button
                    type="button"
                    className={styles.btnDanger}
                    onClick={() => {
                      setSelectedListingId(listingId);
                      setSelectedProductName(item.productName || null);
                      setCancelModalOpen(true);
                    }}
                  >
                    Decline Reroute
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {cancelModalOpen && selectedListingId && (
        <CancelAitRerouteModal
          isOpen={cancelModalOpen}
          onClose={() => {
            setCancelModalOpen(false);
            setSelectedListingId(null);
            setSelectedProductName(null);
          }}
          listingId={selectedListingId}
          productName={selectedProductName}
          onSuccess={() => refetch()}
        />
      )}
    </section>
  );
};

export default AitPaymentRequiredCards;

'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { PpdStepper } from '@wtx/shared/ui';
import { CenteredLoader } from 'apps/buyer/components';
import { NoResult } from 'apps/buyer/components/new-rfq/common/no-result';
import BuyerProfileModal from 'apps/buyer/components/new-rfq/BuyerProfileModal';
import { GET_AIT_PURCHASE_FLOW } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import styles from './page.module.css';

interface Address {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
}

interface AitPurchaseFlowData {
  listingId?: string | null;
  orderId?: string | null;
  requestId?: string | null;
  productName?: string | null;
  productType?: string | null;
  headcount?: number | null;
  requestTypeLabel?: string | null;
  requestCategoryLabel?: string | null;
  purchaseTypeLabel?: string | null;
  statusLabel?: string | null;
  buyerId?:string;
  intentFeeStatusLabel?: string | null;
  currentLocation?: string | null;
  originalRoute?: string | null;
  requestedDelivery?: string | null;
  status?: string | null;
  buyerName?: string | null;
  requestedAt?: string | null;
  reviewReason?: string | null;
  expiryDate?: string | null;
  originalDeliveryAddress?: Address | null;
  requestedDeliveryAddress?: Address | null;
  rerouteDistanceMiles?: number | null;
  maxAllowedRerouteMiles?: number | null;
  weight?:any;
  freightAdjustment?: {
    currency?: string | null;
  } | null;
  intentFee?: {
    amount?: number | null;
    status?: string | null;
  } | null;
  finalPayment?: {
    status?: string | null;
  } | null;
  timelineStatus?: {
    requestCreated?: boolean | null;
    intentFeePaid?: boolean | null;
    goxReview?: boolean | null;
    escrowPayment?: boolean | null;
    orderCreated?: boolean | null;
  } | null;
}

interface GetAitPurchaseFlowResponse {
  getAitPurchaseFlow?: {
    success?: boolean;
    message?: string;
    data?: AitPurchaseFlowData | null;
  };
}

interface AitRerouteRfqDetailClientProps {
  listingId: string;
}

const FALLBACK_VALUE = '-';
const AIT_TIMELINE_STEPS = [
  'Request Created',
  'Intent Fee Paid',
  'GoX Review',
  'Escrow Payment',
  'Order Created',
] as const;

const removeUnderscore = (value?: string | null): string => {
  const text = (value || '').trim();
  if (!text) return FALLBACK_VALUE;
  return text.replace(/_/g, ' ');
};

const formatDate = (value?: string | null): string => {
  if (!value) return FALLBACK_VALUE;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return FALLBACK_VALUE;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
};

const formatCurrency = (
  value?: number | null,
  currency = 'USD'
): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return FALLBACK_VALUE;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatAddress = (address?: Address | null): string => {
  if (!address) return FALLBACK_VALUE;
  const parts = [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.zipCode,
  ].filter(Boolean);

  return parts.length ? parts.join(', ') : FALLBACK_VALUE;
};

const getAitCurrentStatus = (
  status?: string | null,
  statusLabel?: string | null,
  intentFeeStatusLabel?: string | null
): string => {
  const normalized = `${status || ''} ${statusLabel || ''}`.toLowerCase();

  if (
    normalized.includes('transferred') ||
    normalized.includes('order created') ||
    normalized.includes('completed')
  ) {
    return 'ORDER_CREATED';
  }

  if (
    normalized.includes('escrow') ||
    normalized.includes('awaiting payment') ||
    normalized.includes('payment pending') ||
    normalized.includes('payment expired') ||
    normalized.includes('approved')
  ) {
    return 'ESCROW_PAYMENT';
  }

  if (
    normalized.includes('review') ||
    normalized.includes('pending_gox_review') ||
    normalized.includes('rejected')
  ) {
    return 'GOX_REVIEW';
  }

  if ((intentFeeStatusLabel || '').toLowerCase().includes('paid')) {
    return 'INTENT_FEE_PAID';
  }

  return 'REQUEST_CREATED';
};

const getIntentFeeBadge = (intentFeeStatus?: string | null): string => {
  const normalized = (intentFeeStatus || '').toLowerCase();
  if (normalized.includes('paid')) return 'Paid Successfully';
  if (normalized.includes('refund')) return 'Refunded';
  if (normalized.includes('forfeit')) return 'Forfeited';
  return 'Pending';
};

const getReviewStatusLabel = (statusLabel?: string | null): string => {
  const normalized = (statusLabel || '').toLowerCase();
  if (normalized.includes('review')) return 'Under Review';
  if (normalized.includes('reject')) return 'Rejected';
  if (normalized.includes('approve')) return 'Approved';
  return removeUnderscore(statusLabel);
};

const AitRerouteRfqDetailClient = ({
  listingId,
}: AitRerouteRfqDetailClientProps) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

  const { data, loading, error } = useQuery<GetAitPurchaseFlowResponse>(
    GET_AIT_PURCHASE_FLOW,
    {
      variables: { listingId },
      fetchPolicy: 'cache-and-network',
      skip: !listingId,
    }
  );

  const response = data?.getAitPurchaseFlow;
  const item = response?.data;

  if (loading && !item) {
    return (
      <section className={styles.container}>
        <div className={styles.inner}>
          <CenteredLoader />
        </div>
      </section>
    );
  }

  if (error || !response || response.success === false || !item) {
    return (
      <section className={styles.container}>
        <div className={styles.inner}>
          <NoResult title={response?.message || 'Unable to load AIT reroute detail'} />
        </div>
      </section>
    );
  }

  const currency = item.freightAdjustment?.currency || 'USD';
  const intentFeeAmount = formatCurrency(item.intentFee?.amount, currency);
  const rerouteMiles =
    item.rerouteDistanceMiles === null || item.rerouteDistanceMiles === undefined
      ? FALLBACK_VALUE
      : `${item.rerouteDistanceMiles} miles`;
  const routeChangeLabel =
    item.rerouteDistanceMiles === null || item.rerouteDistanceMiles === undefined
      ? FALLBACK_VALUE
      : `${item.rerouteDistanceMiles > 0 ? '+' : ''}${item.rerouteDistanceMiles} miles`;
  const routeWithinLabel =
    item.maxAllowedRerouteMiles === null ||
    item.maxAllowedRerouteMiles === undefined
      ? FALLBACK_VALUE
      : `Within Allowed Reroute Radius (${item.maxAllowedRerouteMiles} miles)`;
  const requestDate = formatDate(item.requestedAt);
  const timelineStatus = getAitCurrentStatus(
    item.status,
    item.statusLabel,
    item.intentFeeStatusLabel
  );
  const isPaymentCompleted = item.finalPayment?.status?.toUpperCase().includes('COMPLETED') ||
    item.finalPayment?.status?.toUpperCase().includes('PAID') ||
    item.status?.toUpperCase().includes('COMPLETED') ||
    item.status?.toUpperCase().includes('ORDER_CREATED') ||
    item.status?.toUpperCase().includes('TRANSFERRED');

  const isPaymentExpired = item.expiryDate ? new Date(item.expiryDate).getTime() <= Date.now() : false;
  const statusLabel = removeUnderscore(item.statusLabel);
  const productName = item.productName || FALLBACK_VALUE;
  const purchaseType = removeUnderscore(item.purchaseTypeLabel);
  const requestTypeLabel =
    removeUnderscore(item.requestCategoryLabel) !== FALLBACK_VALUE
      ? removeUnderscore(item.requestCategoryLabel)
      : removeUnderscore(item.requestTypeLabel);

  const shipmentOverview = [
    { label: 'Livestock', value: productName },
    { label: 'Breed', value: item.productType || 'N/A' },
    {
      label: 'Headcount',
      value:
        item.headcount === null || item.headcount === undefined
          ? FALLBACK_VALUE
          : String(item.headcount),
    },
    { label: 'Weight Range', value: item.weight ? `${item.weight} kg` : 'N/A' },
    {
      label: 'Current Location',
      value: removeUnderscore(item.currentLocation),
    },
    { label: 'Health Certificate', value: 'Verified' },
  ];

  const outcomes = ['Approved', 'Approved with freight adjustment', 'Rejected'];
  const nextSteps = ['Proceed to Escrow', 'Review new costs', 'Intent fee refunded'];

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.headerRow}>
          <div className={styles.titleWrap}>
            <Link href="/app/ait-reroute-rfq" className={styles.backLink}>
              <i className="bi bi-arrow-left" />
            </Link>
            <h1 className={styles.pageTitle}>{`${productName} (${purchaseType})`}</h1>
          </div>
          {item.timelineStatus?.goxReview && !isPaymentExpired && !isPaymentCompleted && (
            <Link
              href={`/app/ait-reroute-rfq/${listingId}/payment`}
              className={styles.ctaButton}
            >
              Proceed to Payment
            </Link>
          )}
        </header>

        <div className={styles.pillRow}>
          <span className={`${styles.pill} ${styles.pillActive}`}>Active</span>
          <span className={styles.pill}>{requestTypeLabel}</span>
          <span className={styles.pill}>For GoX</span>
        </div>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Request Timeline</h2>
          </div>
          <PpdStepper
            timeline={item.timelineStatus}
            steps={[...AIT_TIMELINE_STEPS]}
            communicationStageCount={3}
          />
        </section>

        <section className={styles.topGrid}>
          <article className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.routeHeader}>
                <h2 className={styles.cardTitle}>Delivery Route Comparison</h2>
                <span className={styles.eligibleTag}>Reroute Eligible</span>
              </div>
            </div>

            <div className={styles.routeCompare}>
              <div className={styles.routeBox}>
                <p className={styles.routeLabel}>Original Route</p>
                <p className={styles.routeCity}>{removeUnderscore(item.originalRoute)}</p>
                <p className={styles.routeYard}>{formatAddress(item.originalDeliveryAddress)}</p>
              </div>
              <div className={styles.routeBox}>
                <div className={styles.routeLabelRow}>
                  <p className={styles.routeLabel}>New Route</p>
                  <span className={styles.routeRequestedTag}>Requested</span>
                </div>
                <p className={styles.routeCity}>{removeUnderscore(item.requestedDelivery)}</p>
                <p className={styles.routeYard}>{formatAddress(item.requestedDeliveryAddress)}</p>
              </div>
            </div>

            <div className={styles.distanceRow}>
              <span>Distance Change:</span>
              <span className={styles.distanceBadge}>{routeChangeLabel}</span>
              <span>{routeWithinLabel}</span>
            </div>
          </article>

          <div className={styles.sideStack}>
            <article className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Reroute Request</h2>
              </div>
              <div className={styles.metaGrid}>
                <p className={styles.metaLabel}>Request ID</p>
                <p className={styles.metaValue}>{item.requestId || FALLBACK_VALUE}</p>

                <p className={styles.metaLabel}>Request Date</p>
                <p className={styles.metaValue}>{requestDate}</p>

                <p className={styles.metaLabel}>Intent Fee Paid</p>
                <p className={styles.metaValue}>{intentFeeAmount}</p>

                <p className={styles.metaLabel}>Distance Deviation</p>
                <p className={styles.metaValue}>{rerouteMiles}</p>

                <p className={styles.metaLabel}>Status</p>
                <p className={styles.metaValue}>{statusLabel}</p>
              </div>
            </article>

            <article className={styles.intentBox}>
              <p className={styles.intentTitle}>
                <span className={styles.intentDot} />
                Intent Fee: {intentFeeAmount}
              </p>
              <span className={styles.intentBadge}>
                {isPaymentCompleted ? 'Adjusted in Payment' : getIntentFeeBadge(item.intentFee?.status || item.intentFeeStatusLabel)}
              </span>
              <p className={styles.intentText}>
                {isPaymentCompleted
                  ? 'Payment completed. Intent fee has been credited toward the final payment.'
                  : 'Refundable if GoX rejects the reroute request. Escrow payment will be required after GoX approves the reroute.'}
              </p>
            </article>
          </div>
        </section>

        <section className={styles.bottomGrid}>
          <article className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Shipment Overview</h2>
            </div>
            <div className={styles.shipGrid}>
              {shipmentOverview.map((row) => (
                <div key={row.label}>
                  <p className={styles.shipItemLabel}>{row.label}</p>
                  <p className={styles.shipItemValue}>{row.value}</p>
                </div>
              ))}
            </div>
            <div className={styles.vendorStrip}>
              <div className={styles.vendorLeft}>
                <div className={styles.vendorLogo}>
                  {item.buyerName ? item.buyerName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <p className={styles.vendorLabel}>Current Owner</p>
                  <p className={styles.vendorName}>{item.buyerName || FALLBACK_VALUE}</p>
                </div>
              </div>
              <button
                type="button"
                className={styles.vendorButton}
                onClick={() => setShowProfileModal(true)}
              >
                View Profile
              </button>
            </div>
          </article>

          <article className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.reviewHead}>
                <h2 className={styles.cardTitle}>GoX Review Status</h2>
                <span className={styles.reviewStatus}>
                  {getReviewStatusLabel(item.statusLabel)}
                </span>
              </div>
            </div>

            <p className={styles.updateLabel}>Expected Update</p>
            <p className={styles.updateText}>Estimated decision time: 12-24 hours</p>

            <div className={styles.outcomeGrid}>
              <p className={styles.outcomeTitle}>Possible Outcomes</p>
              {outcomes.map((outcome, index) => (
                <div className={styles.outcomeRow} key={outcome}>
                  <div className={styles.outcomeLeftWrap}>
                    <span
                      className={`${styles.outcomeBullet} ${
                        index === 2 ? styles.outcomeBulletRed : ''
                      }`}
                    />
                    <span className={styles.outcomeLeft}>{outcome}</span>
                  </div>
                  <span className={styles.outcomeRight}>{nextSteps[index] || ''}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>

      {/* Buyer Profile Modal */}
      <BuyerProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        userId={item.buyerId || ''}
        userType="buyer"
      />
    </section>
  );
};

export default AitRerouteRfqDetailClient;

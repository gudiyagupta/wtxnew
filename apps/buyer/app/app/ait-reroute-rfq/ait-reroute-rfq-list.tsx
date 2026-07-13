'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { motion } from 'framer-motion';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import AiRerouteRfqCard, {
  AiRerouteRfqCardItem,
} from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ai-reroute-rfq-card';
import { AitRerouteCardSkeletonList } from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ai-reroute-rfq-card-skeleton';
import { EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import { GET_MY_AIT_REROUTE_REQUESTS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { gridContainerVariants, cardVariants } from 'apps/buyer/utils/motionVariants';
import styles from '../new-rfq/active-rfq.module.css';

interface AitRerouteRequest {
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
  intentFeeStatusLabel?: string | null;
  currentLocation?: string | null;
  originalRoute?: string | null;
  requestedDelivery?: string | null;
  expiryDate?: string | null;
  expiresIn?: string | number | null;
  requestedAt?: string | null;
}

interface GetMyAitRerouteRequestsResponse {
  getMyAitRerouteRequests?: {
    success?: boolean;
    message?: string;
    data?: AitRerouteRequest[];
  };
}

interface AitRerouteListRecord {
  routeId: string;
  card: AiRerouteRfqCardItem;
}

const FALLBACK_VALUE = '-';

const removeUnderscore = (value?: string | null): string => {
  const text = (value || '').trim();
  if (!text) return FALLBACK_VALUE;
  return text.replace(/_/g, ' ');
};

const getExpiryLabel = (
  expiresIn?: string | number | null,
  expiryDate?: string | null
): string => {
  if (typeof expiresIn === 'number') {
    if (expiresIn <= 0) return 'Expired';
    return `Expiring in ${expiresIn} day${expiresIn === 1 ? '' : 's'}`;
  }

  if (typeof expiresIn === 'string' && expiresIn.trim()) {
    const normalized = expiresIn.trim();
    return /^expiring/i.test(normalized)
      ? normalized
      : `Expiring in ${normalized}`;
  }

  if (expiryDate) {
    const expiry = new Date(expiryDate);
    if (!Number.isNaN(expiry.getTime())) {
      const diffMs = expiry.getTime() - Date.now();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays <= 0) return 'Expired';
      return `Expiring in ${diffDays} day${diffDays === 1 ? '' : 's'}`;
    }
  }

  return FALLBACK_VALUE;
};

const toCardRecord = (request: AitRerouteRequest): AitRerouteListRecord => {
  const routeId = request.listingId || '';
  const displayId = request.orderId || request.requestId || FALLBACK_VALUE;

  const productName = request.productName || FALLBACK_VALUE;
  const productType = removeUnderscore(request.productType);
  const purchaseType = removeUnderscore(request.purchaseTypeLabel);
  const currentLocation = removeUnderscore(request.currentLocation);
  const withApprox =
    currentLocation === FALLBACK_VALUE || currentLocation.toLowerCase().includes('approx')
      ? currentLocation
      : `${currentLocation} (Approx)`;

  const parsedDate = request.requestedAt ? new Date(request.requestedAt) : null;
  const createdAtLabel =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? `${new Intl.DateTimeFormat('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(parsedDate)} ${new Intl.DateTimeFormat('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(parsedDate)}`
      : FALLBACK_VALUE;

  return {
    routeId,
    card: {
      id: displayId,
      createdAtLabel,
      title: `${productName} (${purchaseType})`,
      subtitle: 'For GoX',
      requestTypeLabel:
        removeUnderscore(request.requestCategoryLabel) !== FALLBACK_VALUE
          ? removeUnderscore(request.requestCategoryLabel)
          : removeUnderscore(request.requestTypeLabel),
      details: [
        { label: productType, value: productName },
        {
          label: 'Headcounts',
          value:
            request.headcount === null || request.headcount === undefined
              ? FALLBACK_VALUE
              : String(request.headcount),
        },
        {
          label: 'Current Location',
          value: withApprox,
        },
        {
          label: 'Original Route',
          value: removeUnderscore(request.originalRoute),
        },
        {
          label: 'Requested Delivery',
          value: removeUnderscore(request.requestedDelivery),
        },
      ],
      tags: [
        {
          label: removeUnderscore(request.statusLabel),
          tone: 'review',
        },
        {
          label: removeUnderscore(request.requestTypeLabel),
          tone: 'neutral',
        },
        {
          label: removeUnderscore(request.intentFeeStatusLabel),
          tone: (request.intentFeeStatusLabel || '').toLowerCase().includes('paid')
            ? 'warning'
            : 'neutral',
        },
      ],
      expiryLabel: getExpiryLabel(request.expiresIn, request.expiryDate),
    },
  };
};

const AitRerouteRfqList = () => {
  const { data, loading, error } = useQuery<GetMyAitRerouteRequestsResponse>(
    GET_MY_AIT_REROUTE_REQUESTS,
    {
      fetchPolicy: 'cache-and-network',
    }
  );

  const response = data?.getMyAitRerouteRequests;
  const records = useMemo(() => {
    const items = response?.data || [];
    return items
      .filter((item) => Boolean(item?.listingId))
      .map(toCardRecord);
  }, [response?.data]);

  if (loading && records.length === 0) {
    return (
      <section className={styles.container}>
        <TopHeader title="AIT reroute rfq" backoption={false} />
        <div className={styles.inner}>
          <AitRerouteCardSkeletonList count={5} />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className={styles.container}>
        <TopHeader title="AIT reroute rfq" backoption={false} />
        <div className={styles.inner}>
          <EmptyState
            message="Unable to load AIT reroute requests"
            description="Something went wrong while loading. Please refresh and try again."
          />
        </div>
      </section>
    );
  }

  if (response && response.success === false) {
    return (
      <section className={styles.container}>
        <TopHeader title="AIT reroute rfq" backoption={false} />
        <div className={styles.inner}>
          <EmptyState
            message={response.message || 'No AIT reroute requests found'}
            description={EMPTY_STATE_MESSAGES.aitReroute.description}
          />
        </div>
      </section>
    );
  }

  if (records.length === 0) {
    return (
      <section className={styles.container}>
        <TopHeader title="AIT reroute rfq" backoption={false} />
        <div className={styles.inner}>
          <EmptyState
            message="No AIT reroute requests found"
            description={EMPTY_STATE_MESSAGES.aitReroute.description}
          />
        </div>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <TopHeader title="AIT reroute rfq" backoption={false} />
      <div className={styles.inner}>
        <motion.div
          className={styles.rfqGrid}
          variants={gridContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {records.map((item, index) => (
            <motion.div key={item.routeId} custom={index} variants={cardVariants}>
              <Link
                href={`/app/ait-reroute-rfq/${item.routeId}`}
                className="text-decoration-none"
                style={{ color: 'inherit', display: 'block' }}
              >
                <AiRerouteRfqCard item={item.card} />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AitRerouteRfqList;

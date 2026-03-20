'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import styles from '../new-rfq/active-rfq.module.css';
import {
  DatePresetKey,
  FilterOption,
  RfqToolbar,
} from 'apps/ppd/components/new-rfq/rfq-toolbar';
import { RfqItem, RfqStatus } from 'apps/ppd/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/ppd/graphql/queries/rfq';
import Cookies from 'js-cookie';
import { Spinner, OngoingRfqCard } from '@wtx/shared/ui';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import moment from 'moment';

type SortKey = 'Sort By' | 'NEW_TO_OLD' | 'OLD_TO_NEW';
type AmountFilterKey = 'all' | '0-1000' | '1000-5000' | '5000-10000' | '10000+';

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Sort By', value: 'Sort By' },
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

const amountOptions: FilterOption<AmountFilterKey>[] = [
  { label: 'Overall Expected Amount', value: 'all' },
  { label: '$0 - $1,000', value: '0-1000' },
  { label: '$1,000 - $5,000', value: '1000-5000' },
  { label: '$5,000 - $10,000', value: '5000-10000' },
  { label: '$10,000+', value: '10000+' },
];

// ---- Ongoing RFQ specific mapping ----

type GraphQLOngoingRfqItem = {
  id: string;
  typename?: string;
  productName: string;
  buyerName: string;
  unit?: string | null;
  createdFor?: string | null;
  status?: string | null;
  buyerId?: string | null;
  quantity?: number | string | null;
  additionalNotes?: string | null;
  detailRequirements?: string | null;
  estimateTime?: number[] | number | null;
  expectedPrice?: number | null;
  orderStatus?: string | null;
  updateType?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  expiryDate?: string | null;
  quoteId?: string | null;
  currentBids?: number | null;
  deleted?: boolean | null;
  ppdPoId?: string | null;
  quoteSenderIds?: string[] | null;
  cancelledQuoteSenderIds?: string[] | null;
  totalView?: number | null;
  totalNewQuote?: number | null;
  preferredLocation?: string | null;
  estimatedDeliveryTime?: number[] | null;
  productQuotePrice?: number | null;
  totalEstimatedValue?: number | null;
  integrityTracker?: boolean | null;
  attachments?:
    | {
        url?: string | null;
        desc?: string | null;
        name?: string | null;
        type?: string | null;
        id?: string | null;
      }[]
    | null;
  packageDimensions?:
    | {
        boxCount?: number | null;
        height?: number | null;
        length?: number | null;
        measurementUnit?: string | null;
        unit?: string | null;
        weight?: number | null;
        width?: number | null;
      }[]
    | null;
  acceptedQuote?: {
    quoteDetails?: {
      id?: string | null;
      overallPrice?: number | null;
      estimateTime?: number | null;
      quoteStatus?: string | null;
      quoteUpdated?: boolean | null;
      newQuote?: boolean | null;
      updatedAt?: string | null;
      quoteAdditionalNotes?: string | null;
      furtherNegotiationPossible?: boolean | null;
      productExtraImage?:
        | {
            url?: string | null;
            desc?: string | null;
            name?: string | null;
            type?: string | null;
            id?: string | null;
          }[]
        | null;
      changeRequest?:
        | {
            message?: string | null;
            read?: boolean | null;
          }[]
        | null;
    } | null;
    sellerId?: string | null;
    quoteId?: string | null;
  } | null;
  changeRequest?:
    | {
        message?: string | null;
        read?: boolean | null;
      }[]
    | null;
};

const normalizeOngoingStatus = (
  status: string | undefined | null,
  typename?: string
): RfqStatus => {
  // For ongoing discussions we show them as "Open" in UI
  if (status && status.toLowerCase().includes('ongoing')) {
    return 'Open';
  }

  if (typename) {
    const t = typename.toLowerCase();
    if (t === 'invitedrfq') return 'Invited';
    if (t === 'openrfq') return 'Open';
  }

  if (!status) return 'Open';

  const normalized = status.toLowerCase();
  if (normalized === 'open' || normalized === 'invited') {
    return normalized === 'open' ? 'Open' : 'Invited';
  }

  if (['draft', 'pending', 'awarded', 'expired'].includes(normalized)) {
    return normalized as RfqStatus;
  }

  return 'Open';
};

const mapOngoingGraphQLRfqToRfqItem = (
  item: GraphQLOngoingRfqItem
): RfqItem => {
  const status = normalizeOngoingStatus(
    item?.status || undefined,
    item?.typename
  );

  // Handle quantity - can be number, string, or null
  const quantity = (() => {
    if (typeof item?.quantity === 'number') {
      return item.quantity;
    }
    if (typeof item?.quantity === 'string' && item.quantity.trim() !== '') {
      const parsed = parseFloat(item.quantity);
      return !isNaN(parsed) ? parsed : undefined;
    }
    return undefined;
  })();

  const unit = item?.unit ? String(item.unit) : undefined;

  const productQuotePrice =
    typeof item?.productQuotePrice === 'number'
      ? item.productQuotePrice
      : undefined;

  // Handle estimateTime - can be array or number
  const estimateDays = (() => {
    // First check estimatedDeliveryTime (preferred for ongoing RFQs)
    if (
      Array.isArray(item?.estimatedDeliveryTime) &&
      item.estimatedDeliveryTime.length > 0
    ) {
      const value = item.estimatedDeliveryTime[0];
      if (typeof value === 'number') return value;
    }

    // Fallback to estimateTime
    const value = item?.estimateTime;
    if (
      Array.isArray(value) &&
      value.length > 0 &&
      typeof value[0] === 'number'
    ) {
      return value[0];
    }
    if (typeof value === 'number') return value;
    return undefined;
  })();

  // Calculate totalEstimatedValue - prefer from API, then from acceptedQuote, then calculate
  const totalEstimatedValue = (() => {
    // Use totalEstimatedValue from API if available
    if (typeof item?.totalEstimatedValue === 'number') {
      return item.totalEstimatedValue;
    }

    // Use overallPrice from acceptedQuote if available
    const fromQuote = item?.acceptedQuote?.quoteDetails?.overallPrice;
    if (typeof fromQuote === 'number') return fromQuote;

    // Calculate from productQuotePrice and quantity
    if (typeof item?.productQuotePrice === 'number') {
      let qty: number | undefined;
      if (typeof item?.quantity === 'number') {
        qty = item.quantity;
      } else if (
        typeof item?.quantity === 'string' &&
        item.quantity.trim() !== ''
      ) {
        const parsed = parseFloat(item.quantity);
        qty = !isNaN(parsed) ? parsed : undefined;
      }
      if (typeof qty === 'number') {
        return item.productQuotePrice * qty;
      }
    }
    return undefined;
  })();

  const hasChangeRequest =
    Array.isArray(item?.changeRequest) && item.changeRequest.length > 0;

  // Get preferredLocation - handle as string
  const preferredLocation = item?.preferredLocation
    ? String(item.preferredLocation)
    : undefined;

  const rfq: RfqItem = {
    id: String(item?.id || ''),
    title: String(item?.productName || ''),
    buyer: String(item?.buyerName || ''),
    description: String(
      item?.detailRequirements || item?.additionalNotes || ''
    ),
    status,
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views:
        typeof item?.totalView === 'number'
          ? item.totalView
          : Number(item?.currentBids) || 0,
      replies: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
      quotations:
        typeof item?.totalNewQuote === 'number'
          ? item.totalNewQuote
          : Array.isArray(item?.quoteSenderIds)
          ? item.quoteSenderIds.length
          : 0,
    },
    quantity,
    unit,
    integrityTracker:
      typeof item?.integrityTracker === 'boolean'
        ? item.integrityTracker
        : false, // Default to false (shows "No") when null or undefined
    productQuotePrice,
    totalEstimatedValue,
    estimatedPreparationTimeDays: estimateDays,
    hasChangeRequest,
    preferredLocation,
  };

  return rfq;
};

const formatCountLabel = (count: number) => {
  const suffix =
    count === 1
      ? 'Ongoing Discussion Found for You'
      : 'Ongoing Discussions Found for You';
  return `${count} ${suffix}`;
};

const OngoingRfqPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('NEW_TO_OLD');
  const [postedOn, setPostedOn] = useState<DatePresetKey>('all');
  const [customPostedRange, setCustomPostedRange] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({
    startDate: null,
    endDate: null,
  });
  const [amountFilter, setAmountFilter] = useState<AmountFilterKey>('all');
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);

  // Get seller ID from cookies
  useEffect(() => {
    const ppdId = Cookies.get('userId');
    if (ppdId) {
      setCurrentSeller(ppdId);
    }
  }, []);

  // Calculate pagination values
  const from = currentPage * pageSize;

  // Build query input
  const queryInput = useMemo(() => {
    if (!currentSeller) {
      return null;
    }
    const input: any = {
      status: 'Ongoing_Discussion', // keep ongoing discussion status
      sort: sortBy === 'Sort By' ? 'NEW_TO_OLD' : sortBy,
      size: pageSize,
      ppdId: currentSeller,
      from: from,
    };

    // Attach search term if present
    if (searchTerm && searchTerm.trim() !== '') {
      input.search = searchTerm.trim();
    }

    if (
      postedOn !== 'all' &&
      customPostedRange.startDate &&
      customPostedRange.endDate
    ) {
      input.postedTime = {
        gte: moment(customPostedRange.startDate).startOf('day').toISOString(),
        lte: moment(customPostedRange.endDate).endOf('day').toISOString(),
      };
    }

    if (amountFilter !== 'all') {
      const amountRangeMap: Record<
        AmountFilterKey,
        { gte?: number; lte?: number }
      > = {
        all: {},
        '0-1000': { gte: 0, lte: 1000 },
        '1000-5000': { gte: 1000, lte: 5000 },
        '5000-10000': { gte: 5000, lte: 10000 },
        '10000+': { gte: 10000 },
      };
      const amountRange = amountRangeMap[amountFilter];
      input.overallEstimatedAmount = {
        gte: amountRange.gte ?? null,
        lte: amountRange.lte ?? null,
      };
    }

    return input;
  }, [
    currentSeller,
    sortBy,
    searchTerm,
    pageSize,
    from,
    postedOn,
    customPostedRange,
    amountFilter,
  ]);

  // Fetch RFQs from GraphQL
  const { data, loading, error } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
    skip: !queryInput,
  });

  // Map GraphQL data to RfqItem format (ongoing specific mapper)
  const graphqlRfqs: RfqItem[] = useMemo(() => {
    if (
      !data?.getCombinedRFQs?.items ||
      !Array.isArray(data.getCombinedRFQs.items)
    ) {
      return [];
    }

    return (data.getCombinedRFQs.items as GraphQLOngoingRfqItem[]).map(
      mapOngoingGraphQLRfqToRfqItem
    );
  }, [data]);

  // Get total count from API
  const totalItems = data?.getCombinedRFQs?.total || 0;

  // Use GraphQL data
  const rfqs = graphqlRfqs;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [
    sortBy,
    searchTerm,
    postedOn,
    amountFilter,
    customPostedRange.startDate,
    customPostedRange.endDate,
  ]);

  const hasRfqData = rfqs.length > 0;
  const noResults = !loading && rfqs.length === 0;

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };
  const handleChangeRequestClick = (rfqId: string) => {
    window.location.href = `/app/onGoing-rfq-view-quote/${rfqId}`;
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePostedOnChange = (
    preset: DatePresetKey,
    range?: { startDate: Date | null; endDate: Date | null }
  ) => {
    setPostedOn(preset);
    if (range) {
      setCustomPostedRange(range);
    } else if (preset === 'all') {
      setCustomPostedRange({ startDate: null, endDate: null });
    }
  };

  const handleAmountChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setAmountFilter(event.target.value as AmountFilterKey);
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>
              {formatCountLabel(totalItems || rfqs.length)}
            </h3>
          </div>
        </header>

        <RfqToolbar
          styles={styles}
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
          postedOnValue={postedOn}
          onPostedOnChange={handlePostedOnChange}
          customPostedOnRange={customPostedRange}
          amountValue={amountFilter}
          onAmountChange={handleAmountChange}
          amountOptions={amountOptions}
        />

        {loading && (
          <div className={styles.emptyResult}>
            <Spinner show={loading}>
              <div>Loading RFQs...</div>
            </Spinner>
          </div>
        )}

        {!loading && noResults && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No Ongoing RFQs Found</h2>
          </div>
        )}

        {!loading && hasRfqData && !noResults && (
          <>
            <div className={styles.rfqGrid}>
              {rfqs.map((rfq) => (
                <OngoingRfqCard
                  key={rfq.id}
                  rfq={rfq}
                  onChangeRequestClick={handleChangeRequestClick}
                />
              ))}
            </div>
            {totalItems > pageSize && (
              <CustomPaginationPPD
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default OngoingRfqPage;

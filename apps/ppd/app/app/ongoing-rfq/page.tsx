'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion';
import OngoingRfqSkeletonCard from 'apps/ppd/components/spinner/OngoingRfqSkeletonCard';
import { listSoftenVariants, cardExitVariants, zeroResultsVariants, paginationVariants, pageEnterVariants, pageChildVariants, contentRevealVariants } from 'apps/ppd/utils/motionVariants';
import styles from '../new-rfq/active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/ppd/components/new-rfq/rfq-toolbar';
import {
  AmountRangeFilter,
  OngoingRfqCard,
  PostedTimeFilter,
  PostedTimePreset,
  PostedTimeRange,
  SkeletonBone,
  EmptyState,
  EMPTY_STATE_MESSAGES,
} from '@wtx/shared/ui';
import { RfqItem, RfqStatus } from 'apps/ppd/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/ppd/graphql/queries/rfq';
import Cookies from 'js-cookie';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import moment from 'moment';
import toast from 'react-hot-toast';
import { Messagesocket } from 'apps/ppd/utils/messageSocket';
import { SOCKET_MESSAGE_EVENTS } from 'apps/ppd/constants/socket_constant';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';
type HiddenAmountFilterKey = 'all';

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

const hiddenAmountOptions: FilterOption<HiddenAmountFilterKey>[] = [
  { label: 'Overall Estimated Amount', value: 'all' },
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
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[] | null;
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
  unreadChangeRequestCount?: number | null;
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
    Array.isArray(item?.changeRequest) &&
    item.changeRequest.some((cr) => cr.read === false);

  const preferredLocation = item?.preferredLocation ? String(item.preferredLocation) : undefined;
  const preferredLocationDetails = Array.isArray(item?.preferredLocationDetails) && item.preferredLocationDetails.length > 0
    ? item.preferredLocationDetails.map((d: any) => ({ city: d?.city || '', state: d?.state || '', country: d?.country || '' }))
    : undefined;

  const rfq: RfqItem = {
    id: String(item?.id || ''),
    title: String(item?.productName || ''),
    buyer: String(item?.buyerName || ''),
    buyerId: String(item?.buyerId || ''),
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
    unreadChangeRequestCount: Number(item?.unreadChangeRequestCount) || 0,
    preferredLocation,
    preferredLocationDetails,
  };

  return rfq;
};

const formatCountLabel = (count: number) => {
  const suffix =
    count === 1
      ? 'Ongoing Discussion'
      : 'Ongoing Discussions';
  return `${count} ${suffix}`;
};

const OngoingRfqPage = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('NEW_TO_OLD');
  const [postedTimePreset, setPostedTimePreset] =
    useState<PostedTimePreset>('all');
  const [postedTimeRange, setPostedTimeRange] = useState<PostedTimeRange>({
    startDate: null,
    endDate: null,
  });
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [hasFetched, setHasFetched] = useState(false);

  // Get seller ID from cookies
  useEffect(() => {
    const ppdId = Cookies.get('userId');
    if (ppdId) {
      setCurrentSeller(ppdId);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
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
      sort: sortBy,
      size: pageSize,
      ppdId: currentSeller,
      from: from,
    };

    // Attach search term if present
    if (searchTerm && searchTerm.trim() !== '') {
      input.search = searchTerm.trim();
    }

    if (
      postedTimePreset !== 'all' &&
      postedTimeRange.startDate &&
      postedTimeRange.endDate
    ) {
      input.postedTime = {
        gte: moment(postedTimeRange.startDate).startOf('day').toISOString(),
        lte: moment(postedTimeRange.endDate).endOf('day').toISOString(),
      };
    }

    if (minAmount || maxAmount) {
      input.overallEstimatedAmount = {
        gte: minAmount ? Number(minAmount) : null,
        lte: maxAmount ? Number(maxAmount) : null,
      };
    }

    return input;
  }, [
    currentSeller,
    sortBy,
    searchTerm,
    pageSize,
    from,
    postedTimePreset,
    postedTimeRange,
    minAmount,
    maxAmount,
  ]);

  // Fetch RFQs from GraphQL
  const { data, loading, error } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
    skip: !queryInput,
    onCompleted: () => {
      setHasFetched(true);
    },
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
    postedTimePreset,
    postedTimeRange.startDate,
    postedTimeRange.endDate,
    minAmount,
    maxAmount,
  ]);

  const hasRfqData = rfqs.length > 0;
  const noResults = !loading && hasFetched && rfqs.length === 0;
  const isSoftening = loading && rfqs.length > 0;
  const isFiltered =
    searchTerm.trim().length > 0 ||
    postedTimePreset !== 'all' ||
    !!minAmount ||
    !!maxAmount;

  const clearFilters = () => {
    setSearchTerm('');
    setPostedTimePreset('all');
    setPostedTimeRange({ startDate: null, endDate: null });
    setMinAmount('');
    setMaxAmount('');
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };
  const handleChangeRequestClick = (rfqId: string) => {
    window.location.href = `/app/onGoing-rfq-view-quote/${rfqId}`;
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePostedTimeChange = (
    preset: PostedTimePreset,
    range?: PostedTimeRange,
  ) => {
    setPostedTimePreset(preset);
    if (range) {
      setPostedTimeRange(range);
    } else {
      setPostedTimeRange({ startDate: null, endDate: null });
    }
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

    function handleMessageClick(rfq: RfqItem) {
    const { userId, userName, userType } = { userId: rfq.buyerId, userName: rfq.buyer, userType: 'buyer' };
    if (!userId) {
      toast.error('Missing user information');
      return;
    }

    const currentPpdId = Cookies.get('userId');

    const userTypeMapping: Record<string, string> = {
      'Buyer': 'buyerId',
      'Seller': 'sellerId',
      'PPD': 'ppdId',
      'GoX': 'transxId',
      'buyer': 'buyerId',
      'seller': 'sellerId',
      'ppd': 'ppdId',
      'transx': 'transxId',
    };
    const userTypeField = userTypeMapping[userType] || 'buyerId';

    const CreateChatBody: any = {
      ppdId: currentPpdId,
      [userTypeField]: userId,
    };

    const successHandler = (data: any) => {
      if (data?.success && data?.data) {
        const createdChat = {
          ...data.data,
          receiverUser: {
            ...data.data.receiverUser,
            fullName: userName,
          },
        };
        localStorage.setItem('mDetails', JSON.stringify(createdChat));
        router.push('/app/message');
      } else {
        toast.error(data?.message || 'Failed to create chat');
      }
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
    };

    const errorHandler = (err: any) => {
      console.error('[handleMessageClick] Received error:', err);
      toast.error(err?.message || 'Failed to create chat');
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
    };

    Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
    Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
  }

  return (
    <motion.section
      className={styles.container}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.inner}>
        {/* 1. Page Title — first in reveal hierarchy */}
        <motion.header className={styles.header} variants={pageChildVariants}>
          <div>
            <h3 className={styles.pageTitle} translate="no">
              {hasFetched ? (
                formatCountLabel(totalItems || rfqs.length)
              ) : (
                <>
                  <SkeletonBone
                    width={28}
                    height={22}
                    radius={6}
                    style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
                  />
                  Ongoing Discussions
                </>
              )}
            </h3>
          </div>
        </motion.header>

        {/* 2. Filter toolbar — second in reveal hierarchy */}
        <motion.div variants={pageChildVariants}>
        <RfqToolbar
          styles={styles}
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
          postedOnValue={postedTimePreset}
          onPostedOnChange={handlePostedTimeChange}
          customPostedOnRange={postedTimeRange}
          amountValue="all"
          onAmountChange={() => undefined}
          amountOptions={hiddenAmountOptions}
          extraFilter={
            <>
              <PostedTimeFilter
                label="Posted Time"
                value={postedTimePreset}
                customRange={postedTimeRange}
                onChange={handlePostedTimeChange}
              />
              <AmountRangeFilter
                label="Overall Estimated Amount"
                minValue={minAmount}
                maxValue={maxAmount}
                onMinChange={setMinAmount}
                onMaxChange={setMaxAmount}
              />
            </>
          }
        />
        </motion.div>

        {/* 3. Primary data list — filter recomposition + skeleton hydration */}
        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {loading && !hasFetched ? (
              /* Skeleton hydration: blur-to-clear staggered reveal */
              <motion.div
                key="ongoing-rfq-loading"
                variants={contentRevealVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
              >
                {Array.from({ length: 3 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12, scale: 0.995 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.32, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <OngoingRfqSkeletonCard />
                  </motion.div>
                ))}
              </motion.div>
            ) : noResults ? (
              <motion.div
                key="ongoing-rfq-empty"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <EmptyState
                  message={isFiltered ? 'No matching RFQs' : 'No Ongoing RFQs'}
                  description={
                    isFiltered
                      ? EMPTY_STATE_MESSAGES.noSearchResults.description
                      : EMPTY_STATE_MESSAGES.ongoingRfq.description
                  }
                  cta={
                    isFiltered ? (
                      <button
                        type="button"
                        className={styles.clearButton}
                        onClick={clearFilters}
                      >
                        Clear search
                      </button>
                    ) : undefined
                  }
                />
              </motion.div>
            ) : (
              /* Filter recomposition: cards reposition naturally, removed exit, new enter gracefully */
              <motion.div key="ongoing-rfq-list">
                <div className={styles.rfqGrid}>
                  {rfqs.map((rfq, index) => (
                    <motion.div
                      key={rfq.id}
                      custom={index}
                      variants={cardExitVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      layout
                      layoutId={rfq.id}
                      style={{ willChange: 'transform, opacity' }}
                    >
                      <OngoingRfqCard
                        rfq={rfq}
                        showMoreOptions={false}
                        showTitleMessageButton={false}
                        onChangeRequestClick={handleChangeRequestClick}
                        notificationCount={rfq.unreadChangeRequestCount || 0}
                        productQuotePriceLabel="Service Quote Price ($)"
                        onMessageClick={handleMessageClick}
                      />
                    </motion.div>
                  ))}
                </div>

                {/* 4. Supporting content — pagination settles last */}
                <AnimatePresence>
                  {totalItems > pageSize && (
                    <motion.div
                      key="ongoing-rfq-pagination"
                      variants={paginationVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <CustomPaginationPPD
                        totalItems={totalItems}
                        currentPage={currentPage}
                        pageSize={pageSize}
                        onPageChange={handlePageChange}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default OngoingRfqPage;

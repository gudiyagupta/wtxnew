'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import { pageEnterVariants, pageChildVariants, listSoftenVariants, cardExitVariants, zeroResultsVariants, paginationVariants, contentRevealVariants } from 'apps/seller/utils/motionVariants';
import styles from '../new-rfq/active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/seller/components/new-rfq/rfq-toolbar';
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
import CancelQuoteModal from 'apps/seller/components/modal/cancel-quote-modal';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
import { RfqItem, RfqStatus } from 'apps/seller/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import Cookies from 'js-cookie';
import OngoingRfqSkeletonCard from 'apps/seller/components/spinner/OngoingRfqSkeletonCard';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import { useMessageSocketHook } from 'apps/seller/utils';
import toast from 'react-hot-toast';
import { Messagesocket } from 'apps/seller/utils/messageSocket';
import { SOCKET_MESSAGE_EVENTS } from 'apps/seller/utils';
import { useRouter } from 'next/navigation';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';

type StatusFilterType = 'all' | 'OpenRFQ' | 'InvitedRFQ';

const statusOptions: FilterOption<StatusFilterType>[] = [
  { label: 'All Status', value: 'all' },
  { label: 'Open RFQ', value: 'OpenRFQ' },
  { label: 'Invited RFQ', value: 'InvitedRFQ' },
];

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

// ---- Ongoing RFQ specific mapping ----

type GraphQLOngoingRfqItem = {
  id: string;
  productName: string;
  buyerName: string;
  buyerId: string;
  detailRequirements?: string | null;
  preferredLocation?: string[] | null;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[] | null;
  additionalNotes?: string | null;
  status?: string | null;
  expiryDate?: string | null;
  createdAt: string;
  currentBids?: number | null;
  quoteSenderIds?: string[] | null;
  typename?: string;
  quantity?: number | null;
  totalView?: number | null;
  totalNewQuote?: number | null;
  unit?: string | null;
  integrityTracker?: boolean | null;
  productUnitPrice?: number | null;
  productQuotePrice?: number | null;

  estimateTime?: number[] | number | null;
  acceptedQuote?: {
    quoteDetails?: {
      overallPrice?: number | null;
      furtherNegotiationPossible?: boolean | null;
    } | null;
  } | null;
  changeRequest?: { message?: string | null; read?: boolean | null }[] | null;
  unreadChangeRequestCount?: number | null;
  quoteId?: string | null;
};

const normalizeOngoingStatus = (
  status: string | undefined | null,
  typename?: string
): RfqStatus => {
  // For ongoing discussions we show them as "Open" in UI
  if (typename) {
    const t = typename.toLowerCase();
    if (t === 'invitedrfq') return 'Invited';
    if (t === 'openrfq') return 'Open';
  }
  if (status && status.toLowerCase().includes('ongoing')) {
    return 'Open';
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

  const quantity =
    typeof item?.quantity === 'number' ? item.quantity : undefined;

  const unit = item?.unit ? String(item.unit) : undefined;

  const productQuotePrice =
    typeof item?.productQuotePrice === 'number'
      ? item.productQuotePrice
      : undefined;

  const estimateDays = (() => {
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

  const totalEstimatedValue = (() => {
    const fromQuote = item?.acceptedQuote?.quoteDetails?.overallPrice;
    if (typeof fromQuote === 'number') return fromQuote;
    if (
      typeof item?.productUnitPrice === 'number' &&
      typeof item?.quantity === 'number'
    ) {
      return item.productUnitPrice * item.quantity;
    }
    return undefined;
  })();

  const hasChangeRequest =
    Array.isArray(item?.changeRequest) &&
    item.changeRequest.some((cr) => cr.read === false);

  const rfq: RfqItem = {
    id: String(item?.id || ''),
    title: String(item?.productName || ''),
    buyer: String(item?.buyerName || ''),
    buyerId: String(item?.buyerId || ''),
    description: String(
      item?.detailRequirements || item?.additionalNotes || ''
    ),
    status,
    preferredLocation: String(item?.preferredLocation || ''),
    preferredLocationDetails: Array.isArray(item?.preferredLocationDetails) && item.preferredLocationDetails.length > 0
      ? item.preferredLocationDetails.map((d: any) => ({ city: d?.city || '', state: d?.state || '', country: d?.country || '' }))
      : undefined,
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views: Number(item?.totalView) || 0,
      replies: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
      quotations: item?.totalNewQuote || 0,
    },
    quantity,
    unit,
    integrityTracker:
      typeof item?.integrityTracker === 'boolean'
        ? item.integrityTracker
        : null,
    productQuotePrice,
    totalEstimatedValue,
    estimatedPreparationTimeDays: estimateDays,
    hasChangeRequest,
    unreadChangeRequestCount: Number(item?.unreadChangeRequestCount) || 0,
    quoteId: item?.quoteId ? String(item.quoteId) : undefined,
  };

  return rfq;
};

const formatCountLabel = (count: number) => {
  const suffix =
    count === 1
      ? `${count} Ongoing Discussion`
      : `${count} Ongoing Discussions`;
  return ` ${suffix} `;
};

const OngoingRfqPage = () => {
  const router = useRouter();
  const Messagesocket = useMessageSocketHook();
  const [hasFetched, setHasFetched] = useState(false);
  const [displayedRfqs, setDisplayedRfqs] = useState<RfqItem[]>([]);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [openCancel, setOpenCancel] = useState(false);
  const [cancelQuoteId, setCancelQuoteId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('all');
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

  const debouncedSearch = useDebounce(searchTerm, 800);

  // Get seller ID from cookies
  useEffect(() => {
    const sellerId = Cookies.get('userId');
    if (sellerId) {
      setCurrentSeller(sellerId);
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
      sort: sortBy,
      size: pageSize,
      sellerId: currentSeller,
      from: from,
    };

    // Filter by RFQ type the same way active RFQ does
    if (statusFilter !== 'all') {
      input.typeName = statusFilter;
    }

    // Attach search term if present
    if (debouncedSearch && debouncedSearch.trim() !== '') {
      input.search = debouncedSearch.trim();
    }

    if (
      postedTimePreset !== 'all' &&
      postedTimeRange.startDate &&
      postedTimeRange.endDate
    ) {
      const endOfDay = new Date(
        postedTimeRange.endDate.getFullYear(),
        postedTimeRange.endDate.getMonth(),
        postedTimeRange.endDate.getDate(),
        23,
        59,
        59,
        999
      );
      input.createdAt = {
        gte: postedTimeRange.startDate.toISOString(),
        lte: endOfDay.toISOString(),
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
    debouncedSearch,
    pageSize,
    from,
    statusFilter,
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
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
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

  // Commit new results to display state only when data arrives — never clear during a refetch.
  // This mirrors Active Order's onCompleted pattern and keeps stale cards visible while
  // isSoftening dims them, preventing skeleton flash on search/filter/refresh.
  useEffect(() => {
    if (!loading && hasFetched) {
      setDisplayedRfqs(error ? [] : graphqlRfqs);
    }
  }, [graphqlRfqs, loading, hasFetched, error]);

  // Get total count from API
  const totalItems = data?.getCombinedRFQs?.total || 0;

  // Use stable displayed data so stale cards remain visible during refetch
  const rfqs = displayedRfqs;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [
    statusFilter,
    sortBy,
    searchTerm,
    postedTimePreset,
    postedTimeRange,
    minAmount,
    maxAmount,
  ]);

  const hasRfqData = rfqs.length > 0;
  const hasError = Boolean(error);
  const isInitializing = !currentSeller;
  // Show no results only after a real fetch has completed
  const noResults = !!currentSeller && !loading && hasFetched && (hasError || rfqs.length === 0);
  // Soften existing cards during refetch — no skeleton flash on search
  const isSoftening = loading && hasRfqData;
  // Header count shimmers until the first fetch resolves (noun stays visible)
  const isInitialLoading = (isInitializing || loading) && !hasFetched;
  // Whether the user has narrowed the list via search/filters (drives search-aware empty state)
  const hasUserInteracted =
    searchTerm.trim() !== '' ||
    statusFilter !== 'all' ||
    postedTimePreset !== 'all' ||
    minAmount !== '' ||
    maxAmount !== '';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPostedTimePreset('all');
    setPostedTimeRange({ startDate: null, endDate: null });
    setMinAmount('');
    setMaxAmount('');
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value as StatusFilterType);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const handlePostedTimeChange = (
    preset: PostedTimePreset,
    range?: PostedTimeRange
  ) => {
    setPostedTimePreset(preset);
    if (range) {
      setPostedTimeRange(range);
    }
  };

  function handleMessageClick(rfq: RfqItem) {
    const { userId, userName, userType } = {
      userId: rfq.buyerId,
      userName: rfq.buyer,
      userType: 'buyer',
    };
    if (!userId) {
      toast.error('Missing user information');
      return;
    }

    const currentSellerId = Cookies.get('userId');

    const userTypeMapping: Record<string, string> = {
      Buyer: 'buyerId',
      Seller: 'sellerId',
      PPD: 'ppdId',
      GoX: 'transxId',
      buyer: 'buyerId',
      seller: 'sellerId',
      ppd: 'ppdId',
      transx: 'transxId',
    };
    const userTypeField = userTypeMapping[userType] || 'buyerId';

    const CreateChatBody: any = {
      sellerId: currentSellerId,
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
            <h3 className={styles.pageTitle}>
              {isInitialLoading ? (
                <>
                  <SkeletonBone
                    width={28}
                    height={22}
                    radius={6}
                    style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
                  />
                  Ongoing Discussions
                </>
              ) : (
                formatCountLabel(totalItems || rfqs.length)
              )}
            </h3>
          </div>
        </motion.header>

        {/* 2. Filter toolbar — second in reveal hierarchy */}
        <motion.div variants={pageChildVariants}>
          <RfqToolbar
            styles={styles}
            placeholder="Search by RFQ ID or Name"
            searchValue={searchTerm}
            onSearchChange={handleSearchChange}
            statusValue={statusFilter}
            onStatusChange={handleStatusChange}
            statusOptions={statusOptions}
            sortValue={sortBy}
            onSortChange={handleSortChange}
            sortOptions={sortOptions}
            extraFilter={
              <>
                <div className={styles.rfqGrid}>
                  {rfqs.map((rfq) => (
                    <OngoingRfqCard
                      key={rfq.id}
                      rfq={rfq}
                      showMoreOptions={true}
                      showTitleMessageButton={false}
                      notificationCount={rfq.unreadChangeRequestCount || 0}
                      hideIntegrityTrackerForHeadUnit
                      onCancelOrder={(rfqId) => {
                        const quoteId = rfq.quoteId || rfqId;
                        setCancelQuoteId(quoteId);
                        setOpenConfirmation(true);
                      }}
                      onMessageClick={handleMessageClick}
                    />
                  ))}
                </div>
                {totalItems > pageSize && (
                  <CustomPaginationSeller
                    totalItems={totalItems}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            }
          />
        </motion.div>

        {/* 3. Primary data — card grid with skeleton hydration and filter recomposition */}
        <motion.div variants={pageChildVariants}>
          <motion.div
            variants={listSoftenVariants}
            animate={isSoftening ? 'transitioning' : 'idle'}
            style={{ willChange: 'opacity' }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {(isInitializing || loading) && !hasFetched ? (
                /* Skeleton hydration: staggered blur-to-clear reveal — only on true first load */
                <motion.div
                  key="ongoing-rfq-skeleton"
                  className={styles.rfqGrid}
                  variants={contentRevealVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
                >
                  {Array.from({ length: 3 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12, scale: 0.99 }}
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
                    message={hasUserInteracted ? 'No matching RFQs' : 'No Ongoing RFQs Found'}
                    description={
                      hasUserInteracted
                        ? EMPTY_STATE_MESSAGES.noSearchResults.description
                        : EMPTY_STATE_MESSAGES.ongoingRfq.description
                    }
                    cta={
                      hasUserInteracted ? (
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
                /* Filter recomposition: removed cards exit, survivors reposition, new ones enter */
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
                          showMoreOptions={true}
                          showTitleMessageButton={false}
                          notificationCount={rfq.unreadChangeRequestCount || 0}
                          hideIntegrityTrackerForHeadUnit
                          onCancelOrder={(rfqId) => {
                            const quoteId = rfq.quoteId || rfqId;
                            setCancelQuoteId(quoteId);
                            setOpenConfirmation(true);
                          }}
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
                        <CustomPaginationSeller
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
      {openConfirmation && (
        <ConfirmationModal
          title="Cancel Order"
          subtitle="Are you sure you want to cancel this order? This action cannot be undone."
          btnName1="Yes, Cancel"
          btnName2="No, Keep Order"
          onClose={() => setOpenConfirmation(false)}
          successHandler={() => {
            setOpenCancel(true);
          }}
        />
      )}
      {openCancel && (
        <CancelQuoteModal
          quoteId={cancelQuoteId}
          onClose={() => {
            setOpenCancel(false);
            setOpenConfirmation(false);
          }}
        />
      )}
    </motion.section>
  );
};

export default OngoingRfqPage;

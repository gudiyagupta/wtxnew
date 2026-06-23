'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './active-rfq.module.css';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/seller/components/new-rfq/rfq-toolbar';
import {
  AmountRangeFilter,
  PostedTimeFilter,
  PostedTimePreset,
  PostedTimeRange,
  RfqCard,
  RfqItem,
  RfqStatus,
} from '@wtx/shared/ui';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import Cookies from 'js-cookie';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import { getKycStatus } from 'apps/seller/utils';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import { listSoftenVariants, cardExitVariants, zeroResultsVariants, paginationVariants, pageEnterVariants, pageChildVariants, contentRevealVariants } from 'apps/seller/utils/motionVariants';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';

// Type for GraphQL response items (SellerOpenRFQ or SellerInvitedRFQ)
type GraphQLRfqItem = {
  id: string;
  productName: string;
  buyerName: string;
  detailRequirements?: string | null;
  additionalNotes?: string | null;
  preferredLocation?: string[] | null;
  status: string;
  expiryDate?: string | null;
  createdAt: string;
  currentBids?: number | null;
  quoteSenderIds?: string[] | null;
  typename?: string;
};

// Mapping function to transform GraphQL response to RfqItem
export const mapGraphQLRfqToRfqItem = (item: any): RfqItem => {
  // Normalize status to match RfqStatus type based on typename
  const normalizeStatus = (
    status: string | undefined,
    typename?: string
  ): RfqStatus => {
    // Use typename as primary source for determining status
    if (typename) {
      const normalizedTypeName = typename.toLowerCase();
      if (normalizedTypeName === 'invitedrfq') {
        return 'Invited';
      }
      if (normalizedTypeName === 'openrfq') {
        return 'Open';
      }
    }

    // Fallback to status field if typename is not available
    if (!status) {
      return 'Open';
    }

    const normalized = status.toLowerCase();

    // Map "Raised" status to "Open" (Raised RFQs are open for quotes)
    if (normalized === 'raised') {
      return 'Open';
    }

    if (normalized === 'open' || normalized === 'invited') {
      return normalized === 'open' ? 'Open' : 'Invited';
    }

    if (['draft', 'pending', 'awarded', 'expired'].includes(normalized)) {
      return normalized as RfqStatus;
    }

    // Default to 'Open' if status doesn't match
    return 'Open';
  };

  // Safely extract values with proper fallbacks
  const mappedItem: RfqItem = {
    id: String(item?.id || ''),
    title: String(item?.productName || ''),
    buyer: String(item?.buyerName || ''),
    buyerId: item?.buyerId || '',
    preferredLocation: String(item?.preferredLocation || ''),
    description: String(
      item?.detailRequirements || item?.additionalNotes || ''
    ),
    status: normalizeStatus(item?.status, item?.typename),
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views: Number(item?.totalView) || 0,
      replies: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
      quotations: item?.totalNewQuote || 0,
    },
  };

  return mappedItem;
};

// Helper function to map array of GraphQL items
export const mapGraphQLRfqsToRfqItems = (
  items: GraphQLRfqItem[]
): RfqItem[] => {
  return items.map(mapGraphQLRfqToRfqItem);
};

interface ActiveRfqProps {
  rfqs?: RfqItem[];
}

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

const formatCountLabel = (totalItems: number) => {
  return totalItems > 0 ? `${totalItems} New Request for Quotation` : '';
};

const ActiveRfq = ({ rfqs: propRfqs }: ActiveRfqProps) => {
  const [hasFetched, setHasFetched] = useState(false);
  const [displayedRfqs, setDisplayedRfqs] = useState<RfqItem[]>([]);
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
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)

  const [alertText, setAlertText] = useState<{
    title: string;
    line1: string;
    line2?: string;
    ctaLabel?: string;
  }>({
    title: 'KYC Verification',
    line1: '',
    line2: '',
    ctaLabel: 'Start',
  })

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
      status: 'Raised', // Mandatory status
      sort: sortBy,
      size: pageSize,
      sellerId: currentSeller,
      from: from,
    };

    // Add typeName filter if status filter is not 'all'
    if (statusFilter !== 'all') {
      input.typeName = statusFilter;
    }

    // Add search key if search term exists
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
        23, 59, 59, 999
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
  const { data, loading, error, startPolling, stopPolling } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
    skip: !queryInput,
    fetchPolicy: 'network-only',
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
  });

  // Poll every 30 seconds; stop on unmount to avoid memory leaks
  useEffect(() => {
    if (!queryInput) return;
    startPolling(30000);
    return () => {
      stopPolling();
    };
  }, [queryInput, startPolling, stopPolling]);
  // api - get user details
  const { data: sellerData } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller
    },
    skip: !currentSeller,
    errorPolicy: 'all'
  })
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });


  const SellerDetail = sellerData?.getSellerDetailsById?.data;
  const handleCheckOnboarding = () => {
    const isBankAccountAdded = SellerDetail && SellerDetail?.isAccountAdded
    if (!isBankAccountAdded && !bankListData?.fetchPlaidDetail?.accounts) {
      SetShowOnboardingAlert(true)
      setAlertText({
        title: 'Add Bank Account',
        line1: 'Please add your bank account before sending a quote.',
        line2: 'Click on proceed to continue.',
        ctaLabel: 'Proceed',
      })
      return false
    }
    return true
  }

  // Map GraphQL data to RfqItem format
  const graphqlRfqs = useMemo(() => {
    // If there's an error, return empty array
    if (error) {
      return [];
    }

    if (!data?.getCombinedRFQs?.items) {
      return [];
    }

    const items = data.getCombinedRFQs.items;
    if (!Array.isArray(items)) {
      return [];
    }

    return mapGraphQLRfqsToRfqItems(items);
  }, [data, error]);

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

  // Use prop rfqs if explicitly provided, otherwise use stable displayed data
  const rfqs = propRfqs !== undefined ? propRfqs : displayedRfqs;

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
  // queryInput is null until currentSeller resolves — treat that as still loading
  const isInitialising = !currentSeller || !queryInput;
  // Show no results only after a real fetch has completed
  const noResults = !!currentSeller && !loading && hasFetched && (rfqs.length === 0 || !!error);
  // Soften (dim) existing cards during refetch instead of replacing with skeleton
  const isSoftening = loading && hasRfqData;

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

  const handleSubmitQuotation = (rfqId: string, type: 'open' | 'invited') => {
    console.log("type", type);
    console.log("rfqId", rfqId);
    if (rfqId) {
      const isAllowed: boolean = handleCheckOnboarding();
      if (isAllowed) {
        if (type === 'invited') {
          window.location.href = `/app/invited-rfq-submit-quote/${rfqId}`;
        } else {
          window.location.href = `/app/open-rfq-quote-form/${rfqId}`;
        }
      }

    }
  };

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
            <h3 className={styles.pageTitle}>{formatCountLabel(totalItems)}</h3>
          </div>
        </motion.header>

        {/* 2. Filter toolbar — second in reveal hierarchy */}
        <motion.div variants={pageChildVariants}>
        <RfqToolbar
          styles={styles}
          placeholder='Search by RFQ ID or Name'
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
              <PostedTimeFilter
                label="Posted Time"
                value={postedTimePreset}
                customRange={postedTimeRange}
                onChange={handlePostedTimeChange}
              />
              <AmountRangeFilter
                label="Overall Expected Amount"
                minValue={minAmount}
                maxValue={maxAmount}
                onMinChange={setMinAmount}
                onMaxChange={setMaxAmount}
              />
            </>
          }
        />

        </motion.div>

        {/* 3. Primary data — card grid with filter recomposition */}
        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {(isInitialising || loading) && !hasFetched ? (
              /* Skeleton hydration: staggered blur-to-clear reveal — only on true first load */
              <motion.div
                key="seller-rfq-skeleton"
                className={styles.rfqGrid}
                variants={contentRevealVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
              >
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    className={styles.rfqCard}
                    initial={{ opacity: 0, y: 12, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.32, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    style={{ minHeight: 120 }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ height: 14, width: '40%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'rfqShimmer 1.6s ease-in-out infinite' }} />
                      <div style={{ height: 18, width: '65%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'rfqShimmer 1.6s ease-in-out infinite 0.06s' }} />
                      <div style={{ height: 11, width: '85%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'rfqShimmer 1.6s ease-in-out infinite 0.12s' }} />
                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        {[0, 1, 2].map((j) => (
                          <div key={j} style={{ height: 26, width: 70, borderRadius: 8, background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: `rfqShimmer 1.6s ease-in-out infinite ${0.06 * (j + 2)}s` }} />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : noResults ? (
              /* No results / empty state */
              <motion.div
                key="seller-rfq-empty"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className={styles.emptyResult}>
                  <h2 className={styles.emptyResultTitle}>No active RFQ</h2>
                </div>
              </motion.div>
            ) : (
              /* Filter recomposition: removed cards exit, survivors reposition, new ones enter */
              <motion.div key="seller-rfq-list">
                <div className={`${styles.rfqGrid} cursor-pointer`}>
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
                      <RfqCard
                        rfq={rfq}
                        onSubmitQuotation={handleSubmitQuotation}
                        showMoreOptions={false}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 4. Supporting content — pagination settles last */}
        {!isSoftening && hasRfqData && !propRfqs && (
          <AnimatePresence>
            {totalItems > pageSize && (
              <motion.div
                key="seller-rfq-pagination"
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
        )}
        </motion.div>
        {showOnboardingAlert && (
          <AlertWarningModal
            title={alertText.title}
            primaryCtaLabel={alertText.ctaLabel || 'Start'}
            handleAlert={() => {
              SetShowOnboardingAlert(false)
              window.location.href = '/app/profile'
            }}
            handleClose={() => {
              SetShowOnboardingAlert(false)
            }}
            textLine1={alertText.line1}
            textLine2={alertText.line2}
          />
        )}
      </div>
    </motion.section>
  );
};

export default ActiveRfq;

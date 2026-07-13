'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import { GET_ORDER_LIST } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { CustomPagination } from 'apps/buyer/components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  listSoftenVariants,
  cardExitVariants,
  zeroResultsVariants,
} from 'apps/buyer/utils/motionVariants';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { OrderCard, FilterToolbar, DatePresetKey, SortKey, FilterOption } from '../../../components/active-order';
import { ThisMonthDate, ThisWeekDate, isoDateToday } from 'apps/buyer/components/number-converter/utils';
import styles from '../active-order/active-order.module.css';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import {
  NewActiveOrderCard,
  ActiveOrderCardSkeletonList,
  EmptyState,
  EMPTY_STATE_MESSAGES,
} from '@wtx/shared/ui';

type StatusFilter = 'all' | string;

const STATUS_OPTIONS = [
  { label: 'All', value: 'all' },
  { label: 'Payment Initiated', value: 'PAYMENT_INITIATED' },
  { label: 'On Hold', value: 'ON_HOLD' },
  { label: 'Payment Failed', value: 'PAYMENT_FAILED' },
  { label: 'Open', value: 'OPEN' },
  { label: 'Ready for Pickup (Seller)', value: 'READY_FOR_PICKUP_SELLER' },
  { label: 'Ready for Pickup (Buyer)', value: 'READY_FOR_PICKUP_BUYER' },
  { label: 'In Transit (PPD)', value: 'IN_TRANSIT_PPD' },
  { label: 'In Transit', value: 'IN_TRANSIT' },
  { label: 'Process', value: 'PROCESS' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Ready for Pickup (PPD)', value: 'READY_FOR_PICKUP_PPD' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Returned', value: 'RETURNED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const SORT_OPTIONS: FilterOption[] = [
  { label: 'Sort By', value: 'Sort By' },
  { label: 'Latest to Oldest', value: 'desc' },
  { label: 'Oldest to Latest', value: 'asc' },
];

const AMOUNT_OPTIONS: FilterOption[] = [
  { label: 'Overall Estimated Amount', value: 'all' },
  { label: 'Low to High', value: 'asc' },
  { label: 'High to Low', value: 'desc' },
];

const RATING_OPTIONS: FilterOption[] = [
  { label: 'Order Rating', value: 'all' },
  { label: '1 Star', value: '1' },
  { label: '2 Stars', value: '2' },
  { label: '3 Stars', value: '3' },
  { label: '4 Stars', value: '4' },
  { label: '5 Stars', value: '5' },
];

interface OrderItem {
  id: string;
  title?: string;
  productName?: string;
  additionalNotes?: string;
  item?: {
    name?: string;
    image?: string;
    HSNCode?: string;
    categoryName?: string;
    subCategoryName?: string;
    price?: number;
  };
  orderStatus: string;
  createdAt: string;
  updatedAt?: string;
  total: number;
  subTotal?: number;
  poType?: string;
  pickupDate?: string;
  currency?: string;
  categoryName?: string;
  subcategoryName?: string;
  transxOrderDetail?: any[];
  transxOrderDetails?: Array<{
    id?: string;
    title?: string;
    transxNotes?: string;
    orderStatus?: string;
    poType?: string;
    transXOrderType?: string;
    transxOrderId?: string;
    createdAt?: string;
    updatedAt?: string;
    total?: number;
    productName?: string;
    item?: {
      id?: string;
      name?: string;
    };
    seller?: {
      businessName?: string;
    };
    ppd?: {
      businessName?: string;
    };
    transx?: {
      businessName?: string;
    };
    transxPo?: {
      transxOrderId?: string;
      bstPOId?: string;
      ppdPOId?: string;
      orderStatus?: string;
      total?: number;
      createdAt?: string;
    };
  }>;
  seller?: {
    businessName?: string;
    isVerified?: boolean;
  };
  ppd?: {
    businessName?: string;
    isVerified?: boolean;
  };
  transx?: {
    businessName?: string;
    isVerified?: boolean;
  };
  buyer?: {
    fullName?: string;
  };
  subOrders?: any[];
}

interface ExpandedOrders {
  [key: string]: boolean;
}

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'Active Order' : 'Active Orders';
  return `${padded} ${suffix}`;
};

const ActiveOrderPage = () => {
  const [userId, setUserId] = useState<string>('');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  // Tracks whether the first fetch has settled. Until it has, we keep showing
  // the skeleton so the "No Completed Orders" empty state never flashes during
  // the gap between userId resolving and the query starting.
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);
  const [expandedOrders, setExpandedOrders] = useState<ExpandedOrders>({});
  const [subOrdersData, setSubOrdersData] = useState<Record<string, any[]>>({});
  
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('Sort By');
  const [amountSort, setAmountSort] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  
  const [datePreset, setDatePreset] = useState<DatePresetKey>('all');
  const [updateDatePreset, setUpdateDatePreset] = useState<DatePresetKey>('all');
  const [customDateRange, setCustomDateRange] = useState<{ startDate: Date | null; endDate: Date | null }>({
    startDate: null,
    endDate: null,
  });
  const [customUpdateDateRange, setCustomUpdateDateRange] = useState<{ startDate: Date | null; endDate: Date | null }>({
    startDate: null,
    endDate: null,
  });

  const debouncedSearch = useDebounce(searchTerm, 1000);
  // True while the user has typed ahead of the debounce — keeps old cards visible
  const isSearchTransitioning = searchTerm !== debouncedSearch;

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);

  const orderFilter = useMemo(() => {
    const filter: any = {
      buyerId: userId,
      limit: pageSize,
      isCompleted: true,
      skip: currentPage * pageSize,
      asc: sortBy === 'asc' ? true : sortBy === 'desc' ? false : false,
    };

    if (statusFilter !== 'all') {
      filter.orderStatus = [statusFilter];
    }

    if (debouncedSearch.trim()) {
      filter.search = debouncedSearch.trim();
    }

    if (datePreset !== 'all' && datePreset !== 'custom') {
      // Handle preset dates
      if (datePreset === 'today') {
        filter.dateFilter = {
          startDate: isoDateToday.startDate,
          endDate: isoDateToday.endDate,
        };
      } else if (datePreset === 'this_week') {
        filter.dateFilter = {
          startDate: ThisWeekDate.startDate,
          endDate: ThisWeekDate.endDate,
        };
      } else if (datePreset === 'this_month') {
        filter.dateFilter = {
          startDate: ThisMonthDate.startDate,
          endDate: ThisMonthDate.endDate,
        };
      }
    } else if (datePreset === 'custom' && customDateRange.startDate && customDateRange.endDate) {
      filter.dateFilter = {
        startDate: moment(customDateRange.startDate).startOf('day').toISOString(),
        endDate: moment(customDateRange.endDate).endOf('day').toISOString(),
      };
    }

    return filter;
  }, [userId, currentPage, pageSize, sortBy, statusFilter, debouncedSearch, datePreset, customDateRange]);

  const { data, loading, refetch } = useQuery(GET_ORDER_LIST, {
    variables: {
      input: orderFilter,
    },
    fetchPolicy: 'network-only',
    skip: !userId,
    onCompleted: (data) => {
      if (data?.searchOrders?.items) {
        setOrders(data.searchOrders.items);
      }
      setHasLoadedOnce(true);
    },
    onError: () => {
      setHasLoadedOnce(true);
    },
  });

  const totalCount = data?.searchOrders?.pagination?.totalCount || 0;

  useEffect(() => {
    if (data?.searchOrders?.items) {
      let processedOrders = [...data.searchOrders.items];

      // Apply amount sort if needed
      if (amountSort !== 'all') {
        processedOrders.sort((a:any, b:any ) => {
          const aTotal = a.total || 0;
          const bTotal = b.total || 0;
          return amountSort === 'asc' ? aTotal - bTotal : bTotal - aTotal;
        });
      }

      setOrders(processedOrders);
    }
  }, [data, amountSort]);

  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, sortBy, searchTerm, datePreset, amountSort, ratingFilter]);

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const normalizeTransxOrders = (orders: any[] = []) => {
    return orders.map((subOrder) => {
      const poTypeRaw =
        subOrder.poType ||
        subOrder.transXOrderType ||
        (subOrder.transxPo?.isBST ? 'Ppd' : undefined);
      const poType =
        poTypeRaw === 'Transx_Delivery'
          ? 'Transx'
          : poTypeRaw?.toLowerCase() === 'ppd'
            ? 'Ppd'
            : poTypeRaw || 'Transx';

      return {
        ...subOrder,
        id:
          subOrder.id ||
          subOrder.transxOrderId ||
          subOrder.transxPo?.transxOrderId ||
          subOrder.transxPo?.bstPOId ||
          subOrder.transxPo?.ppdPOId ||
          subOrder.transxId,
        poType,
        title: subOrder.title || subOrder.productName || subOrder.item?.name || undefined,
        transxNotes: subOrder.transxNotes || undefined,
        createdAt:
          subOrder.createdAt ||
          subOrder.updatedAt ||
          subOrder.transxPo?.createdAt ||
          new Date().toISOString(),
        orderStatus:
          subOrder.orderStatus || subOrder.transxPo?.orderStatus || '',
        total: subOrder.total ?? subOrder.transxPo?.total ?? 0,
      };
    });
  };

  const toggleSubOrders = (order: OrderItem, forceExpand = false) => {
    const orderId = order.id;

    if (expandedOrders[orderId] && !forceExpand) {
      setExpandedOrders((prev) => {
        const newState = { ...prev };
        delete newState[orderId];
        return newState;
      });
      return;
    }

    setExpandedOrders((prev) => ({ ...prev, [orderId]: true }));

    // Seed sub-orders from searchOrders payload if available
    if (!subOrdersData[orderId]) {
      const transxOrderData = order?.transxOrderDetails || order?.transxOrderDetail || [];
      const normalized = normalizeTransxOrders(transxOrderData);
      setSubOrdersData((prev) => ({
        ...prev,
        [orderId]: normalized,
      }));
    }
  };

  const handleViewOrder = (orderId: string, poType?: string) => {
    window.location.href = `/app/completed-order/${orderId}?PoType=${poType || ''}`;
  };

  // Whether the user has narrowed the list via search/filter — drives the
  // "no results" empty variant vs the true-empty variant.
  const hasUserInteracted =
    searchTerm.trim() !== '' ||
    statusFilter !== 'all' ||
    amountSort !== 'all' ||
    ratingFilter !== 'all' ||
    datePreset !== 'all' ||
    updateDatePreset !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setAmountSort('all');
    setRatingFilter('all');
    setDatePreset('all');
    setUpdateDatePreset('all');
    setCustomDateRange({ startDate: null, endDate: null });
    setCustomUpdateDateRange({ startDate: null, endDate: null });
  };

  const handlePostedOnChange = (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => {
    setDatePreset(preset);
    if (customRange) {
      setCustomDateRange(customRange);
    }
  };

  const handleUpdateTimeChange = (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => {
    setUpdateDatePreset(preset);
    if (customRange) {
      setCustomUpdateDateRange(customRange);
    }
  };

  useEffect(() => {
    const newSubOrders: Record<string, any[]> = {};
    orders.forEach((order) => {
      const transxOrderData = order.transxOrderDetails || order.transxOrderDetail;
      if (transxOrderData?.length) {
        newSubOrders[order.id] = normalizeTransxOrders(transxOrderData);
      }
    });
    if (Object.keys(newSubOrders).length) {
      setSubOrdersData((prev) => ({ ...prev, ...newSubOrders }));
    }
  }, [orders]);

  useEffect(() => {
    orders.forEach((order) => {
      const hasPrefetchedSubs = subOrdersData[order.id]?.length;
      const transxOrderData = order.transxOrderDetails || order.transxOrderDetail;
      if (
        order.poType === 'Transx' &&
        (transxOrderData?.length || hasPrefetchedSubs) &&
        !expandedOrders[order.id]
      ) {
        toggleSubOrders(order, true);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, expandedOrders, subOrdersData]);

  // True initial load — no data yet. Header + filters stay mounted; only the
  // list area swaps to skeletons, so there is no layout shift.
  const isInitialLoading = (!userId || loading || !hasLoadedOnce) && orders.length === 0;

  // Step 1 trigger: soften while any fetch is in-flight over existing results
  const isSoftening = loading || isSearchTransitioning;

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <TopHeader title="Completed Orders" count={totalCount} loading={isInitialLoading} backoption={false} />

        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortOptions={SORT_OPTIONS}
          statusValue={statusFilter}
          onStatusChange={setStatusFilter}
          statusOptions={STATUS_OPTIONS}
          showStatusFilter={false}
          amountValue={amountSort}
          onAmountChange={setAmountSort}
          amountOptions={AMOUNT_OPTIONS}
          ratingValue={ratingFilter}
          onRatingChange={setRatingFilter}
          ratingOptions={RATING_OPTIONS}
          postedOnValue={datePreset}
          onPostedOnChange={handlePostedOnChange}
          updateTimeValue={updateDatePreset}
          onUpdateTimeChange={handleUpdateTimeChange}
          customPostedOnRange={customDateRange}
          customUpdateTimeRange={customUpdateDateRange}
        />

        {/*
          Step 1: Container dims to 0.55 opacity while fetch is in-flight — no white flash.
          Step 2: Departing cards exit concurrently (fade up, 160ms) via AnimatePresence popLayout.
          Step 3: Surviving cards reposition with spring physics via layout + layoutId.
          Step 4: Incoming cards emerge progressively (220ms, staggered) once data settles.
        */}
        {isInitialLoading ? (
          <ActiveOrderCardSkeletonList count={4} />
        ) : (
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {orders.length === 0 && !loading && !isSearchTransitioning ? (
              <motion.div
                key="empty-completed"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
              >
                <EmptyState
                  message={hasUserInteracted ? 'No matching orders' : 'No Completed Orders'}
                  description={
                    hasUserInteracted
                      ? EMPTY_STATE_MESSAGES.noSearchResults.description
                      : EMPTY_STATE_MESSAGES.completedOrder.description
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
              orders.map((order, index) => {
                const isExpanded = expandedOrders[order.id];
                const subOrders = subOrdersData[order.id] || [];

                return (
                  <motion.div
                    key={order.id}
                    custom={index}
                    variants={cardExitVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                    layoutId={order.id}
                    style={{ willChange: 'transform, opacity' }}
                  >
                    <NewActiveOrderCard
                      order={order}
                      isExpanded={isExpanded}
                      subOrders={subOrders}
                      isLoadingSubs={false}
                      onToggleSubOrders={() => toggleSubOrders(order)}
                      onViewOrder={handleViewOrder}
                      showMoreOptions={false}
                    />
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </motion.div>
        )}

        {!isSoftening && orders.length > 0 && (
          <AnimatePresence>
            {totalCount > pageSize && (
              <motion.div
                key="pagination"
                className={styles.paginationWrapper}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, delay: 0.1 }}
              >
                <CustomPagination
                  totalItems={totalCount}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
};

export default ActiveOrderPage;


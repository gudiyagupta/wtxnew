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
import styles from './active-order.module.css';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import {
  NewActiveOrderCard,
  ActiveOrderCardSkeletonList,
  EmptyState,
  EMPTY_STATE_MESSAGES,
} from '@wtx/shared/ui';
import MessageDropdown from 'apps/buyer/components/message/message-dropdown';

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
  { label: 'Returned', value: 'RETURNED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const SORT_OPTIONS: FilterOption[] = [
  { label: 'Latest To Oldest', value: 'desc' },
  { label: 'Oldest To Latest', value: 'asc' },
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
  item?: {
    name?: string;
  };
  orderStatus: string;
  createdAt: string;
  updatedAt?: string;
  total: number;
  poType?: string;
  unreadNotificationCount?: number;
  estimateTime?: number | string;
  transxOrderDetail?: any[];
  transxOrders?: any[];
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
  };
  ppd?: {
    businessName?: string;
  };
  transx?: {
    businessName?: string;
  };
  subOrders?: any[];
}

interface ExpandedOrders {
  [key: string]: boolean;
}

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'Active Order' : 'Active Order';
  return `${padded} ${suffix}`;
};

const ActiveOrderPage = () => {
  const [userId, setUserId] = useState<string>('');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  // Tracks whether the first fetch has settled. Until it has, we keep showing
  // the skeleton so the "No Active Orders" empty state never flashes during the
  // gap between userId resolving and the query starting.
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);
  const [expandedOrders, setExpandedOrders] = useState<ExpandedOrders>({});
  const [subOrdersData, setSubOrdersData] = useState<Record<string, any[]>>({});
  const [openMessageDropdownId, setOpenMessageDropdownId] = useState<string | null>(null);
  
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('desc');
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
  const isSearchTransitioning = searchTerm !== debouncedSearch;

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);

  const orderFilter = useMemo(() => {
    const filter: any = {
      buyerId: userId,
      limit: pageSize,
      isCompleted: false,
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
        setOrders(data.searchOrders.items.filter((o: any) => o.orderStatus !== 'DELIVERED'));
      }
      if (typeof data?.searchOrders?.hasUnreadOrderNotifications === 'number') {
        window.dispatchEvent(new CustomEvent('buyerActiveOrderUnreadCount', { detail: data.searchOrders.hasUnreadOrderNotifications }));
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
      const processedOrders = data.searchOrders.items.filter(
        (o: OrderItem) => o.orderStatus !== 'DELIVERED'
      );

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

  // Keep expanded state fresh on filter change, but never clear orders early —
  // softening animation handles the visual transition while fetch is in flight.
  useEffect(() => {
    setExpandedOrders({});
    setSubOrdersData({});
  }, [statusFilter, datePreset, amountSort, ratingFilter]);

  const handlePageChange = (selectedPage: number) => {
    // Do NOT clear orders — let softening + exit animations handle the transition
    setExpandedOrders({});
    setSubOrdersData({});
    setCurrentPage(selectedPage);
  };

  const normalizeTransxOrders = (orders: any[] = []) => {
    if (!orders || !Array.isArray(orders)) return [];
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

  const getSubOrdersFromOrder = (order: OrderItem): any[] => {
    const details = order.transxOrderDetails || order.transxOrderDetail;
    if (details && Array.isArray(details) && details.length > 0) {
      return normalizeTransxOrders(details);
    }
    const transxOrders = order.transxOrders;
    if (transxOrders && Array.isArray(transxOrders) && transxOrders.length > 0) {
      return normalizeTransxOrders(transxOrders);
    }
    return [];
  };

  const toggleSubOrders = (order: OrderItem, forceExpand = false) => {
    const orderId = order?.id;
    if (!orderId) return;

    if (expandedOrders[orderId] && !forceExpand) {
      setExpandedOrders((prev) => {
        const newState = { ...prev };
        delete newState[orderId];
        return newState;
      });
      return;
    }

    setExpandedOrders((prev) => ({ ...prev, [orderId]: true }));

    if (!subOrdersData[orderId]) {
      const normalized = getSubOrdersFromOrder(order);
      setSubOrdersData((prev) => ({
        ...prev,
        [orderId]: normalized,
      }));
    }
  };

  const handleViewOrder = (orderId: string, poType?: string) => {
    if (!orderId) return;
    window.location.href = `/app/active-order/${orderId}?PoType=${poType || ''}`;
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
      if (!order?.id) return;
      const subs = getSubOrdersFromOrder(order);
      if (subs.length > 0) {
        newSubOrders[order.id] = subs;
      }
    });
    if (Object.keys(newSubOrders).length) {
      setSubOrdersData((prev) => ({ ...prev, ...newSubOrders }));
    }
  }, [orders]);

  useEffect(() => {
    if (isSearchTransitioning || orders.length === 0) return;
    const toExpand: ExpandedOrders = {};
    const toAddSubs: Record<string, OrderItem[]> = {};
    orders.forEach((order) => {
      if (!order?.id || order.poType !== 'Transx') return;
      const subs = getSubOrdersFromOrder(order);
      if (subs.length > 0) {
        toExpand[order.id] = true;
        toAddSubs[order.id] = subs;
      }
    });
    if (Object.keys(toExpand).length) {
      setExpandedOrders((prev) => ({ ...prev, ...toExpand }));
      setSubOrdersData((prev) => ({ ...prev, ...toAddSubs }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, isSearchTransitioning]);

  // True initial load — no data yet. Header + filters stay mounted; only the
  // list area swaps to skeletons, so there is no layout shift.
  const isInitialLoading = (!userId || loading || !hasLoadedOnce) && orders.length === 0;

  // isSoftening: user changed a filter/search but the previous results are
  // still mounted — Step 1 (soften) + Step 2 (exits) happen here via layout.
  const isSoftening = loading || isSearchTransitioning;

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <TopHeader title="Active Orders" count={totalCount} loading={isInitialLoading} backoption={false} />

        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortOptions={SORT_OPTIONS}
          statusValue={statusFilter}
          onStatusChange={setStatusFilter}
          statusOptions={STATUS_OPTIONS}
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
          Step 1 + 2: Container softens (opacity 0.55) while data is in-flight.
          Cards that no longer match exit concurrently — no page unmount, no flash.
          Step 3: layout prop lets remaining cards reposition with spring physics.
          Step 4: Incoming cards emerge progressively once data settles.
        */}
        <AnimatePresence mode="wait">
          {isInitialLoading ? (
            <motion.div
              key="skeleton-loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ActiveOrderCardSkeletonList count={4} />
            </motion.div>
          ) : (
            <motion.div
              key="orders-container"
              variants={listSoftenVariants}
              animate={isSoftening ? 'transitioning' : 'idle'}
              style={{ willChange: 'opacity' }}
            >
              {orders.length === 0 && !loading && !isSearchTransitioning ? (
                <motion.div
                  key="empty-active"
                  variants={zeroResultsVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <EmptyState
                    message={hasUserInteracted ? 'No matching orders' : 'No Active Orders'}
                    description={
                      hasUserInteracted
                        ? EMPTY_STATE_MESSAGES.noSearchResults.description
                        : EMPTY_STATE_MESSAGES.activeOrder.description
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
                <div>
                  {orders.map((order, index) => {
                    const orderKey = order?.id || `order-${index}`;
                    const isExpanded = expandedOrders[orderKey];
                    const subOrders = subOrdersData[orderKey] || [];

                    return (
                      <motion.div
                        key={orderKey}
                        custom={index}
                        variants={cardExitVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        layout
                        style={{ willChange: 'transform, opacity' }}
                        className={styles.orderCardWrapper}
                      >
                        <NewActiveOrderCard
                          order={order}
                          isExpanded={isExpanded}
                          subOrders={subOrders}
                          isLoadingSubs={false}
                          onToggleSubOrders={() => toggleSubOrders(order)}
                          onViewOrder={handleViewOrder}
                          showMoreOptions={false}
                          showHeaderMessageButton={true}
                          onMessageClick={() => setOpenMessageDropdownId(openMessageDropdownId === orderKey ? null : orderKey)}
                          notificationCount={order.unreadNotificationCount || 0}
                        />
                        {openMessageDropdownId === orderKey && (
                          <div className={styles.messageDropdownContainer}>
                            <MessageDropdown
                              orderId={orderKey}
                              orderDetails={order}
                              className={styles.messageDropdown}
                              isOpen={true}
                              onToggle={(isOpen) => {
                                if (!isOpen) setOpenMessageDropdownId(null);
                              }}
                              hideButton={true}
                            />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step 4 continuation: new cards entering after data settled */}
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


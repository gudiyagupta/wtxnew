'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useLazyQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import { motion, AnimatePresence } from 'framer-motion';
import { GET_ORDER_DETAIL, GET_ORDER_LIST } from 'apps/seller/graphql/queries/new-rfq';
import OngoingRfqSkeletonCard from 'apps/seller/components/spinner/OngoingRfqSkeletonCard';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import { useNotificationSocketHook } from 'apps/seller/utils/useNotificationSocketHook';
import { OrderNotificationCountListener } from 'apps/seller/utils/notificationSocket';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import { FilterToolbar, DatePresetKey, SortKey, FilterOption } from '../../../components/active-order';
import { OngoingRfqCard, RfqItem, RfqStatus, SkeletonBone, EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import { formatUnit } from '@wtx/helper';
import { ThisMonthDate, ThisWeekDate, isCurrentday } from 'apps/seller/components/number-converter/utils';
import { removeEmptyKeys } from 'apps/seller/utils/functions';
import MessageDropdown from 'apps/seller/components/message/message-dropdown';
import { listSoftenVariants, cardExitVariants, zeroResultsVariants, paginationVariants, pageEnterVariants, pageChildVariants, contentRevealVariants } from 'apps/seller/utils/motionVariants';
import styles from './active-order.module.css';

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
  buyerId: string;
  sellerId?: string;
  transxId?: string;
  buyerImage?: string;
  productName?: string;
  title?: string;
  item?: {
    name?: string;
    quantity?: number;
    unit?: string;
  };
  orderStatus: string;
  createdAt: string;
  updatedAt?: string;
  total: number;
  poType?: string;
  notes?: string;
  additionalNotes?: string;
  detailRequirements?: string;
  buyer?: {
    fullName?: string;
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
  subOrders?: any[];
  sellerPo?: {
    poId?: string;
    rfqId?: string;
    date?: string;
    quoteId?: string;
  };
  acceptedBidDate?: string;
  productQuotePrice?: number | null;
  totalEstimatedValue?: number | null;
  estimatedPreparationTime?: number;
  integrityTracker?: boolean | null;
  packageDimensions?: Array<{
    boxCount?: number;
  }>;
  additionalRequiredProduct?: Array<any>;
  unreadNotificationCount?: number;
}

interface ExpandedOrders {
  [key: string]: boolean;
}

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'Active Order' : 'Active Orders';
  return `${padded} ${suffix}`;
};

const formatMetricDateTime = (dateString?: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';

  return date.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const formatMetricDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';

  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatMetricCurrency = (value?: number | null) =>
  typeof value === 'number'
    ? `$${value.toLocaleString('en-US', {
      maximumFractionDigits: 2,
    })}`
    : 'N/A';

const mapOrderToRfqItem = (order: OrderItem): RfqItem => {
  // Map order status to RfqStatus
  const statusMap: Record<string, RfqStatus> = {
    'OPEN': 'Open',
    'PAYMENT_INITIATED': 'pending',
    'ON_HOLD': 'pending',
    'PAYMENT_FAILED': 'pending',
    'READY_FOR_PICKUP_SELLER': 'pending',
    'READY_FOR_PICKUP_BUYER': 'pending',
    'IN_TRANSIT_PPD': 'pending',
    'IN_TRANSIT': 'pending',
    'PROCESS': 'pending',
    'PROCESSING': 'pending',
    'READY_FOR_PICKUP_PPD': 'pending',
    'DELIVERED': 'awarded',
    'RETURNED': 'pending',
    'CANCELLED': 'expired',
  };

  const productName = order.title || order.item?.name || order.productName || 'N/A';
  const buyerName = (order.buyer?.fullName || order.buyer?.name || 'N/A') as string;

  // Calculate total number of boxes from packageDimensions
  const numberOfBoxes = order.packageDimensions?.reduce((sum, pkg) => sum + (pkg.boxCount || 0), 0) || 0;

  // Get required materials count from additionalRequiredProduct array length
  const requiredMaterials = order.additionalRequiredProduct?.length || 0;

  // Use sellerPo.date for quotation date if available, otherwise createdAt
  const quotationDate = order.sellerPo?.date || order.createdAt;

  return {
    id: order.id,
    title: productName,
    buyer: buyerName,
    buyerId: order?.buyerId || '',
    description: order.notes || order.additionalNotes || order.detailRequirements || '',
    status: statusMap[order.orderStatus] || 'pending',
    createdAt: quotationDate,
    updatedAt: order.updatedAt,
    metrics: {
      views: 0,
      replies: 0,
      quotations: 0,
    },
    quantity: order.item?.quantity,
    unit: order.item?.unit,
    integrityTracker: order.integrityTracker ?? null,
    productQuotePrice: order.productQuotePrice ?? undefined,
    totalEstimatedValue: order.totalEstimatedValue ?? order.total,
    estimatedPreparationTimeDays: order.estimatedPreparationTime,
    acceptedBidDate: order.acceptedBidDate || order.sellerPo?.date,
    numberOfBoxes: numberOfBoxes > 0 ? numberOfBoxes : undefined,
    requiredMaterials: requiredMaterials > 0 ? requiredMaterials : undefined,
    rfqId: order.sellerPo?.rfqId,
    hasChangeRequest: false,
  };
};

const ActiveOrderPage = () => {
  const [sellerId, setSellerId] = useState<string>('');
  const [hasFetched, setHasFetched] = useState(false);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [expandedOrders, setExpandedOrders] = useState<ExpandedOrders>({});
  const [subOrdersData, setSubOrdersData] = useState<Record<string, any[]>>({});
  const [loadingSubOrders, setLoadingSubOrders] = useState<Record<string, boolean>>({});
  const [openMessageDropdownId, setOpenMessageDropdownId] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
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
  const notificationSocket = useNotificationSocketHook();
  const orderNotificationDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setSellerId(userid);
  }, []);

  // Build filter object for API
  const filterValues = useMemo(() => {
    const filter: any = {
      field: 'createdAt',
      order: sortBy === 'asc' ? 'ASCENDING' : sortBy === 'desc' ? 'DESCENDING' : 'DESCENDING',
    };

    if (statusFilter !== 'all') {
      filter.status = statusFilter;
    }

    // Date filtering - map to appropriate filter structure if needed
    if (datePreset !== 'all' && datePreset !== 'custom') {
      if (datePreset === 'today') {
        filter.startDate = isCurrentday.startDate;
        filter.endDate = isCurrentday.endDate;
      } else if (datePreset === 'this_week') {
        filter.startDate = ThisWeekDate.startDate;
        filter.endDate = ThisWeekDate.endDate;
      } else if (datePreset === 'this_month') {
        filter.startDate = ThisMonthDate.startDate;
        filter.endDate = ThisMonthDate.endDate;
      }
    } else if (datePreset === 'custom' && customDateRange.startDate && customDateRange.endDate) {
      filter.startDate = moment(customDateRange.startDate).startOf('day').toISOString();
      filter.endDate = moment(customDateRange.endDate).endOf('day').toISOString();
    }

    return removeEmptyKeys(filter);
  }, [sortBy, statusFilter, datePreset, customDateRange]);

  // Build API input parameters
  const productInput = useMemo(() => {
    return removeEmptyKeys({
      sellerId: sellerId,
      page: currentPage,
      limit: pageSize,
      orderNumber: debouncedSearch.trim() || undefined,
      filter: filterValues,
    });
  }, [sellerId, currentPage, pageSize, debouncedSearch, filterValues]);

  const { data, loading, refetch } = useQuery(GET_ORDER_LIST, {
    variables: productInput,
    fetchPolicy: 'network-only',
    skip: !sellerId,
    onCompleted: (data) => {
      setHasFetched(true);
      if (data?.getOrderListBySellerId?.data) {
        setOrders(data.getOrderListBySellerId.data.filter((o: any) => o.orderStatus !== 'DELIVERED'));
      }
      const unreadCount = data?.getOrderListBySellerId?.hasUnreadOrderNotifications;
      if (typeof window !== 'undefined' && typeof unreadCount === 'number') {
        window.sessionStorage.setItem('sellerActiveOrderUnreadCount', String(unreadCount));
        window.dispatchEvent(new CustomEvent('seller-active-order-unread-updated', { detail: unreadCount }));
      }
    },
  });

  // Refetch this list in real time when the server signals an order-notification change
  useEffect(() => {
    if (!notificationSocket || !sellerId) return;

    const cleanup = OrderNotificationCountListener(notificationSocket, () => {
      if (orderNotificationDebounceRef.current) clearTimeout(orderNotificationDebounceRef.current);
      orderNotificationDebounceRef.current = setTimeout(() => {
        refetch();
      }, 600);
    });

    return () => {
      cleanup?.();
      if (orderNotificationDebounceRef.current) clearTimeout(orderNotificationDebounceRef.current);
    };
  }, [notificationSocket, sellerId, refetch]);

  // Use real pagination metadata from API; fall back to estimate if absent
  const totalCount = useMemo(() => {
    const pagination = data?.getOrderListBySellerId?.pagination;
    if (pagination?.totalCount != null) {
      return pagination.totalCount;
    }
    if (!data?.getOrderListBySellerId?.data) return 0;
    const dataLength = data.getOrderListBySellerId.data.length;
    if (dataLength < pageSize) {
      // Last page
      return (currentPage - 1) * pageSize + dataLength;
    }
    // Estimate there's at least one more page
    return currentPage * pageSize + 1;
  }, [data, currentPage, pageSize]);

  useEffect(() => {
    if (data?.getOrderListBySellerId?.data) {
      let processedOrders = data.getOrderListBySellerId.data.filter(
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
    setCurrentPage(1);
  }, [statusFilter, sortBy, searchTerm, datePreset, amountSort, ratingFilter]);

  const handlePageChange = (selectedPage: number) => {
    // Convert from 0-based to 1-based page number
    setCurrentPage(selectedPage + 1);
  };

  const [fetchOrderDetails] = useLazyQuery(GET_ORDER_DETAIL);

  const toggleSubOrders = async (orderId: string) => {
    if (expandedOrders[orderId]) {
      setExpandedOrders((prev) => {
        const newState = { ...prev };
        delete newState[orderId];
        return newState;
      });
      return;
    }

    setExpandedOrders((prev) => ({ ...prev, [orderId]: true }));
    setLoadingSubOrders((prev) => ({ ...prev, [orderId]: true }));

    try {
      const { data: orderData } = await fetchOrderDetails({
        variables: { orderId: orderId },
      });

      if (orderData?.getOrderDetailsById?.data?.childOrder) {
        setSubOrdersData((prev) => ({
          ...prev,
          [orderId]: Array.isArray(orderData.getOrderDetailsById.data.childOrder)
            ? orderData.getOrderDetailsById.data.childOrder
            : [orderData.getOrderDetailsById.data.childOrder],
        }));
      } else {
        setSubOrdersData((prev) => ({
          ...prev,
          [orderId]: [],
        }));
      }
    } catch (error) {
      console.error('Error fetching sub-orders:', error);
      setSubOrdersData((prev) => ({
        ...prev,
        [orderId]: [],
      }));
    } finally {
      setLoadingSubOrders((prev) => {
        const newState = { ...prev };
        delete newState[orderId];
        return newState;
      });
    }
  };

  const handleViewOrder = (orderId: string, poType?: string) => {
    window.location.href = `/app/active-order/${orderId}?PoType=${poType || ''}`;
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

  // isInitialising: sellerId not yet resolved from cookie — treat as loading
  const isInitialising = !sellerId;
  // Show no results only after a real fetch has completed (sellerId present = query was not skipped)
  const noResults = !!sellerId && !loading && hasFetched && orders.length === 0;
  const isSoftening = loading && orders.length > 0;
  // Header count shimmers until the first fetch resolves (noun stays visible)
  const isInitialLoading = (isInitialising || loading) && !hasFetched;
  // Whether the user has narrowed the list via search/filters (drives search-aware empty state)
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
              {isInitialLoading ? (
                <>
                  <SkeletonBone
                    width={28}
                    height={22}
                    radius={6}
                    style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
                  />
                  Active Orders
                </>
              ) : (
                formatCountLabel(totalCount)
              )}
            </h3>
          </div>
        </motion.header>

        {/* 2. Filter toolbar — second in reveal hierarchy */}
        <motion.div variants={pageChildVariants}>
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder='Search by Order ID or Name'
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortOptions={SORT_OPTIONS}
          statusValue={statusFilter}
          onStatusChange={setStatusFilter}
          statusOptions={STATUS_OPTIONS}
        />
        </motion.div>

        {/* 3. Primary data list — third in reveal hierarchy, with filter recomposition */}
        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {(isInitialising || loading) && !hasFetched ? (
              /* Skeleton hydration: staggered entrance, blur-to-clear reveal */
              <motion.div
                key="active-order-loading"
                variants={contentRevealVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
              >
                {Array.from({ length: 3 }).map((_, i) => (
                  <OngoingRfqSkeletonCard key={i} />
                ))}
              </motion.div>
            ) : noResults ? (
              <motion.div
                key="active-order-empty"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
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
              /* Filter recomposition: cards reposition naturally, new ones enter gracefully */
              <motion.div key="active-order-list">
            <div className={styles.orderList + ' cursor-pointer'}>
              {orders.map((order, index) => {
                const rfqItem = mapOrderToRfqItem(order);
                const quantityLabel =
                  typeof rfqItem.quantity === 'number'
                    ? `${rfqItem.quantity}${rfqItem.unit ? ` ${formatUnit(rfqItem.unit)}` : ''}`
                    : 'N/A';
                const integrityLabel =
                  rfqItem.integrityTracker === true
                    ? 'Yes'
                    : rfqItem.integrityTracker === false
                      ? 'No'
                      : 'N/A';
                const estimateDaysLabel =
                  typeof rfqItem.estimatedPreparationTimeDays === 'number'
                    ? `${rfqItem.estimatedPreparationTimeDays} days`
                    : 'N/A';
                const customMetricColumns = [
                  [
                    { label: 'Quotation Date', value: formatMetricDateTime(rfqItem.createdAt) },
                    { label: 'Accepted date', value: formatMetricDate(order.sellerPo?.date) },
                    { label: 'Estimated Preparation Time (days)', value: estimateDaysLabel },
                    { label: 'Product Quote Price ($)', value: formatMetricCurrency(rfqItem.productQuotePrice) },
                  ],
                  [
                    { label: 'RFQ ID', value: rfqItem.id || rfqItem.rfqId || 'N/A' },
                    { label: 'Qty for quote', value: quantityLabel },
                    { label: 'Integrity Tracker Required', value: integrityLabel },
                    { label: 'Total Estimated Value ($)', value: formatMetricCurrency(rfqItem.totalEstimatedValue) },
                  ],
                ];

                return (
                  <motion.div
                    key={order.id}
                    className={styles.orderCardWrapper}
                    custom={index}
                    variants={cardExitVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                    layoutId={order.id}
                    style={{ willChange: 'transform, opacity' }}
                  >
                    <OngoingRfqCard
                      rfq={rfqItem}
                      customMetricColumns={customMetricColumns}
                      prefix="PO"
                      hideBadges={true}
                      notificationCount={order.unreadNotificationCount || 0}
                      onCardClick={(rfqId) => handleViewOrder(rfqId, order.poType)}
                      onMessageClick={() => setOpenMessageDropdownId(openMessageDropdownId === order.id ? null : order.id)}
                      onMenuClick={() => { }}
                      showMoreOptions={false}
                      showTitleMessageButton={false}
                      showHeaderMessageButton={true}
                    />
                    {openMessageDropdownId === order.id && (
                      <div className={styles.messageDropdownContainer}>
                        <MessageDropdown
                          orderId={order.id}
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

            {/* 4. Supporting content — pagination settles last */}
            <AnimatePresence>
              {totalCount > pageSize && (
                <motion.div
                  key="active-order-pagination"
                  className={styles.paginationWrapper}
                  variants={paginationVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <CustomPaginationSeller
                    totalItems={totalCount}
                    currentPage={currentPage - 1}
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

export default ActiveOrderPage;


'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useLazyQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import { motion, AnimatePresence } from 'framer-motion';
import { GET_ORDER_DETAIL, GET_ORDER_LIST } from 'apps/seller/graphql/queries/new-rfq';
import OngoingRfqSkeletonCard from 'apps/seller/components/spinner/OngoingRfqSkeletonCard';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import { FilterToolbar, DatePresetKey, SortKey, FilterOption } from '../../../components/active-order';
import { OngoingRfqCard, RfqItem, RfqStatus, SkeletonBone, EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import { ThisMonthDate, ThisWeekDate, isCurrentday } from 'apps/seller/components/number-converter/utils';
import { removeEmptyKeys } from 'apps/seller/utils/functions';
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
  { label: 'Delivered', value: 'DELIVERED' },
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
  title?: string;
  buyerId: string;
  sellerId?: string;
  transxId?: string;
  buyerImage?: string;
  productName?: string;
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
  estimatedDeliveryTime?: number;
  integrityTracker?: boolean | null;
  packageDimensions?: Array<{
    boxCount?: number;
  }>;
  additionalRequiredProduct?: Array<any>;
}

interface ExpandedOrders {
  [key: string]: boolean;
}

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'Completed Order' : 'Completed Orders';
  return `${padded} ${suffix}`;
};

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

  const productName = order.title || order.productName || order.item?.name || 'N/A';
  const buyerName = order.buyer?.fullName || order.buyer?.name || 'N/A';
  
  //Calculate total number of boxes from packageDimensions
  const numberOfBoxes = order.packageDimensions?.reduce((sum, pkg) => sum + (pkg.boxCount || 0), 0) || 0;
  
  // Get required materials count from additionalRequiredProduct array length
  const requiredMaterials = order.additionalRequiredProduct?.length || 0;
  
  // Use sellerPo.date for quotation date if available, otherwise createdAt
  const quotationDate = order.sellerPo?.date || order.createdAt;

  return {
    id: order.id,
    title: productName,
    buyer: buyerName,
    buyerId: order.buyerId,
    description: order.notes || order.additionalNotes || order.detailRequirements || '',
    status: statusMap[order.orderStatus] || 'pending',
    createdAt: quotationDate,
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
    estimatedPreparationTimeDays: order.estimatedDeliveryTime,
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

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setSellerId(userid);
  }, []);

  // Build filter object for API
  const filterValues = useMemo(() => {
    const filter: any = {
      field: 'createdAt',
      isCompleted: true,
      order: sortBy === 'asc' ? 'ASCENDING' : sortBy === 'desc' ? 'DESCENDING' : 'DESCENDING',
    };

    if (statusFilter === 'DELIVERED') {
      filter.status = ['DELIVERED', 'COMPLETED'];
    } else if (statusFilter !== 'all') {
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
        setOrders(data.getOrderListBySellerId.data);
      }
    },
  });
 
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
      let processedOrders = [...data.getOrderListBySellerId.data];

      // Apply amount sort if need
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
  const filteredOrders = orders?.filter((order) => {
    const currentStatus = (order?.orderStatus || '').toUpperCase();
    const selectedStatus = (statusFilter || 'all').toUpperCase();

    if (selectedStatus === 'ALL') return true;
    if (selectedStatus === 'DELIVERED') {
      return currentStatus === 'DELIVERED' || currentStatus === 'COMPLETED';
    }
    return currentStatus === selectedStatus;
  });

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
    window.location.href = `/app/completed-order/${orderId}?PoType=${poType || ''}`;
  };

  const handleMessageClick = (order: OrderItem) => {
    const mDetails: Record<string, any> = {
      name:
        order.buyer?.fullName ||
        order.buyer?.name ||
        order.seller?.businessName ||
        order.transx?.businessName ||
        order.ppd?.businessName ||
        'User',
      image: order.buyerImage || null,
    };

    if (order.buyerId) mDetails.buyerId = order.buyerId;
    if (order.sellerId) mDetails.sellerId = order.sellerId;
    if (order.transxId) mDetails.transxId = order.transxId;

    if (mDetails.buyerId || mDetails.sellerId || mDetails.transxId) {
      localStorage.setItem('mDetails', JSON.stringify(mDetails));
    }

    window.location.href = '/app/message';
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
  const noResults = !!sellerId && !loading && hasFetched && (filteredOrders?.length ?? 0) === 0;
  const isSoftening = loading && (filteredOrders?.length ?? 0) > 0;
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
                  Completed Orders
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
        </motion.div>

        {/* 3. Primary data list — filter recomposition + skeleton hydration */}
        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {(isInitialising || loading) && !hasFetched ? (
              /* Skeleton hydration: blur-to-clear staggered reveal */
              <motion.div
                key="completed-order-loading"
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
                key="completed-order-empty"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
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
              /* Filter recomposition: cards reposition naturally, removed exit, new enter gracefully */
              <motion.div key="completed-order-list">
                <div className={styles.orderList + ' cursor-pointer'}>
                  {filteredOrders?.map((order, index) => {
                    const rfqItem = mapOrderToRfqItem(order);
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
                        <OngoingRfqCard
                          rfq={rfqItem}
                          prefix="PO"
                          hideBadges={true}
                          showMoreOptions={false}
                          showTitleMessageButton={false}
                          onCardClick={(rfqId) => handleViewOrder(rfqId, order.poType)}
                          onMessageClick={() => handleMessageClick(order)}
                          onMenuClick={() => {}}
                        />
                      </motion.div>
                    );
                  })}
                </div>

                {/* 4. Supporting content — pagination settles last */}
                <AnimatePresence>
                  {totalCount > pageSize && (
                    <motion.div
                      key="completed-order-pagination"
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


'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useLazyQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import { motion, AnimatePresence } from 'framer-motion';
import { GET_ORDER_DETAIL, GET_ORDER_LIST } from 'apps/ppd/graphql/queries/new-rfq';
import OngoingRfqSkeletonCard from 'apps/ppd/components/spinner/OngoingRfqSkeletonCard';
import { listSoftenVariants, cardExitVariants, zeroResultsVariants, paginationVariants, pageEnterVariants, pageChildVariants, contentRevealVariants } from 'apps/ppd/utils/motionVariants';
import { useDebounce } from 'apps/ppd/hooks/useDebounce';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import { FilterToolbar, DatePresetKey, SortKey, FilterOption } from '../../../components/active-order';
import { OngoingRfqCard, RfqItem, RfqStatus, SkeletonBone, EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import styles from '../active-order/active-order.module.css';
import { formatUnit } from '@wtx/helper';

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
  buyerId?: string;
  sellerId?: string;
  transxId?: string;
  buyerImage?: string;
  buyer?: {
    fullName?: string;
    name?: string;
  };
  productName?: string;
  item?: {
    name?: string;
    quantity?: number;
    unit?: string;
  };
  orderStatus: string;
  currentLocationStatus?: string;
  createdAt: string;
  updatedAt?: string;
  total: number;
  poType?: string;
  ppdNotes?: string;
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
  ppdPo?: {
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

const formatDateTime = (dateString?: string) => {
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

const normalizeStatusValue = (value?: string | null) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, '_')
    .toUpperCase();

const isCompletedOrder = (order?: OrderItem) => {
  if (!order) return false;

  const statusCandidates = [
    order.orderStatus,
    order.currentLocationStatus,
    ...(Array.isArray((order as any)?.changeLog)
      ? (order as any).changeLog.map((item: any) => item?.orderStatus)
      : []),
  ].map(normalizeStatusValue);

  return statusCandidates.includes('DELIVERED') || statusCandidates.includes('COMPLETED');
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
  const buyerName = order.seller?.businessName || order.ppd?.businessName || order.transx?.businessName || 'N/A';
  
  // Calculate total number of boxes from packageDimensions
  const numberOfBoxes = order.packageDimensions?.reduce((sum, pkg) => sum + (pkg.boxCount || 0), 0) || 0;
  
  // Get required materials count from additionalRequiredProduct array length
  const requiredMaterials = order.additionalRequiredProduct?.length || 0;
  
  // Use ppdPo.date for quotation date if available, otherwise createdAt
  const quotationDate = order.ppdPo?.date || order.createdAt;

  return {
    id: order.id,
    title: productName,
    buyer: buyerName,
    buyerId: order.buyerId || '',
    description: order.ppdNotes || '',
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
    acceptedBidDate: order.acceptedBidDate,
    numberOfBoxes: numberOfBoxes > 0 ? numberOfBoxes : undefined,
    requiredMaterials: requiredMaterials > 0 ? requiredMaterials : undefined,
    rfqId: order.ppdPo?.rfqId,
    hasChangeRequest: false,
  };
};

const buildCustomMetricColumns = (rfq: RfqItem): Array<Array<{ label: string; value: string }>> => {
  const quantityLabel =
    typeof rfq.quantity === 'number'
      ? `${rfq.quantity}${rfq.unit ? ` ${formatUnit(rfq.unit)}` : ''}`
      : 'N/A';

  const integrityLabel =
    rfq.integrityTracker === true
      ? 'Yes'
      : rfq.integrityTracker === false
      ? 'No'
      : 'N/A';

  const quotePriceLabel =
    typeof rfq.productQuotePrice === 'number'
      ? `$${rfq.productQuotePrice.toLocaleString('en-US', {
          maximumFractionDigits: 2,
        })}`
      : 'N/A';

  const totalValueLabel =
    typeof rfq.totalEstimatedValue === 'number'
      ? `$${rfq.totalEstimatedValue.toLocaleString('en-US', {
          maximumFractionDigits: 2,
        })}`
      : 'N/A';

  const estimateDaysLabel =
    typeof rfq.estimatedPreparationTimeDays === 'number'
      ? `${rfq.estimatedPreparationTimeDays} days`
      : 'N/A';

  const acceptedBidLabel = rfq.acceptedBidDate
    ? formatDateTime(rfq.acceptedBidDate)
    : 'N/A';

  const numberOfBoxesLabel =
    typeof rfq.numberOfBoxes === 'number'
      ? rfq.numberOfBoxes.toString().padStart(2, '0')
      : 'N/A';

  const requiredMaterialsLabel =
    typeof rfq.requiredMaterials === 'number'
      ? rfq.requiredMaterials.toString().padStart(2, '0')
      : 'N/A';

  const rfqId = rfq.rfqId || rfq.id;

  return [
    [
      { label: 'Quotation Date', value: formatDateTime(rfq.createdAt) },
      { label: 'Estimated Preparation Time (days)', value: estimateDaysLabel },
      { label: 'Service Quote Price ($)', value: quotePriceLabel },
      { label: 'Total Estimated Value ($)', value: totalValueLabel },
      { label: 'Required Materials', value: requiredMaterialsLabel },
    ],
    [
      { label: 'RFQ ID', value: rfqId || 'N/A' },
      { label: 'Qty for quote', value: quantityLabel },
      { label: 'Integrity Tracker Required', value: integrityLabel },
      { label: 'Accepted Bid', value: acceptedBidLabel },
      { label: 'No. of Boxes', value: numberOfBoxesLabel },
    ],
  ];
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

  // Build filter object for API - matching exact API structure
  const filterValues = useMemo(() => {
    const filter: any = {
      orderStatus: ['DELIVERED'],
      isCompleted: true,
      postedOn: null,
      customPostedOn: {
        from: null,
        to: null,
      },
    };

    // Map status filter
    if (statusFilter === 'DELIVERED') {
      filter.orderStatus = ['DELIVERED', 'COMPLETED'];
    } else if (statusFilter !== 'all') {
      filter.orderStatus = [statusFilter];
    }

    // Map date filtering - using postedOn and customPostedOn structure
    if (datePreset !== 'all' && datePreset !== 'custom') {
      // Map date presets to API format
      if (datePreset === 'today') {
        filter.postedOn = 'TODAY';
      } else if (datePreset === 'this_week') {
        filter.postedOn = 'THIS_WEEK';
      } else if (datePreset === 'this_month') {
        filter.postedOn = 'THIS_MONTH';
      }
    } else if (datePreset === 'custom' && customDateRange.startDate && customDateRange.endDate) {
      filter.customPostedOn = {
        from: moment(customDateRange.startDate).startOf('day').format('MM/DD/YYYY'),
        to: moment(customDateRange.endDate).endOf('day').format('MM/DD/YYYY'),
      };
    }

    return filter;
  }, [statusFilter, datePreset, customDateRange]);

  // Map sort value to API format
  const sortValue = useMemo(() => {
    if (sortBy === 'asc') {
      return 'OLD_TO_NEW';
    } else if (sortBy === 'desc') {
      return 'NEW_TO_OLD';
    }
    return null; // default "Sort By" case
  }, [sortBy]);

  // Build API input parameters - matching exact API structure
  const productInput = useMemo(() => {
    return {
      search: debouncedSearch.trim() || null,
      sort: sortValue || null,
      skip: (currentPage - 1) * pageSize,
      limit: pageSize,
      filter: filterValues,
    };
  }, [debouncedSearch, sortValue, currentPage, pageSize, filterValues]);

  const { data, loading, refetch } = useQuery(GET_ORDER_LIST, {
    variables: productInput,
    fetchPolicy: 'network-only',
    onCompleted: (data) => {
      setHasFetched(true);
      if (data?.getOrderHistory?.data) {
        setOrders(data.getOrderHistory.data);
      }
    },
  });

  // Get total count from pagination response
  const totalCount = useMemo(() => {
    if (data?.getOrderHistory?.pagination?.totalCount) {
      return data.getOrderHistory.pagination.totalCount;
    }
    if (data?.getOrderHistory?.data) {
      return data.getOrderHistory.data.length;
    }
    return 0;
  }, [data]);

  useEffect(() => {
    if (data?.getOrderHistory?.data) {
      let processedOrders = [...data.getOrderHistory.data];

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
        variables: { viewOrderHistoryId: orderId },
      });

      if (orderData?.viewOrderHistory?.data?.childOrderData) {
        setSubOrdersData((prev) => ({
          ...prev,
          [orderId]: Array.isArray(orderData.viewOrderHistory.data.childOrderData) 
            ? orderData.viewOrderHistory.data.childOrderData 
            : [orderData.viewOrderHistory.data.childOrderData],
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

  const completedOrders = useMemo(
    () => orders?.filter((order) => isCompletedOrder(order)) || [],
    [orders]
  );

  const filteredOrders = orders?.filter((order) => {
    const currentStatus = (order?.orderStatus || '').toUpperCase();
    const selectedStatus = (statusFilter || 'all').toUpperCase();

    if (selectedStatus === 'ALL') return true;
    if (selectedStatus === 'DELIVERED') {
      return currentStatus === 'DELIVERED' || currentStatus === 'COMPLETED';
    }
    return currentStatus === selectedStatus;
  });

  // Show no results only after a real fetch has completed
  const noResults = !loading && hasFetched && filteredOrders?.length === 0;
  const isSoftening = loading && filteredOrders?.length > 0;
  const isFiltered =
    searchTerm.trim().length > 0 ||
    statusFilter !== 'all' ||
    amountSort !== 'all' ||
    ratingFilter !== 'all' ||
    datePreset !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setAmountSort('all');
    setRatingFilter('all');
    setDatePreset('all');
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
              {hasFetched ? (
                formatCountLabel(totalCount)
              ) : (
                <>
                  <SkeletonBone
                    width={28}
                    height={22}
                    radius={6}
                    style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
                  />
                  Completed Orders
                </>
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
          showPostedOnFilter={false}
          showUpdateTimeFilter={false}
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
                  message={isFiltered ? 'No matching orders' : 'No Completed Orders Found'}
                  description={
                    isFiltered
                      ? EMPTY_STATE_MESSAGES.noSearchResults.description
                      : EMPTY_STATE_MESSAGES.completedOrder.description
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
              <motion.div key="completed-order-list">
                <div className={styles.orderList + ' cursor-pointer'}>
                  {filteredOrders?.map((order, index) => {
                    const rfqItem = mapOrderToRfqItem(order);
                    const customMetricColumns = buildCustomMetricColumns(rfqItem);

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
                          customMetricColumns={customMetricColumns}
                          productQuotePriceLabel="Service Quote Price ($)"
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
                      <CustomPaginationPPD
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


'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useLazyQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import { GET_ORDER_DETAIL, GET_ORDER_LIST } from 'apps/ppd/graphql/queries/new-rfq';
import CenteredLoader from 'apps/ppd/components/spinner/CenteredLoader';
import { useDebounce } from 'apps/ppd/hooks/useDebounce';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import { FilterToolbar, DatePresetKey, SortKey, FilterOption } from '../../../components/active-order';
import { OngoingRfqCard, RfqItem, RfqStatus } from '@wtx/shared/ui';
import { ThisMonthDate, ThisWeekDate, isCurrentday } from 'apps/ppd/components/number-converter/utils';
import { removeEmptyKeys } from 'apps/ppd/utils/functions';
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
  productName?: string;
  item?: {
    name?: string;
  };
  orderStatus: string;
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
}

interface ExpandedOrders {
  [key: string]: boolean;
}

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'Active Order' : 'Active Orders';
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

  const productName = order.productName || order.item?.name || 'N/A';
  const buyerName = order.seller?.businessName || order.ppd?.businessName || order.transx?.businessName || 'N/A';

  return {
    id: order.id,
    title: productName,
    buyer: buyerName,
    description: order.ppdNotes || '',
    status: statusMap[order.orderStatus] || 'pending',
    createdAt: order.createdAt,
    metrics: {
      views: 0,
      replies: 0,
      quotations: 0,
    },
    totalEstimatedValue: order.total,
    hasChangeRequest: false,
  };
};

const ActiveOrderPage = () => {
  const [sellerId, setSellerId] = useState<string>('');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [expandedOrders, setExpandedOrders] = useState<ExpandedOrders>({});
  const [subOrdersData, setSubOrdersData] = useState<Record<string, any[]>>({});
  const [loadingSubOrders, setLoadingSubOrders] = useState<Record<string, boolean>>({});
  
  const [currentPage, setCurrentPage] = useState(1);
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

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setSellerId(userid);
  }, []);

  // Build filter object for API - matching exact API structure
  const filterValues = useMemo(() => {
    const filter: any = {
      orderStatus: null,
      postedOn: null,
      customPostedOn: {
        from: null,
        to: null,
      },
    };

    // Map status filter
    if (statusFilter !== 'all') {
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
        processedOrders.sort((a, b) => {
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

  if (loading && orders.length === 0) {
    return (
      <section className={styles.container}>
        <div className={styles.inner}>
          <CenteredLoader />
        </div>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>
              {formatCountLabel(totalCount)}
            </h3>
          </div>
        </header>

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

        {!loading && orders.length === 0 && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No Active Orders Found</h2>
          </div>
        )}

        {orders.length > 0 && (
          <>
            <div className={styles.orderList + ' cursor-pointer'}>
              {orders.map((order) => {
                const rfqItem = mapOrderToRfqItem(order);

                return (
                  <OngoingRfqCard
                    key={order.id}
                    rfq={rfqItem}
                    prefix="PO"
                    hideBadges={true}
                    onCardClick={(rfqId) => handleViewOrder(rfqId, order.poType)}
                    onMenuClick={() => {}}
                  />
                );
              })}
            </div>

            {totalCount > pageSize && (
              <div className={styles.paginationWrapper}>
                <CustomPaginationPPD
                  totalItems={totalCount}
                  currentPage={currentPage - 1}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default ActiveOrderPage;


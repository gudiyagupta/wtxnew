'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import { GET_ORDER_LIST } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { CustomPagination, CenteredLoader } from 'apps/buyer/components';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { OrderCard, FilterToolbar, DatePresetKey, SortKey, FilterOption } from '../../../components/active-order';
import { ThisMonthDate, ThisWeekDate, isoDateToday } from 'apps/buyer/components/number-converter/utils';
import styles from '../active-order/active-order.module.css';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { ActiveOrderCard } from '@wtx/shared/ui';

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
  item?: {
    name?: string;
  };
  orderStatus: string;
  createdAt: string;
  updatedAt?: string;
  total: number;
  poType?: string;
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

const ActiveOrderPage = () => {
  const [userId, setUserId] = useState<string>('');
  const [orders, setOrders] = useState<OrderItem[]>([]);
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
    },
  });

  const totalCount = data?.searchOrders?.pagination?.totalCount || 0;

  useEffect(() => {
    if (data?.searchOrders?.items) {
      let processedOrders = [...data.searchOrders.items];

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
          subOrder.orderStatus || subOrder.transxPo?.orderStatus || 'IN_TRANSIT',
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
     <TopHeader title="Completed Orders" count={totalCount} backoption={false} />

  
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

        {!loading && orders.length === 0 && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No Active Orders Found</h2>
          </div>
        )}

        {orders.length > 0 && (
          <>
            <div className={styles.orderList + ' cursor-pointer'}>
              {orders.map((order) => {
                const isExpanded = expandedOrders[order.id];
                const subOrders = subOrdersData[order.id] || [];
                const isLoadingSubs = false;

                return (
                  <ActiveOrderCard
                      key={order.id}
                    order={order}
                    isExpanded={isExpanded}
                    subOrders={subOrders}
                    isLoadingSubs={isLoadingSubs}
                    onToggleSubOrders={() => toggleSubOrders(order)}
                    onViewOrder={handleViewOrder}
                    onMenuClick={() => {}}

                  // key={order.id}
                  // order={order}
                  // isExpanded={isExpanded}
                  // subOrders={subOrders}
                  // isLoadingSubs={isLoadingSubs}
                  // onToggleSubOrders={() => toggleSubOrders(order)}
                  // onViewOrder={handleViewOrder}
                  // onMenuClick={() => {}}
                />
                  // <OrderCard
                  //   key={order.id}
                  //   order={order}
                  //   isExpanded={isExpanded}
                  //   subOrders={subOrders}
                  //   isLoadingSubs={isLoadingSubs}
                  //   onToggleSubOrders={() => toggleSubOrders(order)}
                  //   onViewOrder={handleViewOrder}
                  //   onMenuClick={() => {}}
                  // />
                );
              })}
            </div>

            {totalCount > pageSize && (
              <div className={styles.paginationWrapper}>
                <CustomPagination
                  totalItems={totalCount}
                  currentPage={currentPage}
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


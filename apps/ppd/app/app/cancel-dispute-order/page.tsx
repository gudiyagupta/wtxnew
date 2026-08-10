'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_ORDER_LIST } from 'apps/ppd/graphql/queries/new-rfq';
import OngoingRfqSkeletonCard from 'apps/ppd/components/spinner/OngoingRfqSkeletonCard';
import { useDebounce } from 'apps/ppd/hooks/useDebounce';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import { FilterToolbar, SortKey, FilterOption } from '../../../components/active-order';
import { OngoingRfqCard, RfqItem, RfqStatus, SkeletonBone, EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import styles from '../active-order/active-order.module.css';

type StatusFilter = 'all' | string;

// Only cancelled / disputed statuses are relevant in this listing.
const STATUS_OPTIONS = [
  { label: 'All', value: 'all' },
  { label: 'Cancelled', value: 'CANCELLED' },
  { label: 'Disputed', value: 'DISPUTED' },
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

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  return `${padded} Cancelled & Disputed Orders`;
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
    ? `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
    : 'N/A';

const mapOrderToRfqItem = (order: OrderItem): RfqItem => {
  const statusMap: Record<string, RfqStatus> = {
    OPEN: 'Open',
    PAYMENT_INITIATED: 'pending',
    ON_HOLD: 'pending',
    PAYMENT_FAILED: 'pending',
    READY_FOR_PICKUP_SELLER: 'pending',
    READY_FOR_PICKUP_BUYER: 'pending',
    IN_TRANSIT_PPD: 'pending',
    IN_TRANSIT: 'pending',
    PROCESS: 'pending',
    PROCESSING: 'pending',
    READY_FOR_PICKUP_PPD: 'pending',
    DELIVERED: 'awarded',
    RETURNED: 'pending',
    CANCELLED: 'expired',
    CANCEL: 'expired',
    DISPUTED: 'expired',
  };

  const productName = order.title || order.productName || order.item?.name || 'N/A';
  const buyerName =
    order.seller?.businessName ||
    order.ppd?.businessName ||
    order.transx?.businessName ||
    order.buyer?.fullName ||
    order.buyer?.name ||
    'N/A';
  const numberOfBoxes =
    order.packageDimensions?.reduce((sum, pkg) => sum + (pkg.boxCount || 0), 0) || 0;
  const requiredMaterials = order.additionalRequiredProduct?.length || 0;
  const quotationDate = order.ppdPo?.date || order.createdAt;

  return {
    id: order.id,
    title: productName,
    buyer: buyerName,
    buyerId: order?.buyerId || '',
    description: order.ppdNotes || '',
    status: statusMap[order.orderStatus] || 'expired',
    createdAt: quotationDate,
    updatedAt: order.updatedAt,
    metrics: { views: 0, replies: 0, quotations: 0 },
    quantity: order.item?.quantity,
    unit: order.item?.unit,
    integrityTracker: order.integrityTracker ?? null,
    productQuotePrice: order.productQuotePrice ?? undefined,
    totalEstimatedValue: order.totalEstimatedValue ?? order.total,
    estimatedPreparationTimeDays: order.estimatedDeliveryTime,
    acceptedBidDate: order.acceptedBidDate || order.ppdPo?.date,
    numberOfBoxes: numberOfBoxes > 0 ? numberOfBoxes : undefined,
    requiredMaterials: requiredMaterials > 0 ? requiredMaterials : undefined,
    rfqId: order.ppdPo?.rfqId,
    hasChangeRequest: false,
  };
};

const CancelDisputeOrderPage = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [hasFetched, setHasFetched] = useState(false);
  // Tracks whether the first fetch has settled. Until it has, we keep showing
  // the skeleton so the "No cancelled or disputed orders" empty state never
  // flashes before the first response is processed.
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('desc');
  const [amountSort, setAmountSort] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');

  const debouncedSearch = useDebounce(searchTerm, 1000);

  // Build the orderStatus filter and request cancelled / disputed orders via the
  // getOrderHistory `includeCancelledDisputed` flag (sent inside the filter,
  // sibling to isCompleted). Statuses are still restricted to the cancelled /
  // disputed values explicitly (mirrors the seller listing's intent — guide §7).
  const filterValues = useMemo(() => {
    // Send only canonical OrderStatus enum values — the legacy "CANCEL" alias is
    // not a valid query-input enum, so it is omitted here (still normalised to
    // "Cancelled" by the banner / detail view). Guide §3.1.
    let statuses: string[];
    if (statusFilter === 'CANCELLED') {
      statuses = ['CANCELLED'];
    } else if (statusFilter === 'DISPUTED') {
      statuses = ['DISPUTED'];
    } else {
      statuses = ['CANCELLED', 'DISPUTED'];
    }
    return { orderStatus: statuses, includeCancelledDisputed: true };
  }, [statusFilter]);

  const sortValue = useMemo(() => {
    if (sortBy === 'asc') return 'OLD_TO_NEW';
    if (sortBy === 'desc') return 'NEW_TO_OLD';
    return null;
  }, [sortBy]);

  const productInput = useMemo(() => {
    return {
      search: debouncedSearch.trim() || null,
      sort: sortValue || null,
      skip: (currentPage - 1) * pageSize,
      limit: pageSize,
      filter: filterValues,
    };
  }, [debouncedSearch, sortValue, currentPage, pageSize, filterValues]);

  const { data, loading } = useQuery(GET_ORDER_LIST, {
    variables: productInput,
    fetchPolicy: 'network-only',
    onCompleted: (data) => {
      setHasFetched(true);
      if (data?.getOrderHistory?.data) {
        setOrders(data.getOrderHistory.data);
      }
      setHasLoadedOnce(true);
    },
    onError: () => {
      setHasLoadedOnce(true);
    },
  });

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
      // Optional client-side amount sort (mirrors the active-order listing).
      if (amountSort !== 'all') {
        processedOrders.sort((a: any, b: any) => {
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
  }, [statusFilter, sortBy, searchTerm, amountSort, ratingFilter]);

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage + 1);
  };

  const handleViewOrder = (orderId: string, poType?: string) => {
    window.location.href = `/app/cancel-dispute-order/${orderId}?PoType=${poType || ''}`;
  };

  const isInitialLoading = loading && !hasFetched;
  const noResults = !loading && hasFetched && orders.length === 0;
  const isFiltered =
    searchTerm.trim().length > 0 ||
    statusFilter !== 'all' ||
    amountSort !== 'all' ||
    ratingFilter !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setAmountSort('all');
    setRatingFilter('all');
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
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
                  Cancelled &amp; Disputed Orders
                </>
              )}
            </h3>
          </div>
        </header>

        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder="Search by Order ID or Name"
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
          showPostedOnFilter={false}
          showUpdateTimeFilter={false}
        />

        {isInitialLoading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <OngoingRfqSkeletonCard key={i} />
            ))}
          </div>
        )}

        {noResults && (
          <EmptyState
            message={
              isFiltered ? 'No matching orders' : 'No cancelled or disputed orders found'
            }
            description={
              isFiltered
                ? EMPTY_STATE_MESSAGES.noSearchResults.description
                : EMPTY_STATE_MESSAGES.disputedOrders.description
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
        )}

        {orders.length > 0 && (
          <>
            <div className={styles.orderList + ' cursor-pointer'}>
              {orders.map((order) => {
                const rfqItem = mapOrderToRfqItem(order);
                const quantityLabel =
                  typeof rfqItem.quantity === 'number'
                    ? `${rfqItem.quantity}${rfqItem.unit ? ` ${rfqItem.unit}` : ''}`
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
                    { label: 'Accepted date', value: formatMetricDate(order.ppdPo?.date) },
                    { label: 'Estimated Preparation Time (days)', value: estimateDaysLabel },
                    { label: 'Service Quote Price ($)', value: formatMetricCurrency(rfqItem.productQuotePrice) },
                  ],
                  [
                    { label: 'RFQ ID', value: rfqItem.rfqId || rfqItem.id || 'N/A' },
                    { label: 'Qty for quote', value: quantityLabel },
                    { label: 'Integrity Tracker Required', value: integrityLabel },
                    { label: 'Total Estimated Value ($)', value: formatMetricCurrency(rfqItem.totalEstimatedValue) },
                  ],
                ];

                return (
                  <div key={order.id} className={styles.orderCardWrapper}>
                    <OngoingRfqCard
                      rfq={rfqItem}
                      customMetricColumns={customMetricColumns}
                      productQuotePriceLabel="Service Quote Price ($)"
                      prefix="PO"
                      hideBadges={true}
                      onCardClick={(rfqId) => handleViewOrder(rfqId, order.poType)}
                      onMenuClick={() => { }}
                      showMoreOptions={false}
                      showTitleMessageButton={false}
                      showHeaderMessageButton={false}
                    />
                  </div>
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

export default CancelDisputeOrderPage;

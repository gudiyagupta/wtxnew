'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { GET_ORDER_LIST } from 'apps/seller/graphql/queries/new-rfq';
import OngoingRfqSkeletonCard from 'apps/seller/components/spinner/OngoingRfqSkeletonCard';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import { FilterToolbar, SortKey, FilterOption } from '../../../components/active-order';
import { OngoingRfqCard, RfqItem, RfqStatus, SkeletonBone, EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import { removeEmptyKeys } from 'apps/seller/utils/functions';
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

interface OrderItem {
  id: string;
  title?: string;
  buyerId?: string;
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

  const productName = order.title || order.item?.name || order.productName || 'N/A';
  const buyerName = order.buyer?.fullName || order.buyer?.name || 'N/A';
  const numberOfBoxes =
    order.packageDimensions?.reduce((sum, pkg) => sum + (pkg.boxCount || 0), 0) || 0;
  const requiredMaterials = order.additionalRequiredProduct?.length || 0;
  const quotationDate = order.sellerPo?.date || order.createdAt;

  return {
    id: order.id,
    title: productName,
    buyer: buyerName,
    buyerId: order?.buyerId || '',
    description: order.notes || order.additionalNotes || order.detailRequirements || '',
    status: statusMap[order.orderStatus] || 'expired',
    createdAt: quotationDate,
    updatedAt: order.updatedAt,
    metrics: { views: 0, replies: 0, quotations: 0 },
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

const CancelDisputeOrderPage = () => {
  const [sellerId, setSellerId] = useState<string>('');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  // Tracks whether the first fetch has settled. Until it has, we keep showing
  // the skeleton so the "No cancelled or disputed orders" empty state never
  // flashes before the first response is processed.
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('desc');

  const debouncedSearch = useDebounce(searchTerm, 1000);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setSellerId(userid);
  }, []);

  // Build filter — includeCancelledDisputed is mutually exclusive with
  // isCompleted, so isCompleted is never sent here (guide §7.2).
  const filterValues = useMemo(() => {
    const filter: any = {
      field: 'createdAt',
      order: sortBy === 'asc' ? 'ASCENDING' : 'DESCENDING',
      includeCancelledDisputed: true,
    };

    if (statusFilter !== 'all') {
      filter.status = statusFilter;
    }

    return removeEmptyKeys(filter);
  }, [sortBy, statusFilter]);

  const productInput = useMemo(() => {
    return removeEmptyKeys({
      sellerId: sellerId,
      page: currentPage,
      limit: pageSize,
      orderNumber: debouncedSearch.trim() || undefined,
      filter: filterValues,
    });
  }, [sellerId, currentPage, pageSize, debouncedSearch, filterValues]);

  const { data, loading } = useQuery(GET_ORDER_LIST, {
    variables: productInput,
    fetchPolicy: 'network-only',
    skip: !sellerId,
    onCompleted: (data) => {
      if (data?.getOrderListBySellerId?.data) {
        setOrders(data.getOrderListBySellerId.data);
      }
      setHasLoadedOnce(true);
    },
    onError: () => {
      setHasLoadedOnce(true);
    },
  });

  const totalCount = useMemo(() => {
    if (!data?.getOrderListBySellerId?.data) return 0;
    const dataLength = data.getOrderListBySellerId.data.length;
    if (dataLength < pageSize) {
      return (currentPage - 1) * pageSize + dataLength;
    }
    return currentPage * pageSize + 1;
  }, [data, currentPage, pageSize]);

  useEffect(() => {
    if (data?.getOrderListBySellerId?.data) {
      setOrders(data.getOrderListBySellerId.data);
    }
  }, [data]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, sortBy, searchTerm]);

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage + 1);
  };

  const handleViewOrder = (orderId: string, poType?: string) => {
    window.location.href = `/app/cancel-dispute-order/${orderId}?PoType=${poType || ''}`;
  };

  // True initial load — no data yet. Header + filters stay mounted; only the
  // list area swaps to skeletons, so there is no layout shift.
  const isInitialLoading = loading && orders.length === 0;
  // Whether the user has narrowed the list via search/filters (drives search-aware empty state)
  const hasUserInteracted = searchTerm.trim() !== '' || statusFilter !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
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
                  Cancelled &amp; Disputed Orders
                </>
              ) : (
                formatCountLabel(totalCount)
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
        />

        {isInitialLoading && (
          <div className={styles.orderList}>
            {Array.from({ length: 3 }).map((_, i) => (
              <OngoingRfqSkeletonCard key={i} />
            ))}
          </div>
        )}

        {!loading && orders.length === 0 && (
          <EmptyState
            message={hasUserInteracted ? 'No matching orders' : 'No Cancelled / Disputed Orders'}
            description={
              hasUserInteracted
                ? EMPTY_STATE_MESSAGES.noSearchResults.description
                : EMPTY_STATE_MESSAGES.disputedOrders.description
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
                  <div key={order.id} className={styles.orderCardWrapper}>
                    <OngoingRfqCard
                      rfq={rfqItem}
                      customMetricColumns={customMetricColumns}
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
                <CustomPaginationSeller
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

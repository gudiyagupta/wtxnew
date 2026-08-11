'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { EmptyState, EMPTY_STATE_MESSAGES } from '@wtx/shared/ui';
import { usePathname, useSearchParams } from 'next/navigation';
import { NetworkStatus, useQuery } from '@apollo/client';
import moment from 'moment';

import { SECONDARY_ORDER_HISTORY_LIST, GET_ORDERS } from '../../../graphql/queries';
import CustomPagination from 'apps/buyer/components/pagination/CustomPagination';
import FilterToolbar from 'apps/buyer/components/table-header/filter-toolbar';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import { ProductListingCard } from '../../../components/cards/ProductListingCard';
import { ProductListingCardSkeletonList } from '../../../components/cards/ProductListingCardSkeleton';
import { formatLabel } from '@wtx/helper';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_ORDER_HISTORY_SEARCH_SECONDARY_ORDER_LIST,
  BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_DETAIL,
  BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_LIST,
} from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';
import { SkeletonVendorList } from 'apps/buyer/components/skeletons/SkeletonCard';
import { RfqCard } from '../../../components/new-rfq/new-rfq-card/rfq-card';
import { RfqCardSkeletonList } from '../../../components/new-rfq/new-rfq-card/rfq-card-skeleton';
import { RfqItem, RfqStatus } from '../../../components/new-rfq/types';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import { SegmentedTabs } from '../../../components/tabs/SegmentedTabs';
import { gridContainerVariants, cardVariants } from 'apps/buyer/utils/motionVariants';

type SecondaryFilterState = {
  asc: boolean;
};

interface SecondaryListProps {
  onCountChange?: (count: number) => void;
}

// Map GraphQL RFQ to RfqItem format
const mapGraphQLRFQToRfqItem = (rfq: any): RfqItem => {
  const title = rfq?.productName || rfq?.title || 'N/A';
  const buyer = rfq?.buyerName || 'N/A';
  const description = rfq?.detailRequirements?.trim() || rfq?.additionalNotes?.trim() || 'N/A';
  const rfqType: 'open' | 'invited' = rfq?.openRFQ === true ? 'open' : 'invited';

  const metrics = {
    views: rfq?.totalView || 0,
    replies: rfq?.currentBids || 0,
    quotations: rfq?.totalNewQuote || 0,
    applied: rfq?.currentBids || 0,
  };

  const createdAt = rfq?.createdAt || rfq?.updatedAt || new Date().toISOString();

  let status: RfqStatus = 'active';
  const expiryDate = rfq?.expiryDate;
  if (expiryDate) {
    try {
      const now = new Date();
      const expiry = new Date(expiryDate);
      if (!isNaN(expiry.getTime())) {
        status = expiry < now ? 'expired' : 'active';
      }
    } catch (e) {
      status = 'active';
    }
  }

  return {
    id: rfq?.id || '',
    title,
    buyer,
    description,
    isSampleOrder: rfq?.isSampleOrder || false,
    rfqStatus: rfq?.status || '',
    status,
    expiresOn: expiryDate || undefined,
    createdAt,
    metrics,
    rfqType,
    pendingActions: rfq?.currentBids || 0,
    createdFor: rfq?.createdFor || '',
    typename: rfq?.typename || rfq?.__typename || '',
  };
};

const SecondaryList = ({ onCountChange }: SecondaryListProps) => {
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const initialTab: 'listed' | 'ready' =
    useMemo(() => (searchParams.get('tab') === 'ready' ? 'ready' : 'listed'), [searchParams]);
  const requestedMarketplace = searchParams.get('marketplace');
  const isLivestockInTransitPath = pathName?.includes(
    '/app/orders/livestock-intransit'
  );
  const isInTransitMarketplace =
    isLivestockInTransitPath ||
    requestedMarketplace === 'in-transit' || requestedMarketplace === 'livestock';
  const [activeTab, setActiveTab] = useState<'listed' | 'ready'>(initialTab);
  const [secondaryOrders, setSecondaryOrders] = useState<any[]>([]);
  const [readyToListRfqs, setReadyToListRfqs] = useState<RfqItem[]>([]);
  const [userId, setUserId] = useState('');
  const [itemsPerPage] = useState(10);
  const [listedPage, setListedPage] = useState<number>(1);
  const [readyPage, setReadyPage] = useState<number>(1);
  const [listedTotalCount, setListedTotalCount] = useState<number>(0);
  const [readyTotalCount, setReadyTotalCount] = useState<number>(0);

  // Separate search and filter states for each tab
  const [listedSearchValue, setListedSearchValue] = useState<string>('');
  const [readySearchValue, setReadySearchValue] = useState<string>('');
  const [listedFilter, setListedFilter] = useState<SecondaryFilterState>({
    asc: false,
  });
  const [readyFilter, setReadyFilter] = useState<SecondaryFilterState>({
    asc: false,
  });

  const [rfqLoading, setRfqLoading] = useState(false);
  const { fetchRFQs } = useGetAllRFQs();

  // Debounced search for each tab
  const debouncedListedSearch = useDebounce(listedSearchValue, 600);
  const debouncedReadySearch = useDebounce(readySearchValue, 600);

  useSocketHook(pathName);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);

  // Filter variables for "Listed" tab
  const listedFilterVariables = useMemo(() => {
    const filter: Record<string, any> = {
      asc: listedFilter.asc,
      skip: (listedPage - 1) * itemsPerPage,
      limit: itemsPerPage,
    };

    if (isInTransitMarketplace) {
      filter.productType = 'Livestock';
    } else {
      filter.productType = 'Agricultural';
    }

    if (debouncedListedSearch) {
      filter.search = debouncedListedSearch.toLowerCase();
    }

    return filter;
  }, [debouncedListedSearch, listedFilter, listedPage, itemsPerPage, isInTransitMarketplace]);

  const { data, loading, networkStatus } = useQuery(
    SECONDARY_ORDER_HISTORY_LIST,
    {
      variables: {
        filter: listedFilterVariables,
      },
      skip: activeTab !== 'listed',
      fetchPolicy: 'network-only',
      notifyOnNetworkStatusChange: true,
    }
  );

  const getSecondaryData = useMemo(
    () => data?.SecondaryOrderHistory?.data ?? [],
    [data?.SecondaryOrderHistory?.data]
  );
  const totalCount = data?.SecondaryOrderHistory?.totalCount;

  useEffect(() => {
    setSecondaryOrders(getSecondaryData);
    if (totalCount !== undefined) {
      setListedTotalCount(totalCount);
    }
  }, [getSecondaryData, totalCount]);

  useEffect(() => {
    if (typeof onCountChange === 'function') {
      onCountChange(listedTotalCount);
    }
  }, [onCountChange, listedTotalCount]);

  useEffect(() => {
    const cleanup = initializeSocketListeners(
      socket,
      'List',
      setSecondaryOrders
    );

    return cleanup;
  }, []);


  useEffect(() => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_LIST);
  }, []);

  // Filter variables for "Ready to List" tab
  const readyFilterVariables = useMemo(() => {
    return {
      skip: (readyPage - 1) * itemsPerPage,
      search: debouncedReadySearch.trim() || null,
      limit: itemsPerPage,
      onlySellerOrder: true,
      buyerId: userId || null,
      asc: readyFilter.asc !== undefined ? readyFilter.asc : true,
      orderStatus: isInTransitMarketplace ? ['IN_TRANSIT'] : ['ON_HOLD'],
      alreadyListed: false,
      isLivestockProduct: isInTransitMarketplace,
    };
  }, [debouncedReadySearch, readyFilter, userId, readyPage, itemsPerPage, isInTransitMarketplace]);

  // Fetch orders for "Ready to List" tab using GET_ORDERS query
  const { data: ordersData, loading: ordersLoading, error: ordersError, refetch: refetchOrders } = useQuery(
    GET_ORDERS,
    {
      variables: {
        input: readyFilterVariables,
      },
      skip: activeTab !== 'ready' || !userId,
      fetchPolicy: 'network-only',
    }
  );

  // Map orders to RfqItem format for RfqCard
  const mapOrderToRfqItem = (order: any): RfqItem => {
    const productName = order?.productName || order?.item?.name || '';
    const title = `PO ${order?.id || 'N/A'}${productName ? ` - ${productName}` : ''}`;
    const buyer = order?.seller?.businessName || order?.seller?.email || 'N/A';
    const description = isInTransitMarketplace
      ? 'RFQ to seller'
      : order?.notes || 'N/A';

    const views = Number(order?.totalView ?? order?.viewCount ?? 0) || 0;
    const quotations = Number(order?.totalNewQuote ?? order?.offersCount ?? 0) || 0;
    const displayQuantity =
      order?.quantity ?? order?.item?.quantity ?? order?.poDetails?.item?.quantity ?? 0;
    const rawDisplayUnit =
      order?.unit || order?.item?.unit || order?.poDetails?.item?.unit || 'Head';
    const normalizedUnit =
      String(rawDisplayUnit).toLowerCase() === 'head' ||
      String(rawDisplayUnit).toLowerCase() === 'heads'
        ? 'Head'
        : rawDisplayUnit;
    const livestockDescriptor =
      order?.item?.subcategoryName || order?.item?.name || productName || 'N/A';
    const metrics = {
      views,
      replies: 0,
      quotations,
      applied: 0,
    };

    const createdAt = order?.createdAt || new Date().toISOString();

    const status: RfqStatus = 'active';

    return {
      id: order?.id || '',
      title,
      buyer,
      description,
      isSampleOrder: false,
      rfqStatus: order?.orderStatus || '',
      status,
      expiresOn: undefined,
      createdAt,
      metrics,
      rfqType: undefined, // Don't show "Open" badge
      pendingActions: 0,
      createdFor: 'Seller',
      typename: order?.__typename || '',
      detailItems: isInTransitMarketplace
        ? [
            {
              label: 'Livestock Details',
              value: `${displayQuantity} ${normalizedUnit} • ${livestockDescriptor}`,
            },
            { label: 'Current Location', value: getCurrentLocationLabel(order) },
            { label: 'Route', value: getRouteLabel(order) },
            { label: 'ETA', value: getEtaLabel(order) },
            { label: 'Reroute Radius', value: getRerouteRadiusLabel(order) },
          ]
        : undefined,
      customBadges: isInTransitMarketplace
        ? [
            { label: 'Active', tone: 'Success' },
            { label: formatLabel('IN_TRANSIT') },
            { label: `${views} Viewed` },
            { label: `${quotations} New Quotations` },
            { label: 'AIT Enabled' },
          ]
        : undefined,
      expiryTextOverride: isInTransitMarketplace ? 'No expiry date' : undefined,
    };
  };

  useEffect(() => {
    if (activeTab === 'ready' && ordersData?.searchOrders?.items) {
      const orders = ordersData.searchOrders.items;
      const mappedItems: RfqItem[] = orders.map((order: any) => mapOrderToRfqItem(order));
      setReadyToListRfqs(mappedItems);
      const readyPagination = ordersData?.searchOrders?.pagination;
      if (readyPagination?.totalCount !== undefined) {
        setReadyTotalCount(readyPagination.totalCount);
      }
    } else if (activeTab === 'ready') {
      setReadyToListRfqs([]);
      setReadyTotalCount(0);
    }
  }, [activeTab, ordersData]);

  // Helper function to get status for card
  const getStatusForCard = (row: any): 'active' | 'inactive' => {
    if (row?.status === 'onGoing' || row?.status === 'ON_HOLD') {
      return 'active';
    }
    return 'inactive';
  };

  // Helper function to get status label
  const getStatusLabel = (row: any): string => {
    if (row?.status === 'ON_HOLD' || row?.status === 'onGoing') {
      return 'Ongoing';
    }
    if (row?.createdBy !== userId && row?.status === 'sold') {
      return 'Received';
    }
    if (
      row?.orderType === 'AUCTION' &&
      row?.status === 'onGoing' &&
      row?.highestBidderId === userId
    ) {
      return 'Auction Ongoing';
    }
    if (
      row?.orderType === 'AUCTION' &&
      row?.status === 'onGoing' &&
      row?.highestBidderId !== userId &&
      row?.createdBy !== userId
    ) {
      return 'Outbid';
    }
    if (row?.createdBy === userId && row?.status === 'onGoing') {
      return 'Ongoing';
    }
    if (row?.createdBy === userId && row?.status === 'sold') {
      return 'Sold';
    }
    return row?.status || 'N/A';
  };

  // Helper function to get listed price
  const getListedPrice = (row: any): number => {
    if (row?.orderType === 'AUCTION') {
      if (row?.highestBid && row?.highestBid !== '0') {
        return parseFloat(row?.highestBid);
      }
      return row?.auctionDetails?.startingBid ?? 0;
    }
    return row?.fixedPriceDetails?.price ?? row?.price ?? 0;
  };

  // Helper function to get expiry date or days
  const getExpiryDate = (row: any): string | number | undefined => {
    // If expiresIn is provided as a number, use it directly
    if (row?.expiresIn !== undefined && typeof row?.expiresIn === 'number') {
      return row.expiresIn;
    }
    // Otherwise, calculate from expiryDate
    if (row?.expiryDate) {
      return row.expiryDate;
    }
    if (row?.orderType === 'AUCTION') {
      return row?.auctionDetails?.endTime;
    }
    return row?.fixedPriceDetails?.availableUntil;
  };

  const getPrimaryTransitOrder = (row: any): any | null => {
    const transitOrders = Array.isArray(row?.transxOrderDetails)
      ? row.transxOrderDetails
      : [];

    if (!transitOrders.length) {
      return null;
    }

    return (
      transitOrders.find(
        (order: any) => String(order?.orderStatus || '').toUpperCase() === 'IN_TRANSIT'
      ) || transitOrders[0]
    );
  };

  const formatAddress = (address: any): string | null => {
    if (!address) return null;
    if (Array.isArray(address)) {
      return address.length > 0 ? formatAddress(address[0]) : null;
    }
    if (typeof address === 'string') {
      return address.trim() || null;
    }

    const parts = [address?.city, address?.state, address?.country].filter(Boolean);
    if (parts.length > 0) {
      return parts.join(', ');
    }

    return null;
  };

  const getCurrentLocationLabel = (row: any): string => {
    const transitOrder = getPrimaryTransitOrder(row);
    const candidates = [
      row?.currentLocationLabel,
      row?.locationLabel,
      formatAddress(row?.currentLocation),
      formatAddress(transitOrder?.pickupAddress),
      formatAddress(row?.pickupAddress),
      formatAddress(row?.poDetails?.pickupAddress),
      formatAddress(row?.poDetails?.farmData?.location),
      formatAddress(row?.poDetails?.buyer?.address),
    ].filter(Boolean);

    return candidates[0] || 'N/A';
  };

  const getRouteLabel = (row: any): string => {
    const transitOrder = getPrimaryTransitOrder(row);
    if (row?.routeLabel) {
      return row.routeLabel;
    }

    const sourceCandidates = [
      row?.sourceRouteLabel,
      row?.originLabel,
      row?.fromLocation,
      transitOrder?.pickupAddress?.state,
      row?.pickupAddress?.state,
      row?.poDetails?.sourceRoute,
      row?.poDetails?.originRoute,
      row?.poDetails?.pickupAddress?.state,
      row?.poDetails?.farmData?.location?.state,
    ].filter(Boolean);

    const destinationCandidates = [
      row?.destinationRouteLabel,
      row?.destinationLabel,
      row?.toLocation,
      transitOrder?.deliveryAddress?.[0]?.state,
      row?.deliveryAddress?.state,
      row?.poDetails?.destinationRoute,
      row?.poDetails?.deliveryAddress?.state,
      row?.poDetails?.buyer?.address?.state,
    ].filter(Boolean);

    const source = sourceCandidates[0];
    const destination = destinationCandidates[0];

    if (source && destination) {
      return `${source} -> ${destination}`;
    }

    return source || destination || 'N/A';
  };

  const getEtaLabel = (row: any): string => {
    const transitOrder = getPrimaryTransitOrder(row);
    const rawEtaLabel =
      typeof row?.etaLabel === 'string' ? row.etaLabel.trim() : '';
    if (rawEtaLabel) {
      const normalized = rawEtaLabel.toLowerCase();
      const looksLikeEta =
        /\d/.test(rawEtaLabel) ||
        normalized.includes('day') ||
        normalized.includes('hour') ||
        normalized.includes('min') ||
        normalized.includes('eta');
      if (looksLikeEta) {
        return rawEtaLabel;
      }
    }

    const deliveryDate =
      row?.expectedDeliveryDate ||
      transitOrder?.expectedDeliveryDate ||
      row?.poDetails?.expectedDeliveryDate;
    if (deliveryDate) {
      const etaMoment = moment(deliveryDate);
      if (etaMoment.isValid()) {
        const diffInDays = Math.max(
          etaMoment.startOf('day').diff(moment().startOf('day'), 'days'),
          0
        );
        return `${diffInDays} ${diffInDays === 1 ? 'Day' : 'Days'}`;
      }
    }

    const prepTime =
      typeof row?.estimatedPreparationTime === 'number'
        ? row.estimatedPreparationTime
        : Number(row?.estimatedPreparationTime);
    if (!Number.isNaN(prepTime) && prepTime >= 0) {
      const days = Math.max(prepTime, 0);
      return `${days} ${days === 1 ? 'Day' : 'Days'}`;
    }

    return 'TBD';
  };

  const getRerouteRadiusLabel = (row: any): string => {
    const transitOrder = getPrimaryTransitOrder(row);
    const rawCandidates = [
      row?.rerouteRadius,
      row?.routeDeviationRadius,
      row?.allowedRerouteRadius,
      transitOrder?.rerouteRadius,
      transitOrder?.allowedRerouteRadius,
      row?.poDetails?.rerouteRadius,
      row?.poDetails?.allowedRerouteRadius,
      row?.livestockData?.rerouteRadius,
    ].filter((value) => value !== undefined && value !== null && value !== '');

    if (rawCandidates.length > 0) {
      const first = rawCandidates[0];
      const numeric = Number(first);
      if (!Number.isNaN(numeric)) {
        return `${numeric} Miles`;
      }
      return `${first}`.toString();
    }

    return '150 Miles';
  };

  // Handle page changes
  const handleListedPageChange = (selectedPage: number) => {
    setListedPage(selectedPage + 1); // ReactPaginate uses 0-based index
  };

  const handleReadyPageChange = (selectedPage: number) => {
    setReadyPage(selectedPage + 1); // ReactPaginate uses 0-based index
  };

  const handleSearchChange = useCallback((value: string) => {
    if (activeTab === 'listed') {
      setListedSearchValue(value);
      trackMixpanelEvent(BUYER_ORDER_HISTORY_SEARCH_SECONDARY_ORDER_LIST, {
        searchKeyword: value,
      });
    } else {
      setReadySearchValue(value);
    }
  }, [activeTab]);

  const handleSortChange = useCallback(
    (value: string | number | readonly string[]) => {
      const nextValue = Array.isArray(value) ? value[0] : value;
      if (activeTab === 'listed') {
        setListedFilter((prev) => ({
          ...prev,
          asc: nextValue === 'asc',
        }));
      } else {
        setReadyFilter((prev) => ({
          ...prev,
          asc: nextValue === 'asc',
        }));
      }
    },
    [activeTab]
  );

  const isLoading = (activeTab === 'listed' && (loading || networkStatus === NetworkStatus.refetch)) ||
    (activeTab === 'ready' && ordersLoading && !ordersError);
  const sortValue = activeTab === 'listed'
    ? (listedFilter.asc ? 'asc' : 'desc')
    : (readyFilter.asc ? 'asc' : 'desc');
  const searchValue = activeTab === 'listed' ? listedSearchValue : readySearchValue;
  const listedHasInteracted = listedSearchValue.trim() !== '';
  const readyHasInteracted = readySearchValue.trim() !== '';
  const clearSearch = () => handleSearchChange('');
  const emptyClearButtonStyle = {
    appearance: 'none' as const,
    border: '1px solid #d0d5dd',
    background: '#ffffff',
    color: '#101828',
    fontSize: 14,
    fontWeight: 600,
    padding: '10px 18px',
    borderRadius: 10,
    cursor: 'pointer',
  };

  const sortOptions = useMemo(
    () => [
      { label: 'Latest to Oldest', value: 'desc' },
      { label: 'Oldest to Latest', value: 'asc' },
    ],
    []
  );


  return (
    <>
      <div className="container-fluid px-0 px-md-2 mt-3 mt-md-4 mb-4 bg-white">
        <div className="w-100">
          {/* Tab Navigation */}
          <div className="row mb-4">
            <div className="col-12">
              <SegmentedTabs
                options={[
                  { label: 'Listed Orders', value: 'listed' },
                  { label: 'Ready to List', value: 'ready' },
                ]}
                activeValue={activeTab}
                onChange={(value) => setActiveTab(value as 'listed' | 'ready')}
              />
            </div>
          </div>
          <div className="row mb-4 align-items-center">
            <div className="col-12">
              <FilterToolbar
                className="justify-content-md-end flex-wrap gap-2 gap-lg-3"
                searchConfig={{
                  placeholder: 'Search by product name',
                  value: searchValue,
                  widthClassName: 'w-100 w-lg-50',
                  onChange: (value) => handleSearchChange(value),
                  onSubmit: (value) => handleSearchChange(value),
                }}
                dropdowns={[
                  {
                    id: 'secondary-order-sort',
                    value: sortValue,
                    widthClassName: 'w-100 w-md-auto',
                    options: sortOptions,
                    onChange: (value) => handleSortChange(value),
                  },
                ]}
              />
            </div>
          </div>
          <div className="card-body p-0 pb-4">
              {isLoading ? (
                activeTab === 'listed' ? (
                  <ProductListingCardSkeletonList
                    count={4}
                    variant={isInTransitMarketplace ? 'in-transit' : 'default'}
                  />
                ) : (
                  <RfqCardSkeletonList
                    count={4}
                    showPostButton={!isInTransitMarketplace}
                    detailRows={isInTransitMarketplace ? 5 : 0}
                  />
                )
              ) : activeTab === 'listed' ? (
                // Listed Orders Tab
                secondaryOrders.length === 0 ? (
                  <EmptyState
                    message={listedHasInteracted ? 'No matching orders' : 'No Orders Available'}
                    description={
                      listedHasInteracted
                        ? EMPTY_STATE_MESSAGES.noSearchResults.description
                        : isInTransitMarketplace
                          ? EMPTY_STATE_MESSAGES.livestockInTransit.description
                          : EMPTY_STATE_MESSAGES.orders.description
                    }
                    cta={
                      listedHasInteracted ? (
                        <button type="button" onClick={clearSearch} style={emptyClearButtonStyle}>
                          Clear search
                        </button>
                      ) : undefined
                    }
                  />
                ) : (
                  <>
                    <motion.div
                      className="d-flex flex-column gap-3 mb-4"
                      variants={gridContainerVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      {secondaryOrders.map((order: any, index: number) => {
                        const isCreatedByUser = order?.createdBy === userId;
                        const badgeText = isCreatedByUser ? 'Sell' : 'Buy';
                        const listedPriceValue =
                          order?.listedPrice || getListedPrice(order);
                        const unitLabel =
                          (order?.unit || order?.poDetails?.item?.unit || '').toString().trim();
                        const resalePriceLabel = `${
                          formatDecimalPrice(listedPriceValue) || 'N/A'
                        }${unitLabel ? ` / ${unitLabel}` : ''}`;

                        return (
                          <motion.div
                            key={order?.id ?? order?.orderId ?? ''}
                            custom={index}
                            variants={cardVariants}
                          >
                          <ProductListingCard
                            id={order?.id ?? order?.orderId ?? ''}
                            productName={order?.productName || 'N/A'}
                            productId={order?.orderId}
                            quantity={(order?.quantity || order?.poDetails?.item?.quantity) ?? 0}
                            unit={(order?.unit || order?.poDetails?.item?.unit) ?? ''}
                            productImage={order?.poDetails?.item?.image}
                            description={order?.description || 'No description available'}
                            enableDescriptionToggle={true}
                            descriptionPreviewLimit={180}
                            categoryName={undefined}
                            subcategoryName={undefined}
                            listedPrice={listedPriceValue}
                            actualCost={order?.poDetails?.total || order?.totalAmount}
                            createdAt={order?.createdAt}
                            expiresIn={order?.expiresIn !== undefined ? order?.expiresIn : getExpiryDate(order)}
                            showExpiresIn={false}
                            preparationTime={
                              order?.estimatedPreparationTime
                                ? parseInt(order.estimatedPreparationTime)
                                : (order?.preparationTime || 0)
                            }
                            status={getStatusForCard(order)}
                            statusLabel={getStatusLabel(order)}
                            orderType={order?.orderType || 'FIXED_PRICE'}
                            showFooterBadge={true}
                            footerBadgeText={badgeText}
                            viewCount={order?.totalView || order?.viewCount || 0}
                            offersCount={order?.offersCount || order?.totalOffers || order?.totalNewQuote || 0}
                            cardVariant={isInTransitMarketplace ? 'in-transit' : 'default'}
                            currentLocationLabel={isInTransitMarketplace ? getCurrentLocationLabel(order) : undefined}
                            routeLabel={isInTransitMarketplace ? getRouteLabel(order) : undefined}
                            etaLabel={isInTransitMarketplace ? getEtaLabel(order) : undefined}
                            resalePriceLabel={isInTransitMarketplace ? resalePriceLabel : undefined}
                            onClick={() => {
                              window.location.href = `/app/secondary-orders/${order?.id}`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_DETAIL,
                                {
                                  orderId: order?.id,
                                  orderType: 'Secondary',
                                }
                              );
                            }}
                            onMenuClick={() => {
                              // Handle menu click if needed
                            }}
                          />
                          </motion.div>
                        );
                      })}
                    </motion.div>
                    {listedTotalCount > itemsPerPage && (
                      <CustomPagination
                        totalItems={listedTotalCount}
                        currentPage={listedPage - 1}
                        pageSize={itemsPerPage}
                        onPageChange={handleListedPageChange}
                      />
                    )}
                  </>
                )
              ) : (
                // Ready to List Tab
                readyToListRfqs.length === 0 ? (
                  <EmptyState
                    message={readyHasInteracted ? 'No matching orders' : 'No Orders Ready to List'}
                    description={
                      readyHasInteracted
                        ? EMPTY_STATE_MESSAGES.noSearchResults.description
                        : EMPTY_STATE_MESSAGES.orders.description
                    }
                    cta={
                      readyHasInteracted ? (
                        <button type="button" onClick={clearSearch} style={emptyClearButtonStyle}>
                          Clear search
                        </button>
                      ) : undefined
                    }
                  />
                ) : (
                  <>
                    <motion.div
                      className="d-flex flex-column gap-3 mb-4"
                      variants={gridContainerVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      {readyToListRfqs.map((rfq: RfqItem, index: number) => (
                        <motion.div key={rfq.id} custom={index} variants={cardVariants}>
                        <RfqCard
                          rfq={rfq}
                          showPostButton={true}
                          hideViewAndQuotationBadges={true}
                          hideNoExpiryBadge={true}
                          onPostClick={(rfqId: string, typename: string) => {
                            // Navigate to list order on secondary marketplace page
                            window.location.href = `/app/list-secondary/${rfqId}`;
                          }}
                          handlerfqclick={(rfqId: string) => {
                            window.location.href = `/app/active-order/${rfqId}`;
                          }}
                        />
                        </motion.div>
                      ))}
                    </motion.div>
                    {readyTotalCount > itemsPerPage && (
                      <CustomPagination
                        totalItems={readyTotalCount}
                        currentPage={readyPage - 1}
                        pageSize={itemsPerPage}
                        onPageChange={handleReadyPageChange}
                      />
                    )}
                  </>
                )
              )}
            </div>
        </div>
      </div>
    </>
  );
};

export default SecondaryList;

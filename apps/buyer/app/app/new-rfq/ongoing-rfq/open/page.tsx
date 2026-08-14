'use client';

import { useState, ChangeEvent, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  QuoteCard,
  QuoteCardData,
} from 'apps/buyer/components/new-rfq/new-rfq-card/quote-card';
import { QuoteCardSkeletonList } from 'apps/buyer/components/new-rfq/new-rfq-card/quote-card-skeleton';
import { RfqToolbar } from 'apps/buyer/components/new-rfq/common/rfq-toolbar';
import RfqDetailsCard from 'apps/buyer/components/new-rfq/new-rfq-card/rfq-details-card';
import {
  PageHeaderSkeleton,
  DetailCardSkeleton,
  SkeletonBone,
  EmptyState,
  EMPTY_STATE_MESSAGES,
} from '@wtx/shared/ui';
import { GET_ALL_OPEN_QUOTE } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import styles from './page.module.css';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { TopStatusSection } from 'apps/buyer/components/new-rfq/common/top-status-section';
import { getMatchBreakdownTooltip } from 'apps/buyer/utils/functions';
import { gridContainerVariants, cardVariants } from 'apps/buyer/utils/motionVariants';
import { getCalendarDayDifference } from '@wtx/helper';

type StatusValue = 'all' | 'active' | 'pending' | 'closed';
type SortKey = 'Sort By' | 'asc' | 'desc';

/**
 * Maps GraphQL quote response to QuoteCardData format
 */
const mapQuoteToCardData = (
  quote: any,
  totalQuotes: number,
  rankSort: boolean = true,
  sourcing?: string,
  rfqDetails?: any
): QuoteCardData => {
  const isTransxRFQ = sourcing === 'TransxRFQ';
  const isLivestock = (() => {
    const shipmentType = String(
      rfqDetails?.shipmentType || quote?.shipmentType || ''
    )
      .trim()
      .toLowerCase()
      .replace(/[_\s-]+/g, '');
    if (shipmentType.includes('livestock')) return true;
    if (rfqDetails?.livestockTransportDetails || quote?.livestockTransportDetails) {
      return true;
    }
    return Boolean(
      rfqDetails?.headcount ||
        rfqDetails?.avgWeightPerAnimal ||
        rfqDetails?.species ||
        rfqDetails?.breed
    );
  })();
  // Calculate AI match score from totalScore
 const aiMatch = quote?.totalScore ? Math.round(quote.totalScore) : 0;

  // Determine if quote should be highlighted (new or updated)
  const isHighlighted = quote?.newQuote || quote?.quoteUpdated;

  // "Update type" for the toolbar filter - New_Quote_Received takes priority
  // over Quote_Updated when both flags are somehow true.
  const updateType = quote?.newQuote
    ? 'New_Quote_Received'
    : quote?.quoteUpdated
      ? 'Quote_Updated'
      : '';

  // Get rating (use averageRating or productRating)
  const rating = quote?.averageRating || quote?.productRating || 0;

  const formatAddressValue = (addr?: any) => {
    if (!addr) return 'N/A';

    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode,
    ].filter(Boolean);

    return parts.join(', ') || 'N/A';
  };

  // Format address:
  // - For TransxRFQ prefer deliveryAddress from rfqDetails
  // - Otherwise use pickUpAddress from quote
  let address = 'N/A';
  const transxDeliveryAddress =
    rfqDetails?.deliveryAddress || rfqDetails?.deliveryaddress;
  const quotePickupAddress = quote?.pickUpAddress || quote?.pickupAddress;

  if (sourcing === 'TransxRFQ') {
    address = formatAddressValue(transxDeliveryAddress);
  } else if (quotePickupAddress) {
    address = formatAddressValue(quotePickupAddress);
  }

  // Get estimated days (prefer quote, fallback rfq details)
  // TransxRFQ quotes return estimatedTime; other types return estimateTime
  const estimatedDays = isTransxRFQ
    ? quote?.estimatedTime
      ? Number(quote.estimatedTime)
      : 0
    : quote?.estimateTime
      ? Number(quote.estimateTime)
      : rfqDetails?.estimateTime
        ? Number(rfqDetails.estimateTime)
        : 0;

  // Get product/transport quote price
  const productQuotePrice = isTransxRFQ
    ? quote?.transportQuote
      ? Number(quote.transportQuote)
      : quote?.productQuotePrice
        ? Number(quote.productQuotePrice)
        : 0
    : quote?.productQuotePrice
      ? Number(quote.productQuotePrice)
      : 0;

  // Get overall invoice amount
  const overallInvoiceAmount = quote?.overallPrice
    ? Number(quote.overallPrice)
    : 0;

  // For TransxRFQ, extract transport-specific fields
  const transportType =
    isTransxRFQ && rfqDetails?.transportedBy
      ? rfqDetails.transportedBy
      : undefined;
  const transxName = isTransxRFQ ? quote?.transxName : undefined;
  const resolveImageUrl = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) {
      return resolveImageUrl(value[0]);
    }
    return (value?.url || value?.image || '').trim();
  };

  const productImage =
    resolveImageUrl(quote?.productImage) ||
    resolveImageUrl(quote?.companyLogo) ||
    '';

  return {
    id: quote?.id || '',
    productName: quote?.productName || 'N/A',
    productImage: productImage,
    productId: quote?.productId || '',
    sellerName: quote?.sellerName || 'N/A',
    sellerImage: quote?.sellerImage?.image || '',
    tooltipText: getMatchBreakdownTooltip(quote),
    isVerified: quote?.sellerVerified || true,
    averageRating: quote?.productRating || 0,
    productRating: quote?.productRating || 0,
    isSelectedForPayment: quote?.isSelectedForPayment || false,
    address: address,
    farmName: quote?.farmName || '',
    aiMatch: aiMatch,
    estimatedDays: estimatedDays,
    productQuotePrice: productQuotePrice,
    overallInvoiceAmount: overallInvoiceAmount,
    currency: '$',
    hsCode: quote?.hsnCode || undefined,
    category: quote?.categoryName || undefined,
    subCategory: quote?.subCategoryName || undefined,
    isHighlighted: isHighlighted,
    updateType: updateType,
    quotationDate: quote?.createdAt || quote?.quoteCreatedAt || '',
    // Transport RFQ specific fields
    transportType: transportType,
    vehicleType: undefined,
    transxName: transxName,
    ppdName: quote?.ppdName || 'N/A',
    shipmentType: rfqDetails?.shipmentType || quote?.shipmentType,
    isLivestock: isLivestock,
    // PPD Services
    connectedPpdServices: Array.isArray(quote?.connectedPpdServices)
      ? quote.connectedPpdServices
      : undefined,
  };
};

// Map UI sort to GraphQL sort format
const mapSortToGraphQL = (
  sort: SortKey
): 'NEW_TO_OLD' | 'OLD_TO_NEW' | undefined => {
  if (sort === 'Sort By' || sort === 'asc') {
    return 'NEW_TO_OLD';
  }
  if (sort === 'desc') {
    return 'OLD_TO_NEW';
  }
  return 'NEW_TO_OLD';
};

export default function OpenRfqPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rfqId = searchParams?.get('id') || '';
  const type = searchParams?.get('type') || '';
  const [searchValue, setSearchValue] = useState('');
  const [statusValue, setStatusValue] = useState<StatusValue>('all');
  const [sortValue, setSortValue] = useState<SortKey>('asc');
  const [filterInput, setFilterInput] = useState<any>({
    sort: 'NEW_TO_OLD',
    rankSort: true,
    search: null,
    minRating: null,
    updateType: null,
  });
  const [minRating, setMinRating] = useState<number | null>(null);
  const [updateTypeValue, setUpdateTypeValue] = useState('');
  const sourcing = searchParams?.get('sourcing') || '';
  // Fetch quotes using GET_ALL_OPEN_QUOTE
  const { loading: quotesLoading, data: quotesData } = useQuery(
    GET_ALL_OPEN_QUOTE,
    {
      variables: {
        input: {
          rfqId: rfqId,
          rfqType: type === 'invited' ? 'Invited' :
            sourcing === 'PpdrRFQ'
              ? 'PPD'
              : sourcing === 'TransxRFQ'
                ? 'Seller'
                : 'Seller',
          ...filterInput,
        },
      },
      skip: !rfqId,
      fetchPolicy: 'network-only',
    }
  );

  const rfqDetails = quotesData?.getQuotesRFQ?.rfqDetails;
  const quotes = quotesData?.getQuotesRFQ?.items || [];

  // Map quotes to QuoteCardData format
  const mappedQuotes = useMemo(() => {
    if (!quotes || quotes.length === 0) return [];

    // Filter out rejected quotes
    let filteredQuotes = quotes.filter(
      (quote: any) => quote?.quoteStatus !== 'Rejected'
    );

    // Sort by date based on filterInput.sort (client-side fallback)
    // Map sortValue to determine sort direction if filterInput.sort is not available
    const graphQLSort =
      filterInput?.sort || mapSortToGraphQL(sortValue) || 'NEW_TO_OLD';

    filteredQuotes = [...filteredQuotes].sort((a: any, b: any) => {
      const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;

      if (graphQLSort === 'OLD_TO_NEW') {
        return dateA - dateB; // Oldest first
      } else {
        return dateB - dateA; // Newest first (NEW_TO_OLD)
      }
    });

    // Apply AI recommendation highlighting logic
    const mapped = filteredQuotes.map((quote: any) =>
      mapQuoteToCardData(
        quote,
        quotes.length,
        filterInput?.rankSort,
        sourcing,
        rfqDetails
      )
    );

    // Always reset all highlights first (ignore backend's newQuote/quoteUpdated flags)
    mapped.forEach((q: any) => q.isHighlighted = false);

    // Apply AI recommendation highlighting when rankSort is true
    if (filterInput?.rankSort) {
      const totalQuotes = mapped.length;

      if (totalQuotes >= 2) {
        // Sort by AI match score (descending)
        const sortedByAiMatch = [...mapped].sort((a, b) => (b.aiMatch || 0) - (a.aiMatch || 0));

        let highlightCount = 0;
        if (totalQuotes >= 5) {
          highlightCount = 3; // Top 3 highlighted
        } else if (totalQuotes >= 2) {
          highlightCount = 1; // Best one highlighted
        }

        // Set highlights for top AI matched quotes
        for (let i = 0; i < highlightCount && i < sortedByAiMatch.length; i++) {
          const quoteId = sortedByAiMatch[i].id;
          const quote = mapped.find((q:any) => q.id === quoteId);
          if (quote) {
            quote.isHighlighted = true;
          }
        }
      }
    }

    return mapped;
  }, [
    quotes,
    filterInput?.rankSort,
    filterInput?.sort,
    sortValue,
    sourcing,
    rfqDetails,
  ]);

  // Filter quotes based on UI filters
  const filteredSuppliers = useMemo(() => {
    let result = [...mappedQuotes];

    if (filterInput?.minRating) {
      result = result.filter(
        (supplier) => (supplier.rating || 0) >= filterInput.minRating
      );
    }

    // Filter by update type (All / New Updates / Quote Updates)
    if (updateTypeValue) {
      result = result.filter(
        (supplier) => supplier.updateType === updateTypeValue
      );
    }

    // Filter by search
    if (searchValue.trim()) {
      const searchTerm = searchValue.toLowerCase();
      result = result.filter(
        (supplier) =>
          supplier.productName.toLowerCase().includes(searchTerm) ||
          supplier.sellerName.toLowerCase().includes(searchTerm) ||
          supplier.id.toLowerCase().includes(searchTerm)
      );
    }

    // Note: Sorting is handled both by backend (via filterInput.sort) and client-side (as fallback in mappedQuotes)

    return result;
  }, [mappedQuotes, searchValue, filterInput?.minRating, updateTypeValue]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    // Search is handled client-side in filteredSuppliers, no need to trigger backend query
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusValue(event.target.value as StatusValue);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const newSortValue = event.target.value as SortKey;
    setSortValue(newSortValue);
    // Map UI sort value to GraphQL format
    const graphQLSort = mapSortToGraphQL(newSortValue);
    // Update filterInput to trigger backend query with new sort
    setFilterInput({
      ...filterInput,
      sort: graphQLSort,
    });
  };

  const handleUpdateTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setUpdateTypeValue(value);
    // Part of filterInput (spread into the getQuotesRFQ query variables below),
    // so changing this re-triggers the network-only query with the new filter.
    setFilterInput((prev: any) => ({
      ...prev,
      updateType: value || null,
    }));
  };

  const clearFilters = () => {
    setSearchValue('');
    setStatusValue('all');
    setMinRating(null);
    setUpdateTypeValue('');
    setFilterInput((prev: any) => ({ ...prev, minRating: null, updateType: null }));
  };

  const statusOptions = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Closed', value: 'closed' },
  ];

  const sortOptions = [
    { label: 'Sort By', value: 'Sort By', hidden: true },
    { label: 'Latest To Oldest', value: 'asc' },
    { label: 'Oldest To Latest', value: 'desc' },
  ];

  // Applies to every sourcing type (PpdrRFQ / SellerRFQ / TransxRFQ) since this
  // page renders quotes for all three via the `sourcing` query param.
  const updateTypeOptions = [
    { label: 'All', value: '' },
    { label: 'New Updates', value: 'New_Quote_Received' },
    { label: 'Quote Updates', value: 'Quote_Updated' },
  ];

  const handlequoteclick = (quote: QuoteCardData) => {
    router.push(`/app/new-rfq/ongoing-rfq/open/${quote.id}?rfqId=${rfqId}&sourcing=${sourcing}&type=${type}`);
  };

  const getExpiryStatus = () => {
    const dateToCheck = rfqDetails?.expiryDate || rfqDetails?.expectedDeliveryDate;
    if (!dateToCheck) return null;

    const diffDays = getCalendarDayDifference(dateToCheck);
    if (diffDays === null) return null;

    return {
      isExpired: diffDays < 0,
      daysLeft: Math.max(0, diffDays),
      daysExpired: diffDays < 0 ? Math.abs(diffDays) : 0,
    };
  };

  const expiryStatus = getExpiryStatus();
  const handleViewProduct = (quote: QuoteCardData) => {
    if (sourcing === 'TransxRFQ') {
      // window.location.href = `/app/vehicles`;
      return;
    }
    window.open(`/product/${quote.productId}`, '_blank');
  };
  const handleMore = (quote: QuoteCardData) => {
    console.log(quote);
  };
  return (
    <div className={styles.container}>
      {quotesLoading ? (
        <>
          <PageHeaderSkeleton showBack badges={0} />
          <div className={styles.inner}>
            {/* TopStatusSection: status pills + expiry pill */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[80, 100, 92, 140].map((w, i) => (
                  <SkeletonBone key={i} width={w} height={38} radius={8} />
                ))}
              </div>
              <SkeletonBone width={130} height={38} radius={8} />
            </div>

            {/* RFQ details card */}
            <DetailCardSkeleton rows={6} showAddresses />

            {/* Toolbar: search + filters */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <SkeletonBone height={44} radius={10} style={{ flex: 1, minWidth: 200 }} />
              <SkeletonBone width={140} height={44} radius={10} />
              <SkeletonBone width={140} height={44} radius={10} />
            </div>

            {/* Quote cards */}
            <QuoteCardSkeletonList count={3} />
          </div>
        </>
      ) : (
        <>
          <TopHeader title={rfqDetails?.productName} backoption={true} />
          <div className={styles.inner}>

            <TopStatusSection
              type={type}
              totalView={rfqDetails?.totalView}
              currentBids={rfqDetails?.currentBids}
              getExpiryDays={() => 'N/A'}
              expiryStatus={expiryStatus}
            />

            {/* RFQ Details Section */}
            <RfqDetailsCard
              rfqDetails={{
                ...rfqDetails,
                pickupAddress: rfqDetails?.pickupAddress || rfqDetails?.pickUpAddress,
                deliveryAddress:
                  rfqDetails?.address || rfqDetails?.deliveryaddress,
                deliveryaddress:
                  rfqDetails?.address || rfqDetails?.deliveryAddress,
              }}
              sourcing={sourcing}
              isInvited={type === 'invited'}
            />

            {/* Search and Filter Toolbar */}
            <div>
              <RfqToolbar
                placeholder="Search by Quote ID or Name"
                searchValue={searchValue}
                rankSort={filterInput?.rankSort ?? true}
                onRankSortChange={(event) =>
                  setFilterInput((prev: any) => ({
                    ...prev,
                    rankSort: event.target.checked,
                  }))
                }
                showRatingFilter={true}
                showSortFilter={true}
                onSearchChange={handleSearchChange}
                statusValue={statusValue}
                onStatusChange={handleStatusChange}
                statusOptions={statusOptions}
                sortValue={sortValue}
                onSortChange={handleSortChange}
                minRating={minRating}
                onMinRatingChange={(event) => {
                  const value = event.target.value;
                  const ratingValue =
                    value === '' ? null : Number.parseInt(value, 10);
                  setMinRating(ratingValue);
                  setFilterInput((prev: any) => ({
                    ...prev,
                    minRating: ratingValue,
                  }));
                }}
                showAiFilter={type === 'invited' ? false : true}
                sortOptions={sortOptions}
                showUpdateTypeFilter={true}
                updateTypeValue={updateTypeValue}
                onUpdateTypeChange={handleUpdateTypeChange}
                updateTypeOptions={updateTypeOptions}
              />
            </div>
            {/* Supplier Cards Grid */}

            {filteredSuppliers.length > 0 ? (
              <motion.div
                className={styles.suppliersGrid}
                variants={gridContainerVariants}
                initial="hidden"
                animate="visible"
              >
                {filteredSuppliers.map((supplier, index) => (
                  <motion.div
                    key={supplier.id}
                    custom={index}
                    variants={cardVariants}
                  >
                    <QuoteCard
                      quote={supplier}
                      showAllTopButtons={true}
                      sourcing={sourcing}
                      handlequoteclick={handlequoteclick}
                      onPayClick={handlequoteclick}
                      onViewProduct={handleViewProduct}
                      handleMore={handleMore}
                      showpay={true}
                      showAiMatch={type !== 'invited'}
                      isExpired={expiryStatus?.isExpired ?? false}
                    />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <EmptyState
                message={mappedQuotes.length === 0 ? 'No quotes yet' : 'No matching quotes'}
                description={
                  mappedQuotes.length === 0
                    ? EMPTY_STATE_MESSAGES.quotations.description
                    : EMPTY_STATE_MESSAGES.noSearchResults.description
                }
                cta={
                  mappedQuotes.length === 0 ? undefined : (
                    <button
                      type="button"
                      onClick={clearFilters}
                      style={{
                        appearance: 'none',
                        border: '1px solid #d0d5dd',
                        background: '#ffffff',
                        color: '#101828',
                        fontSize: 14,
                        fontWeight: 600,
                        padding: '10px 18px',
                        borderRadius: 10,
                        cursor: 'pointer',
                      }}
                    >
                      Clear search
                    </button>
                  )
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

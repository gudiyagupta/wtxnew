'use client';

import { useState, ChangeEvent, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { ArrowLeft } from 'lucide-react';
import { QuoteCard, QuoteCardData } from 'apps/buyer/components/new-rfq/quote-card';
import { RfqToolbar } from 'apps/buyer/components/new-rfq/rfq-toolbar';
import { CenteredLoader } from 'apps/buyer/components';
import { GET_ALL_OPEN_QUOTE } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { GET_ONGOING_RFQ_DETAIL } from 'apps/buyer/graphql/queries';
import { getMatchScore } from 'apps/buyer/utils/functions';
import styles from './page.module.css';

type StatusValue = 'all' | 'active' | 'pending' | 'closed';
type SortKey = 'Sort By' | 'asc' | 'desc';

/**
 * Maps GraphQL quote response to QuoteCardData format
 */
const mapQuoteToCardData = (quote: any, totalQuotes: number, rankSort: boolean = true): QuoteCardData => {
  // Calculate AI match score from totalScore
  const aiMatch = quote?.totalScore ? Math.round(quote.totalScore) : 0;
  
  // Determine if quote should be highlighted (new or updated)
  const isHighlighted = quote?.newQuote || quote?.quoteUpdated;
  
  // Get rating (use averageRating or productRating)
  const rating = quote?.averageRating || quote?.productRating || 0;
  
  // Format address from pickUpAddress if available, otherwise use N/A
  let address = 'N/A';
  if (quote?.pickUpAddress) {
    const addr = quote.pickUpAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  }
  
  // Get estimated days from estimateTime (assuming it's in days)
  const estimatedDays = quote?.estimateTime ? Number(quote.estimateTime) : 0;
  
  // Get product quote price
  const productQuotePrice = quote?.productQuotePrice ? Number(quote.productQuotePrice) : 0;
  
  // Get overall invoice amount
  const overallInvoiceAmount = quote?.overallPrice ? Number(quote.overallPrice) : 0;
  
  return {
    id: quote?.id || '',
    productName: quote?.productName || 'N/A',
    productImage: quote?.productImage || '',
    sellerName: quote?.sellerName || 'N/A',
    sellerImage: quote?.sellerImage?.image || '',
    isVerified: quote?.sellerVerified || false,
    rating: rating,
    isSelectedForPayment: quote?.isSelectedForPayment || false,
    address: address,
    aiMatch: aiMatch,
    estimatedDays: estimatedDays,
    productQuotePrice: productQuotePrice,
    overallInvoiceAmount: overallInvoiceAmount,
    currency: '$',
    hsCode: quote?.hsnCode || 'N/A',
    category: quote?.categoryName || 'N/A',
    subCategory: quote?.subCategoryName || 'N/A',
    isHighlighted: isHighlighted,
  };
};

// Map UI sort to GraphQL sort format
const mapSortToGraphQL = (sort: SortKey): 'NEW_TO_OLD' | 'OLD_TO_NEW' | undefined => {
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

  const [searchValue, setSearchValue] = useState('');
  const [statusValue, setStatusValue] = useState<StatusValue>('all');
  const [sortValue, setSortValue] = useState<SortKey>('Sort By');
  const [filterInput, setFilterInput] = useState<any>({
    sort: 'NEW_TO_OLD',
    rankSort: true,
  });



  
  // Fetch quotes using GET_ALL_OPEN_QUOTE
  const { loading: quotesLoading, data: quotesData } = useQuery(GET_ALL_OPEN_QUOTE, {
    variables: {
      input: {
        rfqId: rfqId,
        rfqType: 'Seller',
        ...filterInput,
      },
    },
    skip: !rfqId,
    fetchPolicy: 'network-only',
  });
  
  const rfqDetails = quotesData?.getQuotesRFQ?.rfqDetails;
  const quotes = quotesData?.getQuotesRFQ?.items || [];

  // Map quotes to QuoteCardData format
  const mappedQuotes = useMemo(() => {
    if (!quotes || quotes.length === 0) return [];
    
    // Filter out rejected quotes
    let filteredQuotes = quotes.filter((quote: any) => quote?.quoteStatus !== 'Rejected');
    
    // Sort by date based on filterInput.sort (client-side fallback)
    // Map sortValue to determine sort direction if filterInput.sort is not available
    const graphQLSort = filterInput?.sort || mapSortToGraphQL(sortValue) || 'NEW_TO_OLD';
    
    filteredQuotes = [...filteredQuotes].sort((a: any, b: any) => {
      const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      
      if (graphQLSort === 'OLD_TO_NEW') {
        return dateA - dateB; // Oldest first
      } else {
        return dateB - dateA; // Newest first (NEW_TO_OLD)
      }
    });
    
    return filteredQuotes.map((quote: any) => mapQuoteToCardData(quote, quotes.length, filterInput?.rankSort));
  }, [quotes, filterInput?.rankSort, filterInput?.sort, sortValue]);

  // Filter quotes based on UI filters
  const filteredSuppliers = useMemo(() => {
    let result = [...mappedQuotes];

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
  }, [mappedQuotes, searchValue]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value);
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

  const statusOptions = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Closed', value: 'closed' },
  ];

  const sortOptions = [
    { label: 'Sort By', value: 'Sort By' },
    { label: 'Latest To Oldest', value: 'asc' },
    { label: 'Oldest To Latest', value: 'desc' },
  ];

  const handlequoteclick = (quote: QuoteCardData) => {
    window.location.href = `/app/new-rfq/ongoing-rfq/open/${quote.id}?rfqId=${rfqId}`;
  };

  // Calculate expiry days
  const getExpiryDays = () => {
    if (!rfqDetails?.expiryDate) return 'N/A';
    const expiry = moment(rfqDetails.expiryDate);
    const now = moment();
    const days = expiry.diff(now, 'days');
    return days > 0 ? `${days} Days` : 'Expired';
  };

  const loading = quotesLoading ;

  return (
    <div className={styles.container}>
      {
        loading
        ? <CenteredLoader />
        : (
          <>
            <div className={styles.inner}>
        {/* Header Section */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              onClick={() => router.back()}
              className={styles.backButton}
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className={styles.pageTitle}>
              {rfqDetails?.productName || 'RFQ Details'}
            </h1>
          </div>
        </div>

        {/* Status Buttons Section */}
        <div className={styles.statusSection}>
          <div className={styles.statusButtons}>
            <button className={`${styles.statusButton} ${styles.statusButtonActive}`}>
              Active
            </button>
            <button className={styles.statusButton}>Open RFQ</button>
            {/* <button className={styles.statusButton}>
              {quotes?.length || 0} Viewed
            </button> */}
            <button className={styles.statusButton}>
              {rfqDetails?.currentBids || 0} Applied
    
            </button>
          </div>
          <button className={styles.daysButton}>{getExpiryDays()}</button>
        </div>

        {/* Description Section */}
        <div className={styles.descriptionSection}>
          <p className={styles.descriptionText}>
            {rfqDetails?.detailRequirements || 'No description available.'}
          </p>
        </div>

        {/* Requirements Section */}
        <div className={styles.requirementsSection}>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Required Product:</span>
            <span className={styles.requirementValue}>
              {rfqDetails?.quantity} {rfqDetails?.unit || ''}
            </span>
          </div>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Measurement unit:</span>
            <span className={styles.requirementValue}>{rfqDetails?.unit || 'N/A'}</span>
          </div>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Price Range:</span>
            <span className={styles.requirementValue}>
              {rfqDetails?.productUnitPrice
                ? `$${rfqDetails.productUnitPrice} Per ${rfqDetails.unit || ''}`
                : 'N/A'}
            </span>
          </div>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Requirement Expiring in:</span>
            <span className={styles.requirementValue}>{getExpiryDays()}</span>
          </div>
        </div>

        {/* Search and Filter Toolbar */}
        <RfqToolbar
          styles={styles}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          statusValue={statusValue}
          onStatusChange={handleStatusChange}
          statusOptions={statusOptions}
          sortValue={sortValue}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
        />

        {/* Supplier Cards Grid */}
      
          <div className={styles.suppliersGrid}>
            {filteredSuppliers.length > 0 ? (
              filteredSuppliers.map((supplier) => (
                <QuoteCard
                  key={supplier.id}
                  quote={supplier}
                  handlequoteclick={handlequoteclick}
                  showpay={true}
                />
              ))
            ) : (
              <div className={styles.emptyState}>
                <p className={styles.emptyText}>No suppliers found matching your criteria.</p>
              </div>
            )}
          </div>
      
      </div>
          </>
        )
      }
    
    </div>
  );
}

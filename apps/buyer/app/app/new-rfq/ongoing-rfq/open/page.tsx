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
type SortValue = 'relevance' | 'price-low' | 'price-high' | 'rating' | 'match-score';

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
    address: address,
    aiMatch: aiMatch,
    estimatedDays: estimatedDays,
    productQuotePrice: productQuotePrice,
    overallInvoiceAmount: overallInvoiceAmount,
    currency: '$',
    hsCode: quote?.HSNCode || 'N/A',
    category: quote?.category?.name || 'N/A',
    subCategory: quote?.subCategory?.name || 'N/A',
    isHighlighted: isHighlighted,
  };
};

export default function OpenRfqPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rfqId = searchParams?.get('id') || '';

  const [searchValue, setSearchValue] = useState('');
  const [statusValue, setStatusValue] = useState<StatusValue>('all');
  const [sortValue, setSortValue] = useState<SortValue>('relevance');
  const [filterInput, setFilterInput] = useState<any>({
    sort: 'NEW_TO_OLD',
    rankSort: true,
  });

  // Fetch RFQ details for header
  const { data: rfqDetailData, loading: rfqDetailLoading } = useQuery(GET_ONGOING_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: rfqId,
        rfqType: 'Open',
      },
    },
    skip: !rfqId,
    fetchPolicy: 'network-only',
  });

  const rfqDetails = rfqDetailData?.getRFQDetails?.data;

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

  const quotes = quotesData?.getQuotesRFQ?.items || [];

  // Map quotes to QuoteCardData format
  const mappedQuotes = useMemo(() => {
    if (!quotes || quotes.length === 0) return [];
    
    return quotes
      .filter((quote: any) => quote?.quoteStatus !== 'Rejected')
      .map((quote: any) => mapQuoteToCardData(quote, quotes.length, filterInput?.rankSort));
  }, [quotes, filterInput?.rankSort]);

  // Filter and sort quotes based on UI filters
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

    // Sort based on sortValue
    switch (sortValue) {
      case 'price-low':
        result.sort((a, b) => a.productQuotePrice - b.productQuotePrice);
        break;
      case 'price-high':
        result.sort((a, b) => b.productQuotePrice - a.productQuotePrice);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'match-score':
        result.sort((a, b) => (b.aiMatch || 0) - (a.aiMatch || 0));
        break;
      default:
        // Default: sort by AI match score (highest first)
        result.sort((a, b) => (b.aiMatch || 0) - (a.aiMatch || 0));
        break;
    }

    return result;
  }, [mappedQuotes, searchValue, sortValue]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusValue(event.target.value as StatusValue);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortValue(event.target.value as SortValue);
  };

  const statusOptions = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Closed', value: 'closed' },
  ];

  const sortOptions = [
    { label: 'Sort By', value: 'relevance' },
    { label: 'Price: Low to High', value: 'price-low' },
    { label: 'Price: High to Low', value: 'price-high' },
    { label: 'Highest Rating', value: 'rating' },
    { label: 'Best Match', value: 'match-score' },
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

  const loading = quotesLoading || rfqDetailLoading;

  return (
    <div className={styles.container}>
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
            <button className={styles.statusButton}>
              {quotes?.length || 0} Viewed
            </button>
            <button className={styles.statusButton}>
              {quotes?.filter((q: any) => q?.quoteStatus !== 'Rejected')?.length || 0} Applied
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
        {loading ? (
          <CenteredLoader message="Loading quotes..." />
        ) : (
          <div className={styles.suppliersGrid}>
            {filteredSuppliers.length > 0 ? (
              filteredSuppliers.map((supplier) => (
                <QuoteCard
                  key={supplier.id}
                  quote={supplier}
                  handlequoteclick={handlequoteclick}
                />
              ))
            ) : (
              <div className={styles.emptyState}>
                <p className={styles.emptyText}>No suppliers found matching your criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

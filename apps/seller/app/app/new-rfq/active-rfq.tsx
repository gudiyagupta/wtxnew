'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import styles from './active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/seller/components/new-rfq/rfq-toolbar';
import { RfqCard } from 'apps/seller/components/new-rfq/rfq-card';
import { RfqItem, RfqStatus } from 'apps/seller/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import Cookies from 'js-cookie';
import { Spinner } from '@wtx/shared/ui';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';

type SortKey = 'Sort By' | 'NEW_TO_OLD' | 'OLD_TO_NEW';

// Type for GraphQL response items (SellerOpenRFQ or SellerInvitedRFQ)
type GraphQLRfqItem = {
  id: string;
  productName: string;
  buyerName: string;
  detailRequirements?: string | null;
  additionalNotes?: string | null;
  status: string;
  expiryDate?: string | null;
  createdAt: string;
  currentBids?: number | null;
  quoteSenderIds?: string[] | null;
  typename?: string;
};

// Mapping function to transform GraphQL response to RfqItem
export const mapGraphQLRfqToRfqItem = (item: any): RfqItem => {
  // Normalize status to match RfqStatus type
  const normalizeStatus = (status: string | undefined, typename?: string): RfqStatus => {
    if (!status) {
      // Check typename as fallback
      if (typename?.toLowerCase() === 'openrfq') {
        return 'Open';
      }
      return 'Open';
    }
    
    const normalized = status.toLowerCase();
    
    // Map "Raised" status to "Open" (Raised RFQs are open for quotes)
    if (normalized === 'raised') {
      return 'Open';
    }
    
    // Check typename as fallback
    if (typename?.toLowerCase() === 'openrfq') {
      return 'Open';
    }
    
    if (normalized === 'open' || normalized === 'invited') {
      return normalized === 'open' ? 'Open' : 'Invited';
    }
    
    if (['draft', 'pending', 'awarded', 'expired'].includes(normalized)) {
      return normalized as RfqStatus;
    }
    
    // Default to 'Open' if status doesn't match
    return 'Open';
  };

  // Safely extract values with proper fallbacks
  const mappedItem: RfqItem = {
    id: String(item?.id || ''),
    title: String(item?.productName || ''),
    buyer: String(item?.buyerName || ''),
    description: String(item?.detailRequirements || item?.additionalNotes || ''),
    status: normalizeStatus(item?.status, item?.typename),
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views: Number(item?.currentBids) || 0,
      replies: Array.isArray(item?.quoteSenderIds) ? item.quoteSenderIds.length : 0,
      quotations: Array.isArray(item?.quoteSenderIds) ? item.quoteSenderIds.length : 0,
    },
  };

  return mappedItem;
};

// Helper function to map array of GraphQL items
export const mapGraphQLRfqsToRfqItems = (
  items: GraphQLRfqItem[]
): RfqItem[] => {
  return items.map(mapGraphQLRfqToRfqItem);
};

interface ActiveRfqProps {
  rfqs?: RfqItem[];
  showCreateButton?: boolean;
}

const defaultRfqList: RfqItem[] = [
  {
    id: 'rfq-001',
    title: 'Salt Product to Distribution',
    buyer: 'Seller Food Chain',
    description:
      'I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements and expected turnaround.',
    status: 'Open',
    expiresOn: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    metrics: {
      views: 29,
      replies: 2,
      quotations: 2,
    },
  },
  {
    id: 'rfq-002',
    title: 'Mango Product to Distribution',
    buyer: 'Seller Food Chain',
    description:
      'I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements and expected turnaround.',
    status: 'Open',
    expiresOn: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    metrics: {
      views: 29,
      replies: 2,
      quotations: 2,
    },
  },
  {
    id: 'rfq-003',
    title: 'Apple Product to Distribution',
    buyer: 'Seller Food Chain',
    description:
      'I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements and expected turnaround.',
    status: 'Invited',
    expiresOn: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    metrics: {
      views: 29,
      replies: 2,
      quotations: 2,
    },
  },
];

const statusOptions: FilterOption<'all' | RfqStatus>[] = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'Open' },
  { label: 'Draft', value: 'draft' },
  { label: 'Pending', value: 'pending' },
  { label: 'Awarded', value: 'awarded' },
  { label: 'Expired', value: 'expired' },
];

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Sort By', value: 'Sort By' },
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

const formatCountLabel = (count: number) => {
  const suffix =
    count === 1
      ? 'New Request for Quotation Found for You'
      : 'New Request for Quotation Found for You';
  return ` ${suffix} `;
};

const ActiveRfq = ({
  rfqs: propRfqs,
  showCreateButton = true,
}: ActiveRfqProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RfqStatus>('all');
  const [sortBy, setSortBy] = useState<SortKey>('NEW_TO_OLD');
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);

  // Get seller ID from cookies
  useEffect(() => {
    const sellerId = Cookies.get('userId');
    if (sellerId) {
      setCurrentSeller(sellerId);
    }
  }, []);

  // Calculate pagination values
  const from = currentPage * pageSize;

  // Build query input
  const queryInput = useMemo(() => {
    if (!currentSeller) {
      return null;
    }
    const input: any = {
      typeName: null,
      status: 'Raised', // Always pass 'Raised' as per requirements
      sort: sortBy === 'Sort By' ? 'NEW_TO_OLD' : sortBy,
      size: pageSize,
      sellerId: currentSeller,
      search: searchTerm || null,
      from: from,
      createdAt: {
        lte: null,
        gte: null,
      },
    };
    return input;
  }, [currentSeller, sortBy, searchTerm, pageSize, from]);

  // Fetch RFQs from GraphQL
  const { data, loading, error } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
    skip: !currentSeller || !queryInput,
  });

  // Map GraphQL data to RfqItem format
  const graphqlRfqs = useMemo(() => {
    if (!data?.getCombinedRFQs) {
      console.log('No getCombinedRFQs in data');
      return [];
    }
    
    // Log the entire response structure
    console.log('=== Full GraphQL Response ===');
    console.log('Full data object:', data);
    console.log('getCombinedRFQs:', data.getCombinedRFQs);
    console.log('Items:', data.getCombinedRFQs.items);
    console.log('Items type:', typeof data.getCombinedRFQs.items);
    console.log('Is Array:', Array.isArray(data.getCombinedRFQs.items));
    
    if (!data.getCombinedRFQs.items) {
      console.log('No items in response');
      return [];
    }
    
    const items = data.getCombinedRFQs.items;
    // Ensure items is an array
    if (!Array.isArray(items)) {
      console.log('Items is not an array:', items);
      return [];
    }
    
    // Log for debugging - show full first item structure
    if (items.length > 0) {
      const firstItem = items[0];
      console.log('=== First Item Analysis ===');
      console.log('First Item:', firstItem);
      console.log('First Item Type:', typeof firstItem);
      console.log('First Item Constructor:', firstItem?.constructor?.name);
      console.log('First Item Keys:', Object.keys(firstItem || {}));
      console.log('First Item Stringified:', JSON.stringify(firstItem, null, 2));
      
      // Try to access properties directly
      if (firstItem) {
        console.log('Direct property access:');
        console.log('  id:', firstItem.id);
        console.log('  productName:', firstItem.productName);
        console.log('  buyerName:', firstItem.buyerName);
        console.log('  status:', firstItem.status);
      }
    }
    
    const mappedItems = mapGraphQLRfqsToRfqItems(items);
    
    // Log mapped result
    if (mappedItems.length > 0) {
      console.log('=== Mapped RFQs ===');
      console.log('Mapped Count:', mappedItems.length);
      console.log('First Mapped Item:', mappedItems[0]);
    } else {
      console.log('No items were mapped');
    }
    
    return mappedItems;
  }, [data]);

  // Get total count from API
  const totalItems = data?.getCombinedRFQs?.total || 0;

  // Use prop rfqs if explicitly provided, otherwise use GraphQL data
  const rfqs = propRfqs !== undefined ? propRfqs : graphqlRfqs;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, sortBy, searchTerm]);

  const hasRfqData = rfqs.length > 0;
  const noResults = !loading && rfqs.length === 0;

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value as 'all' | RfqStatus);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>
              {formatCountLabel(totalItems || rfqs.length)}
            </h3>
          </div>
        </header>

        <RfqToolbar
          styles={styles}
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          statusValue={statusFilter}
          onStatusChange={handleStatusChange}
          statusOptions={statusOptions}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
        />

        {!currentSeller && !propRfqs && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>Please log in to view RFQs</h2>
          </div>
        )}

        {error && !propRfqs && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>
              Error loading RFQs: {error.message}
            </h2>
          </div>
        )}

        {loading && !propRfqs && currentSeller && (
          <div className={styles.emptyResult}>
            <Spinner show={loading}>
              <div>Loading RFQs...</div>
            </Spinner>
          </div>
        )}

        {!loading && !error && noResults && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No active RFQs Found</h2>
          </div>
        )}

        {!loading && hasRfqData && !noResults && (
          <>
            <div className={styles.rfqGrid}>
              {rfqs.map((rfq) => (
                <RfqCard key={rfq.id} rfq={rfq} styles={styles} />
              ))}
            </div>
            {!propRfqs && totalItems > pageSize && (
              <CustomPaginationSeller
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default ActiveRfq;

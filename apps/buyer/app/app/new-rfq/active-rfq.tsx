'use client';

import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import Cookies from 'js-cookie';
import styles from './active-rfq.module.css';
import { EmptyState } from 'apps/buyer/components/new-rfq/empty-rfq';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/buyer/components/new-rfq/rfq-toolbar';
import { RfqCard } from 'apps/buyer/components/new-rfq/rfq-card';
import { RfqItem, RfqStatus } from 'apps/buyer/components/new-rfq/types';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import { CustomPagination, CenteredLoader } from 'apps/buyer/components';

/**
 * Maps GraphQL RFQ response to RfqItem format
 * Handles all three RFQ types: SellerRFQ, PpdrRFQ, and TransxRFQ
 */
const mapGraphQLRFQToRfqItem = (rfq: any): RfqItem => {
  // Get title from productName or show N/A
  const title = rfq?.productName || 'N/A';
  
  // Get buyer name or show N/A
  const buyer = rfq?.buyerName || 'N/A';
  
  // Create description from detailRequirements only (quantity will be separate)
  const description = rfq?.detailRequirements?.trim() || 'N/A';
  
  // Format quantity separately
  let formattedQuantity: string | undefined;
  const quantity = rfq?.quantity;
  if (quantity !== undefined && quantity !== null && quantity !== '') {
    const quantityStr = String(quantity).trim();
    if (quantityStr) {
      formattedQuantity = rfq?.unit 
        ? `${quantityStr} ${rfq.unit}`
        : quantityStr;
    }
  }

  // Determine RFQ type: openRFQ = true means Open RFQ, false means Invited RFQ
  const rfqType: 'open' | 'invited' = rfq?.openRFQ === true ? 'open' : 'invited';
  
  // Calculate metrics
  const quoteSenderIds = rfq?.quoteSenderIds;
  const metrics = {
    views: 0, // Not available in GraphQL response
    replies: Array.isArray(quoteSenderIds) ? quoteSenderIds.length : 0,
    quotations: rfq?.currentBids || 0,
    applied: Array.isArray(quoteSenderIds) ? quoteSenderIds.length : 0,
  };

  // Get createdAt - SellerRFQ doesn't have it, use updatedAt as fallback
  const createdAt = rfq?.createdAt || rfq?.updatedAt || new Date().toISOString();

  // Determine status based on expiry date
  let status: RfqStatus = 'active';
  const expiryDate = rfq?.expiryDate;
  if (expiryDate) {
    try {
      const now = new Date();
      const expiry = new Date(expiryDate);
      if (!isNaN(expiry.getTime())) {
        // If expiry date is in the past, mark as expired
        status = expiry < now ? 'expired' : 'active';
      }
    } catch (e) {
      // Invalid date, keep as active
      status = 'active';
    }
  }

  return {
    id: rfq?.id || '',
    title,
    buyer,
    description,
    quantity: formattedQuantity,
    status,
    expiresOn: expiryDate || undefined,
    createdAt,
    metrics,
    rfqType,
    pendingActions: rfq?.currentBids || 0,
  };
};

type SortKey = 'Sort By' | 'desc' | 'asc';
type RfqTypeFilter = 'all' | 'open' | 'invited';

interface ActiveRfqProps {
  rfqs?: RfqItem[];
  showCreateButton?: boolean;
}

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

const rfqTypeOptions: FilterOption<RfqTypeFilter>[] = [
  { label: 'All RFQs', value: 'all' },
  { label: 'Open RFQs', value: 'open' },
  { label: 'Invited RFQs', value: 'invited' },
];

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Sort By', value: 'Sort By' },
  { label: 'Oldest To Latest', value: 'desc' },
  { label: 'Latest To Oldest', value: 'asc' },
];

const formatCountLabel = (count: number) => {
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'RFQ' : 'RFQs';
  return `${padded} ${suffix} Found`;
};

const ActiveRfq = ({
  rfqs: initialRfqs,
  showCreateButton = true,
}: ActiveRfqProps) => {
  const [buyerId, setBuyerId] = useState<string>('');
  const [rfqs, setRfqs] = useState<RfqItem[]>(initialRfqs || []);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0); // 0-based for CustomPagination
  const [pageSize] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [rfqTypeFilter, setRfqTypeFilter] = useState<RfqTypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('Sort By');

  const { fetchRFQs } = useGetAllRFQs();

  // Get buyerId from cookies on mount
  useEffect(() => {
    const userId = Cookies.get('userId') || '';
    setBuyerId(userId);
  }, []);

  // Fetch RFQs when filters, pagination, or buyerId changes
  useEffect(() => {
    if (!buyerId) return;

    const loadRFQs = async () => {
      setLoading(true);
      try {
        const graphQLSort = mapSortToGraphQL(sortBy);
        
        // Always fetch active RFQs (Raised, Open status) - we filter by type on client side
        const input = {
          buyerId,
          createdFor: ['Seller', 'PPD', 'Transx'],
          sort: graphQLSort,
          status: ['Raised', 'Open'], // Only fetch active RFQs
          size: pageSize,
          from: currentPage * pageSize + 1, // GraphQL uses 1-based indexing, currentPage is 0-based
        };

        const response = await fetchRFQs(input);
        
        if (response && response.success && response.items && Array.isArray(response.items)) {
          const mappedItems: RfqItem[] = response.items.map((item: any) => 
            mapGraphQLRFQToRfqItem(item)
          );
          setRfqs(mappedItems);
          setTotalCount(response.total || 0);
        } else {
          setRfqs([]);
          setTotalCount(0);
        }
      } catch (error) {
        setRfqs([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    };

    loadRFQs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buyerId, sortBy, currentPage, pageSize]);

  // Client-side filtering by RFQ type and search
  const filteredRfqs = useMemo(() => {
    let result = [...rfqs];

    // Filter by RFQ type (open/invited)
    if (rfqTypeFilter !== 'all') {
      result = result.filter((rfq) => rfq.rfqType === rfqTypeFilter);
    }

    // Filter by search term
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (normalizedSearch) {
      result = result.filter((rfq) => {
        const haystack =
          `${rfq.title} ${rfq.buyer} ${rfq.description}`.toLowerCase();
        return haystack.includes(normalizedSearch);
      });
    }

    return result;
  }, [rfqs, rfqTypeFilter, searchTerm]);

  // Reset to page 0 when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [rfqTypeFilter, sortBy]);

  // Function to handle page change (0-based)
  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const hasRfqData = rfqs.length > 0;
  const noResults = !loading && hasRfqData && filteredRfqs.length === 0;

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleRfqTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setRfqTypeFilter(event.target.value as RfqTypeFilter);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handleCreateRequirement = () => {
    window.location.href = '/app/new-rfq/create-rfq';
  };

  return (
    <section className={styles.container}>
      {loading && rfqs.length === 0 ? (
        <div className={styles.inner}>
          <CenteredLoader />
        </div>
      ) : hasRfqData ? (
        <div className={styles.inner}>
          <header className={styles.header}>
            <div>
              <h3 className={styles.pageTitle}>
                {formatCountLabel(filteredRfqs.length)}
              </h3>
            </div>
          </header>

          <RfqToolbar
            styles={styles}
            searchValue={searchTerm}
            onSearchChange={handleSearchChange}
            statusValue={rfqTypeFilter}
            onStatusChange={handleRfqTypeChange}
            statusOptions={rfqTypeOptions}
            sortValue={sortBy}
            onSortChange={handleSortChange}
            sortOptions={sortOptions}
            actionButton={
              showCreateButton
                ? {
                    label: 'Post New Requirement',
                    onClick: handleCreateRequirement,
                    variant: 'primary',
                    icon: <PlusIcon />,
                    manualclass: 'main-active-button',
                  }
                : undefined
            }
          />

          {noResults && (
            <div className={styles.emptyResult}>
              <h2 className={styles.emptyResultTitle}>
                {rfqTypeFilter === 'all' 
                  ? 'No RFQs Found' 
                  : rfqTypeFilter === 'open' 
                  ? 'No Open RFQs Found' 
                  : 'No Invited RFQs Found'}
              </h2>
            </div>
          )}

          {hasRfqData && !noResults && (
            <>
              <div className={styles.rfqGrid}>
                {filteredRfqs.map((rfq) => (
                  <div
                    key={rfq.id}
                    className={rfq.status === 'expired' ? styles.rfqCardExpired : ''}
                  >
                    <RfqCard rfq={rfq} styles={styles} />
                  </div>
                ))}
              </div>
              
              {/* Pagination Controls */}
              {filteredRfqs.length > 0 && totalCount > pageSize && (
                <div style={{ marginTop: '2rem', padding: '1rem' }}>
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
      ) : (
        <>
          <EmptyState
            onCreate={handleCreateRequirement}
            onBrowse={() => {
              window.location.href = '/app/products';
            }}
            styles={styles}
          />
        </>
      )}
    </section>
  );
};

const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export default ActiveRfq;

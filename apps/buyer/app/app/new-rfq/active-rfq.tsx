'use client';

import { ChangeEvent, useEffect, useState } from 'react';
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

const mapGraphQLRFQToRfqItem = (rfq: any): RfqItem => {
  // Get title from productName or show N/A
  const title = rfq?.productName || rfq?.title || 'N/A';

  // Get buyer name or show N/A
  const buyer = rfq?.buyerName || 'N/A';

  // Create description from detailRequirements only (quantity will be separate)
  const description = rfq?.detailRequirements?.trim() || rfq?.additionalNotes?.trim() || 'N/A';

  // Format quantity separately

  // Determine RFQ type: openRFQ = true means Open RFQ, false means Invited RFQ
  const rfqType: 'open' | 'invited' =
    rfq?.openRFQ === true ? 'open' : 'invited';
  let rfqStatus = rfq?.status || '';

  // Calculate metrics

  rfqStatus = rfq?.status;
  const metrics = {
    views: rfq?.totalView || 0, // Not available in GraphQL response
    replies: rfq?.currentBids || 0,
    quotations: rfq?.totalNewQuote || 0,
    applied: rfq?.currentBids || 0,
  };

  // Get createdAt - SellerRFQ doesn't have it, use updatedAt as fallback
  const createdAt =
    rfq?.createdAt || rfq?.updatedAt || new Date().toISOString();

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

type SortKey = 'Sort By' | 'desc' | 'asc';
type StatusFilter = 'all' | 'Raised' | 'Ongoing' | 'Cancelled' | 'Accepted';

interface ActiveRfqProps {
  rfqs?: RfqItem[];
  showCreateButton?: boolean;
}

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

// Map UI status filter to API status value
const mapStatusToAPI = (status: StatusFilter): string[] => {
  if (status === 'all') {
    // Pass all statuses when 'all' is selected
    return ['Raised', 'Ongoing_Discussion', 'Cancelled', 'Accepted'];
  }
  // Map UI status to API status values
  const statusMap: Record<string, string> = {
    Raised: 'Raised',
    Ongoing: 'Ongoing_Discussion',
    Cancelled: 'Cancelled',
    Accepted: 'Accepted',
  };
  // Return array with single status value for API
  return [statusMap[status] || status];
};

const statusOptions: FilterOption<StatusFilter>[] = [
  { label: 'All ', value: 'all' },
  { label: 'Raised', value: 'Raised' },
  { label: 'Ongoing', value: 'Ongoing' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Accepted', value: 'Accepted' },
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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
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
        const apiStatus = mapStatusToAPI(statusFilter);

        // Build input with status filter
        const input: any = {
          buyerId,
          createdFor: ['Seller', 'PPD', 'Transx'],
          sort: graphQLSort,
          status: apiStatus, // Always pass status array (all statuses or single status)
          size: pageSize,
          from: currentPage * pageSize + 0, // GraphQL uses 1-based indexing, currentPage is 0-based
        };

        // Add search parameter only if user has entered a search term
        const trimmedSearch = searchTerm.trim();
        if (trimmedSearch) {
          input.search = trimmedSearch;
        } else {
          input.search = null;
        }

        const response = await fetchRFQs(input);

        if (
          response &&
          response.success &&
          response.items &&
          Array.isArray(response.items)
        ) {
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
  }, [buyerId, sortBy, currentPage, pageSize, statusFilter, searchTerm]);

  // Reset to page 0 when filters or search change
  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, sortBy, searchTerm]);

  // Function to handle page change (0-based)
  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const hasRfqData = rfqs.length > 0;
  const isSearchEmpty = !searchTerm.trim();
  const showEmptyState = !loading && !hasRfqData && isSearchEmpty;
  const showNoResults = !loading && !hasRfqData && !isSearchEmpty;

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value as StatusFilter);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handleCreateRequirement = () => {
    window.location.href = '/app/new-rfq/rfq-selection';
  };
  const handleCardClick = (id: string, typename: any) => {
    window.location.href = `/app/new-rfq/ongoing-rfq/open?id=${id}&sourcing=${typename}`;
  };
  return (
    <section className={styles.container}>
      {loading && rfqs.length === 0 ? (
        <div className={styles.inner}>
          <CenteredLoader />
        </div>
      ) : showEmptyState ? (
        <>
          <EmptyState
            onCreate={handleCreateRequirement}
            onBrowse={() => {
              window.location.href = '/app/products';
            }}
            styles={styles}
          />
        </>
      ) : (
        <div className={styles.inner}>
          <header className={styles.header}>
            <div>
              <h3 className={styles.pageTitle}>
                {formatCountLabel(totalCount)}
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

          {showNoResults && (
            <div className={styles.emptyResult}>
              <h2 className={styles.emptyResultTitle}>No RFQs Found</h2>
            </div>
          )}

          {hasRfqData && (
            <>
              <div className={styles.rfqGrid}>
                {rfqs.map((rfq) => (
                  <div
                    key={rfq.id}
                    className={
                      rfq.status === 'expired' ? styles.rfqCardExpired : ''
                    }
                  >
                    <RfqCard
                      rfq={rfq}
                      styles={styles}
                      handleCardClick={handleCardClick}
                    />
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {rfqs.length > 0 && totalCount > pageSize && (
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

'use client';

import { ChangeEvent, useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import styles from './active-rfq.module.css';
import { EmptyState } from 'apps/buyer/components/new-rfq/ui component/empty-rfq';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/buyer/components/new-rfq/common/rfq-toolbar';
import { RfqCard } from 'apps/buyer/components/new-rfq/new-rfq-card/rfq-card';
import { RfqItem, RfqStatus } from 'apps/buyer/components/new-rfq/types';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import { CustomPagination, CenteredLoader } from 'apps/buyer/components';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { NoResult } from 'apps/buyer/components/new-rfq/common/no-result';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { isPastCalendarDate } from '@wtx/helper';
import { useQuery } from '@apollo/client';

const mapGraphQLRFQToRfqItem = (rfq: any): RfqItem => {
  // Get title from productName or show N/A
  const title = rfq?.productName || rfq?.title || 'N/A';

  // Get buyer name or show N/A
  const buyer = rfq?.buyerName || 'N/A';

  // Create description from detailRequirements only (quantity will be separate)
  const description =
    rfq?.detailRequirements?.trim() || rfq?.additionalNotes?.trim() || 'N/A';

  // Format quantity separately

  // Determine RFQ type: openRFQ = true means Open RFQ, false means Invited RFQ
  const rfqType: 'open' | 'invited' =
    rfq?.openRFQ === true ? 'open' : 'invited';

  // Calculate metrics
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
  const expiryDate = rfq?.expiryDate;
  const status: RfqStatus = rfq?.status === 'Accepted' ? 'active' : 
      isPastCalendarDate(expiryDate)
        ? 'expired'
        : 'active';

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
    poId: rfq?.poId || rfq?.ppdPoId || '',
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
  { label: 'All Type ', value: 'all' },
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

const ActiveRfq = ({ rfqs: initialRfqs }: ActiveRfqProps) => {
  const router = useRouter();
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

  const {
    data,
    refetch: getprofile,
  } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });
  const buyerData = data?.getBuyer?.data;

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

  // Poll every 30 seconds to auto-refresh the quotation list
  const loadRFQsRef = useRef<() => Promise<void>>();
  useEffect(() => {
    if (!buyerId) return;
    loadRFQsRef.current = async () => {
      try {
        const graphQLSort = mapSortToGraphQL(sortBy);
        const apiStatus = mapStatusToAPI(statusFilter);
        const input: any = {
          buyerId,
          createdFor: ['Seller', 'PPD', 'Transx'],
          sort: graphQLSort,
          status: apiStatus,
          size: pageSize,
          from: currentPage * pageSize,
        };
        const trimmedSearch = searchTerm.trim();
        input.search = trimmedSearch || null;
        const response = await fetchRFQs(input);
        if (response && response.success && Array.isArray(response.items)) {
          setRfqs(response.items.map((item: any) => mapGraphQLRFQToRfqItem(item)));
          setTotalCount(response.total || 0);
        }
      } catch {
        // silently ignore polling errors to avoid disrupting the UI
      }
    };
  }, [buyerId, sortBy, statusFilter, pageSize, currentPage, searchTerm, fetchRFQs]);

  useEffect(() => {
    if (!buyerId) return;
    const intervalId = setInterval(() => {
      loadRFQsRef.current?.();
    }, 30000);
    return () => clearInterval(intervalId);
  }, [buyerId]);

  // Reset to page 0 when filters or search change
  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, sortBy, searchTerm]);

  // Function to handle page change (0-based)
  const handlePageChange = useCallback((selectedPage: number) => {
    setCurrentPage(selectedPage);
  }, []);

  const hasRfqData = rfqs.length > 0;
  // Track if user has interacted with search or filters
  const hasUserInteracted = searchTerm.trim() !== '' || statusFilter !== 'all';
  // Show empty state only when no interaction and list is empty (and not loading)
  const showEmptyState = !loading && !hasRfqData && !hasUserInteracted;
  // Show no results when user has interacted and list is empty (and not loading)
  const showNoResults = !loading && !hasRfqData && hasUserInteracted;
  // Show loading only when actually loading and no data
  const showLoading = loading && !hasRfqData;

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  }, []);

  const handleStatusChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value as StatusFilter);
  }, []);

  const handleSortChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  }, []);

  const handleCreateRequirement = useCallback(() => {
    router.push('/app/new-rfq/rfq-selection');
  }, [router]);

  const handleCardClick = useCallback((id: string, typename: any, type: 'open' | 'invited') => {
    router.push(`/app/new-rfq/ongoing-rfq/open?id=${id}&sourcing=${typename}&type=${type}`);
  }, [router]);
  const handlerfqclick = useCallback((rfqId: string, typename: any, type: 'open' | 'invited', rfqStatus?: string, poId?: string) => {
    const extra = rfqStatus ? `&rfqStatus=${encodeURIComponent(rfqStatus)}&poId=${encodeURIComponent(poId || '')}` : '';
    router.push(`/app/new-rfq/detail?rfqId=${rfqId}&typename=${encodeURIComponent(typename || '')}&type=${type}${extra}`);
  }, [router]);

  const handleBrowse = useCallback(() => {
    router.push('/search-page');
  }, [router]);
  // Render loading state
  if (showLoading) {
    return (
      <section className={styles.container}>
        <div className={styles.inner}>
          <CenteredLoader />
        </div>
      </section>
    );
  }

  // Render empty state (no user interaction)
  if (showEmptyState) {
    return (
      <section className={styles.container}>
        <TopHeader
          title="0 RFQs found"
          backoption={false}
        />
        <div>
          <EmptyState
            onCreate={handleCreateRequirement}
            onBrowse={handleBrowse}
            buyerData={buyerData}
          />
        </div>
      </section>
    );
  }


  // Render main content (with toolbar, results, or no results)
  return (
    <section className={styles.container}>
      <TopHeader
        title="Request for Quotation"
        count={totalCount}
        backoption={false}
      />
      <div className={styles.inner}>
        <RfqToolbar
          placeholder="Search by RFQ ID or Name"
          searchValue={searchTerm}
          showStatusFilter={true}
          showSortFilter={true}
          onSearchChange={handleSearchChange}
          statusValue={statusFilter}
          onStatusChange={handleStatusChange}
          statusOptions={statusOptions}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
          actionButton={true}
          buyerData={buyerData}
        />

        {showNoResults && (
          <NoResult title="No RFQs Found" />
        )}

        {hasRfqData && (
          <>
            <div className={styles.rfqGrid}>
              {rfqs.map((rfq) => (
                <div key={rfq.id}>
                  <RfqCard 
                    rfq={rfq} 
                    handleCardClick={handleCardClick}
                    handlerfqclick={handlerfqclick}
                    responsiveMode="new-rfq"
                    hideNoExpiryBadge={rfq.rfqStatus === 'Accepted'}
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
    </section>
  );
};

export default ActiveRfq;

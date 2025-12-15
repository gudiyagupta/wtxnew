'use client';

import { ChangeEvent, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import styles from './page.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/buyer/components/new-rfq/common/rfq-toolbar';
import { PoRfqCard } from 'apps/buyer/components/po-rfq-card';
import { RfqItem, RfqStatus } from 'apps/buyer/components/new-rfq/types';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import { CustomPagination, CenteredLoader } from 'apps/buyer/components';
import { useRouter, useSearchParams } from 'next/navigation';
import { CONNECT_GOX_RFQ_ORDER } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';

const mapGraphQLRFQToRfqItem = (rfq: any): RfqItem => {
  // Get title from productName or show N/A
  const title = rfq?.productName || rfq?.title || 'N/A';

  // Get buyer name or show N/A
  const buyer = rfq?.buyerName || 'N/A';

  // Create description from detailRequirements only (quantity will be separate)
  const description = rfq?.detailRequirements?.trim() || rfq?.additionalNotes?.trim() || 'N/A';

  // Determine RFQ type: openRFQ = true means Open RFQ, false means Invited RFQ
  const rfqType: 'open' | 'invited' =
    rfq?.openRFQ === true ? 'open' : 'invited';
  let rfqStatus = rfq?.status || '';

  // Calculate metrics
  rfqStatus = rfq?.status;
  const metrics = {
    views: rfq?.totalView || 0,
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
    // Pass Raised and Ongoing for go-subpo page
    return ['Raised', 'Ongoing_Discussion'];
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

export default function GoSubpoPage() {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState<string>('');
  const [rfqs, setRfqs] = useState<RfqItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0); // 0-based for CustomPagination
  const [pageSize] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [connectLoading, setConnectLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('Sort By');
  const searchParams = useSearchParams();
  const { fetchRFQs } = useGetAllRFQs();
  const [connectOrderToRFQ] = useMutation(CONNECT_GOX_RFQ_ORDER);

  // Get buyerId from cookies on mount
  useEffect(() => {
    const userId = Cookies.get('userId') || '';
    setBuyerId(userId);
  }, []);
  const ppdpoid = searchParams.get('ppdPoId');
  // Fetch RFQs when filters, pagination, or buyerId changes
  useEffect(() => {
    if (!buyerId) return;

    const loadRFQs = async () => {
      setLoading(true);
      try {
        const graphQLSort = mapSortToGraphQL(sortBy);
        const apiStatus = mapStatusToAPI(statusFilter);

        // Build input with status filter - always filter by Transx
        const input: any = {
          buyerId,
          createdFor: ['Transx'], // Always filter by Transx
          sort: graphQLSort,
          status: apiStatus,
          size: pageSize,
          from: currentPage * pageSize + 0,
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
  const showNoResults = !loading && !hasRfqData;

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
    window.location.href = `/app/new-rfq/create-gox-rfq?ppdPoId=${ppdpoid}`;
    router.push('/app/new-rfq/rfq-selection');
  };

  const handleCardClick = (id: string, typename: any) => {
    router.push(`/app/new-rfq/ongoing-rfq/open?id=${id}&sourcing=${typename}`);
  };

  // Handle connect button click
  const handleConnect = async (rfqId: string) => {
  
    if (!ppdpoid) {
      toast.error('Order ID is missing');
      return;
    }

    setConnectLoading(true);
    try {
      const { data: mutationData } = await connectOrderToRFQ({
        variables: {
          input: {
            ppdPoId: ppdpoid,
            rfqId: rfqId,
          },
        },
      });

      if (mutationData?.connectOrderToRFQ?.success) {
        toast.success(
          mutationData.connectOrderToRFQ.message || 'RFQ connected successfully'
        );
        // Refetch RFQs after connection
        if (buyerId) {
          const graphQLSort = mapSortToGraphQL(sortBy);
          const apiStatus = mapStatusToAPI(statusFilter);
          const input: any = {
            buyerId,
            createdFor: ['Transx'],
            sort: graphQLSort,
            status: apiStatus,
            size: pageSize,
            from: currentPage * pageSize + 0,
          };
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
          }
        }
      } else {
        toast.error(
          mutationData?.connectOrderToRFQ?.message || 'Failed to connect RFQ'
        );
      }
    } catch (error: any) {
      console.error('Error connecting RFQ:', error);
      toast.error(error.message || 'Failed to connect RFQ');
    } finally {
      setConnectLoading(false);
    }
  };

  return (
    <section className={styles.container}>
      {loading && rfqs.length === 0 ? (
        <div className={styles.inner}>
          <CenteredLoader />
        </div>
      ) : (
        <div className={styles.inner}>
          <header className={styles.header}>
            <div>
              <h3 className={styles.pageTitle}>
                {hasRfqData ? formatCountLabel(totalCount) : 'AI Recommendation'}
              </h3>
            </div>
            <button
              className={`${styles.actionButton} ${styles.actionButtonprimary}`}
              onClick={handleCreateRequirement}
            >
              + Create New
            </button>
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

          {showNoResults && (
            <div className={styles.emptyResult}>
              <h2 className={styles.emptyResultTitle}>No record found</h2>
            </div>
          )}

          {hasRfqData && (
            <>
              <div className={styles.rfqGrid}>
                {rfqs.map((rfq) => {
                  const sellerInfo = rfq.buyer
                    ? `For Seller ${rfq.buyer}`
                    : 'For Seller Food Chain';
                  const description =
                    rfq.description || 'I am looking for a vendor who can handle packaging work. Please find the attached document.';

                  return (
                    <PoRfqCard
                      key={rfq.id}
                      data={{
                        id: rfq.id,
                        rfqId: rfq.id,
                        title: rfq.title,
                        isActive: true,
                        sellerInfo: sellerInfo,
                        description: description,
                        status: rfq.status === 'expired' ? 'Expired' : 'Active',
                        views: rfq.metrics.views,
                        replies: rfq.metrics.replies,
                        quotations: rfq.metrics.quotations,
                        isConnected: false,
                      }}
                      onConnect={handleConnect}
                      buttonText="Connect"
                      showSellerInfo={true}
                      showConnectButton={true}
                      isLoading={connectLoading}
                    />
                  );
                })}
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
}


'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import styles from './active-rfq.module.css';
import {
  DatePresetKey,
  FilterOption,
  RfqToolbar,
} from 'apps/ppd/components/new-rfq/rfq-toolbar';
import { RfqCard } from '@wtx/shared/ui';
import { RfqItem, RfqStatus } from 'apps/ppd/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/ppd/graphql/queries/rfq';
import { GET_USER_DATA } from 'apps/ppd/graphql/queries/index';
import Cookies from 'js-cookie';
import { Spinner } from '@wtx/shared/ui';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import { KycStatus } from 'apps/ppd/utils';
import moment from 'moment';

type SortKey = 'Sort By' | 'NEW_TO_OLD' | 'OLD_TO_NEW';
type AmountFilterKey = 'all' | '0-1000' | '1000-5000' | '5000-10000' | '10000+';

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
  // Normalize status to match RfqStatus type based on typename
  const normalizeStatus = (
    status: string | undefined,
    typename?: string
  ): RfqStatus => {
    // Use typename as primary source for determining status
    if (typename) {
      const normalizedTypeName = typename.toLowerCase();
      if (normalizedTypeName === 'invitedrfq') {
        return 'Invited';
      }
      if (normalizedTypeName === 'openrfq') {
        return 'Open';
      }
    }

    // Fallback to status field if typename is not available
    if (!status) {
      return 'Open';
    }

    const normalized = status.toLowerCase();

    // Map "Raised" status to "Open" (Raised RFQs are open for quotes)
    if (normalized === 'raised') {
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
    description: String(
      item?.detailRequirements || item?.additionalNotes || ''
    ),
    status: normalizeStatus(item?.status, item?.typename),
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views: Number(item?.currentBids) || 0,
      replies: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
      quotations: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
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
}

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Sort By', value: 'Sort By' },
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

const amountOptions: FilterOption<AmountFilterKey>[] = [
  { label: 'Overall Expected Amount', value: 'all' },
  { label: '$0 - $1,000', value: '0-1000' },
  { label: '$1,000 - $5,000', value: '1000-5000' },
  { label: '$5,000 - $10,000', value: '5000-10000' },
  { label: '$10,000+', value: '10000+' },
];

const formatCountLabel = (count: number) => {
  if (count === 0) {
    return 'New Request for Quotation Found for You';
  }
  return `${count} New Request${
    count === 1 ? '' : 's'
  } for Quotation Found for You`;
};

const ActiveRfq = ({ rfqs: propRfqs }: ActiveRfqProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('NEW_TO_OLD');
  const [postedOn, setPostedOn] = useState<DatePresetKey>('all');
  const [customPostedRange, setCustomPostedRange] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({
    startDate: null,
    endDate: null,
  });
  const [amountFilter, setAmountFilter] = useState<AmountFilterKey>('all');
  const [currentPPD, setCurrentPPD] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);

  // Get PPD ID from cookies
  useEffect(() => {
    const ppdId = Cookies.get('userId');
    if (ppdId) {
      setCurrentPPD(ppdId);
    }
  }, []);

  // Calculate pagination values
  const from = currentPage * pageSize;

  // Build query input
  const queryInput = useMemo(() => {
    if (!currentPPD) {
      return null;
    }
    const input: any = {
      status: 'Raised', // Mandatory status
      sort: sortBy === 'Sort By' ? 'NEW_TO_OLD' : sortBy,
      size: pageSize,
      ppdId: currentPPD,
      from: from,
    };

    // Add search key if search term exists
    if (searchTerm && searchTerm.trim() !== '') {
      input.search = searchTerm.trim();
    }

    if (
      postedOn !== 'all' &&
      customPostedRange.startDate &&
      customPostedRange.endDate
    ) {
      input.postedTime = {
        gte: moment(customPostedRange.startDate).startOf('day').toISOString(),
        lte: moment(customPostedRange.endDate).endOf('day').toISOString(),
      };
    }

    if (amountFilter !== 'all') {
      const amountRangeMap: Record<
        AmountFilterKey,
        { gte?: number; lte?: number }
      > = {
        all: {},
        '0-1000': { gte: 0, lte: 1000 },
        '1000-5000': { gte: 1000, lte: 5000 },
        '5000-10000': { gte: 5000, lte: 10000 },
        '10000+': { gte: 10000 },
      };
      const amountRange = amountRangeMap[amountFilter];
      input.overallEstimatedAmount = {
        gte: amountRange.gte ?? null,
        lte: amountRange.lte ?? null,
      };
    }

    return input;
  }, [
    currentPPD,
    sortBy,
    searchTerm,
    pageSize,
    from,
    postedOn,
    customPostedRange,
    amountFilter,
  ]);

  // Fetch RFQs from GraphQL
  const { data, loading, error } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
  });

  // Fetch user data to determine KYB verification status
  const { data: userData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: currentPPD,
    },
    skip: !currentPPD,
  });

  const verificationStatus = userData?.getUser?.data
    ? KycStatus(userData.getUser.data.kyc?.status || '')
    : undefined;

  // Map GraphQL data to RfqItem format
  const graphqlRfqs = useMemo(() => {
    // If there's an error, return empty array
    if (error) {
      return [];
    }

    if (!data?.getCombinedRFQs?.items) {
      return [];
    }

    const items = data.getCombinedRFQs.items;
    if (!Array.isArray(items)) {
      return [];
    }

    return mapGraphQLRfqsToRfqItems(items);
  }, [data, error]);

  // Get total count from API
  const totalItems = data?.getCombinedRFQs?.total || 0;

  // Use prop rfqs if explicitly provided, otherwise use GraphQL data
  const rfqs = propRfqs !== undefined ? propRfqs : graphqlRfqs;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [
    sortBy,
    searchTerm,
    postedOn,
    amountFilter,
    customPostedRange.startDate,
    customPostedRange.endDate,
  ]);

  const hasRfqData = rfqs.length > 0;
  // Show no results if: not loading, no data, or there's an error
  const noResults = !loading && (rfqs.length === 0 || error);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePostedOnChange = (
    preset: DatePresetKey,
    range?: { startDate: Date | null; endDate: Date | null }
  ) => {
    setPostedOn(preset);
    if (range) {
      setCustomPostedRange(range);
    } else if (preset === 'all') {
      setCustomPostedRange({ startDate: null, endDate: null });
    }
  };

  const handleAmountChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setAmountFilter(event.target.value as AmountFilterKey);
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>{formatCountLabel(totalItems)}</h3>
          </div>
        </header>

        <RfqToolbar
          styles={styles}
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
          postedOnValue={postedOn}
          onPostedOnChange={handlePostedOnChange}
          customPostedOnRange={customPostedRange}
          amountValue={amountFilter}
          onAmountChange={handleAmountChange}
          amountOptions={amountOptions}
        />

        {loading && !propRfqs && (
          <div className={styles.loadingContainer}>
            <Spinner show={loading}>
              <div className={styles.loadingText}>Loading RFQs...</div>
            </Spinner>
          </div>
        )}

        {!loading && noResults && !propRfqs && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No active RFQ found</h2>
          </div>
        )}

        {!loading && hasRfqData && !noResults && (
          <>
            <div className={styles.rfqGrid}>
              {rfqs.map((rfq) => (
                <RfqCard
                  key={rfq.id}
                  rfq={rfq}
                  verificationStatus={verificationStatus}
                  onSubmitQuotation={(rfqId) => {
                    window.location.href = `/app/new-rfq-details/${rfqId}`;
                  }}
                  onMenuClick={(rfqId, e) => {
                    e.stopPropagation();
                    // TODO: Implement menu dropdown functionality
                  }}
                />
              ))}
            </div>
            {!propRfqs && totalItems > pageSize && (
              <CustomPaginationPPD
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

'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import styles from '../new-rfq/active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/seller/components/new-rfq/rfq-toolbar';
import { RfqCard } from 'apps/seller/components/new-rfq/rfq-card';
import { RfqItem, RfqStatus } from 'apps/seller/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import { mapGraphQLRfqsToRfqItems } from '../new-rfq/active-rfq';
import Cookies from 'js-cookie';
import { Spinner } from '@wtx/shared/ui';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';

type SortKey = 'Sort By' | 'NEW_TO_OLD' | 'OLD_TO_NEW';

interface OngoingRfqProps {
  rfqs?: RfqItem[];
  showCreateButton?: boolean;
}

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
      ? 'Ongoing Discussion Found for You'
      : 'Ongoing Discussions Found for You';
  return ` ${suffix} `;
};

const OngoingRfq = ({
  rfqs: propRfqs,
  showCreateButton = true,
}: OngoingRfqProps) => {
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
      status: 'Ongoing_Discussion', // Changed from 'Raised' to 'Ongoing_Discussion'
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
  });

  // Map GraphQL data to RfqItem format
  const graphqlRfqs = useMemo(() => {
    if (!data?.getCombinedRFQs) {
      return [];
    }
    
    if (!data.getCombinedRFQs.items) {
      return [];
    }
    
    const items = data.getCombinedRFQs.items;
    if (!Array.isArray(items)) {
      return [];
    }
    
    const mappedItems = mapGraphQLRfqsToRfqItems(items);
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
            <h2 className={styles.emptyResultTitle}>No Ongoing RFQs Found</h2>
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

export default OngoingRfq;


'use client';

import { ChangeEvent, useMemo, useState } from 'react';
import styles from './active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/seller/components/new-rfq/rfq-toolbar';
import { RfqCard } from 'apps/seller/components/new-rfq/rfq-card';
import { RfqItem, RfqStatus } from 'apps/seller/components/new-rfq/types';

type SortKey = 'Sort By' | 'desc' | 'asc';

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
  { label: 'oldeat To Latest', value: 'desc' },
  { label: 'Latest To Oldest', value: 'asc' },
];

const formatCountLabel = (count: number) => {
  const suffix =
    count === 1
      ? 'New Request for Quotation Found for You'
      : 'New Request for Quotation Found for You';
  return ` ${suffix} `;
};

const ActiveRfq = ({
  rfqs = defaultRfqList,
  showCreateButton = true,
}: ActiveRfqProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RfqStatus>('all');
  const [sortBy, setSortBy] = useState<SortKey>('Sort By');

  const filteredRfqs = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    let result = [...rfqs];

    if (statusFilter !== 'all') {
      result = result.filter((rfq) => rfq.status === statusFilter);
    }

    if (normalizedSearch) {
      result = result.filter((rfq) => {
        const haystack =
          `${rfq.title} ${rfq.buyer} ${rfq.description}`.toLowerCase();
        return haystack.includes(normalizedSearch);
      });
    }

    result.sort((a, b) => {
      if (sortBy === 'Sort By') {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      if (sortBy === 'desc') {
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }

      const aExpiry = a.expiresOn
        ? new Date(a.expiresOn).getTime()
        : Number.POSITIVE_INFINITY;
      const bExpiry = b.expiresOn
        ? new Date(b.expiresOn).getTime()
        : Number.POSITIVE_INFINITY;
      return aExpiry - bExpiry;
    });

    return result;
  }, [rfqs, searchTerm, statusFilter, sortBy]);

  const hasRfqData = rfqs.length > 0;
  const noResults = hasRfqData && filteredRfqs.length === 0;

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value as 'all' | RfqStatus);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  return (
    <section className={styles.container}>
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
          statusValue={statusFilter}
          onStatusChange={handleStatusChange}
          statusOptions={statusOptions}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
        />

        {noResults && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No active RFQs Found</h2>
          </div>
        )}

        {hasRfqData && !noResults && (
          <div className={styles.rfqGrid}>
            {filteredRfqs.map((rfq) => (
              <RfqCard key={rfq.id} rfq={rfq} styles={styles} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ActiveRfq;

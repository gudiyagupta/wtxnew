'use client';

import { ChangeEvent, useMemo, useState } from 'react';
import styles from '../active-rfq.module.css';
import { EmptyState } from 'apps/buyer/components/new-rfq/empty-rfq';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/buyer/components/new-rfq/rfq-toolbar';
import { RfqCard } from 'apps/buyer/components/new-rfq/rfq-card';
import { RfqItem, RfqStatus } from 'apps/buyer/components/new-rfq/types';

type SortKey = 'Sort By' | 'desc' | 'asc';

interface ActiveRfqProps {
  rfqs?: RfqItem[];
  showCreateButton?: boolean;
}

const defaultRfqList: RfqItem[] = [
  {
    id: 'rfq-001',
    title: 'Fresh Apple and Grapes Procurement',
    buyer: 'Seller Food Chain',
    description:
      'I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements and expected turnaround.',
    status: 'active',
    expiresOn: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    metrics: {
      views: 29,
      replies: 2,
      quotations: 3,
      applied: 20,
    },
    rfqType: 'open',
    pendingActions: 3,
    highlight: true,
  },
  {
    id: 'rfq-002',
    title: 'Fresh Apple and Grapes Procurement',
    buyer: 'Seller Food Chain',
    description:
      'I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements and expected turnaround.',
    status: 'active',
    expiresOn: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    metrics: {
      views: 29,
      replies: 4,
      quotations: 1,
      applied: 20,
    },
    rfqType: 'open',
  },
  {
    id: 'rfq-003',
    title: 'Fresh Apple and Grapes Procurement',
    buyer: 'Seller Food Chain',
    description:
      'I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements and expected turnaround.',
    status: 'expired',
    expiresOn: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    metrics: {
      views: 29,
      replies: 7,
      quotations: 0,
      applied: 18,
    },
    rfqType: 'open',
  },
];

const statusOptions: FilterOption<'all' | RfqStatus>[] = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'active' },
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
  const padded = count.toString().padStart(2, '0');
  const suffix = count === 1 ? 'RFQ' : 'RFQs';
  return `${padded} Ongoing ${suffix} Found`;
};

const OngoingRfq = ({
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

  const handleCreateRequirement = () => {
    window.location.href = '/app/new-rfq/create-rfq';
  };

  return (
    <section className={styles.container}>
      {hasRfqData ? (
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
              <h2 className={styles.emptyResultTitle}>No active RFQs Found</h2>
            </div>
          )}

          {hasRfqData && !noResults && (
            <div className={styles.rfqGrid}>
              {filteredRfqs.map((rfq) => (
                <RfqCard key={rfq.id} rfq={rfq} styles={styles} variant="ongoing" />
              ))}
            </div>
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

export default OngoingRfq;

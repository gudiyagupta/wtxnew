'use client';

import { useState, useMemo } from 'react';
import { FilterToolbar } from '../../../components/table-header/filter-toolbar';
import { DynamicTable, DynamicTableColumn } from '../../../components/table/dynamic-table';
import styles from './tracker-manager.module.css';
import Link from 'next/link';

interface Tracker {
  trackerId: string;
  poId: string;
  currentStatus: 'Connected' | 'Not Connected';
}

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Connected', value: 'Connected' },
  { label: 'Not Connected', value: 'Not Connected' },
];

const SORT_OPTIONS = [
  { label: 'Latest to Oldest', value: 'desc' },
  { label: 'Oldest to Latest', value: 'asc' },
];

// Mock data - replace with actual API data
const mockTrackers: Tracker[] = [
  { trackerId: 'JDI282903111', poId: '223456752ASGSV', currentStatus: 'Connected' },
  { trackerId: 'JDI282903247', poId: '223456752ASGSV', currentStatus: 'Connected' },
  { trackerId: '-', poId: '-', currentStatus: 'Not Connected' },
  { trackerId: 'JDI282903904', poId: '223456752ASGSV', currentStatus: 'Connected' },
  { trackerId: 'JDI282903315', poId: '223456752ASGSV', currentStatus: 'Connected' },
  { trackerId: 'JDI282903776', poId: '223456752ASGSV', currentStatus: 'Connected' },
];

const TrackerManagerPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('desc');
  const [trackerQuantity, setTrackerQuantity] = useState(100);

  // Mock stats - replace with actual API data
  const connectedTrackers = 50;
  const inStock = 100;
  const pendingTrackers = 147;

  const filteredAndSortedTrackers = useMemo(() => {
    let filtered = [...mockTrackers];

    // Apply search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (tracker) =>
          tracker.trackerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tracker.poId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((tracker) => tracker.currentStatus === statusFilter);
    }

    // Apply sort (for now just return as is, can add date sorting later)
    if (sortBy === 'asc') {
      filtered = [...filtered].reverse();
    }

    return filtered;
  }, [searchTerm, statusFilter, sortBy]);

  const handleQuantityChange = (delta: number) => {
    setTrackerQuantity((prev) => Math.max(1, prev + delta));
  };

  const handlePay = () => {
    // Handle payment logic
    console.log('Pay for', trackerQuantity, 'trackers');
  };

  const handleMarkAsDelivered = () => {
    // Handle mark as delivered logic
    console.log('Mark as delivered');
  };

  const handleTrackNow = () => {
    // Handle track now logic
    console.log('Track now');
  };

  const columns: DynamicTableColumn<Tracker>[] = [
    {
      key: 'trackerId',
      header: 'TRACKER ID',
      render: (row) => (
        <span className={row.trackerId === '-' ? styles.emptyValue : ''}>{row.trackerId}</span>
      ),
    },
    {
      key: 'poId',
      header: 'PO ID',
      render: (row) => (
        <span className={row.poId === '-' ? styles.emptyValue : ''}>{row.poId}</span>
      ),
    },
    {
      key: 'currentStatus',
      header: 'Current Status',
      render: (row) => (
        <span
          className={`${styles.statusBadge} ${
            row.currentStatus === 'Connected' ? styles.statusConnected : styles.statusNotConnected
          }`}
        >
          {row.currentStatus}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className={styles.actionCell}>
          {row.currentStatus === 'Connected' && row.trackerId !== '-' ? (
            <Link href={`/app/active-order/track-order/${row.trackerId}`} className={styles.trackLink}>
              Track Order
            </Link>
          ) : (
            <span className={styles.noAction}>-</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        {/* Active Tracker Order Banner */}
        <div className={styles.orderBanner}>
          <div className={styles.bannerContent}>
            <div className={styles.bannerLeft}>
              <span className={styles.bannerLabel}>Active Tracker Order</span>
              <span className={styles.orderId}>HDJK3739434</span>
              <span className={styles.trackerCount}>100 Trackers</span>
              <span className={styles.shippedBadge}>Shipped</span>
            </div>
            <div className={styles.bannerActions}>
              <button className={styles.markDeliveredBtn} onClick={handleMarkAsDelivered}>
                Mark as Delivered
              </button>
              <button className={styles.trackNowBtn} onClick={handleTrackNow}>
                Track Now
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards and Buy Section */}
        <div className={styles.summarySection}>
          <div className={styles.summaryCards}>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{connectedTrackers}</div>
              <div className={styles.cardLabel}>Connected Trackers</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{inStock}</div>
              <div className={styles.cardLabel}>In Stock</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{pendingTrackers}</div>
              <div className={styles.cardLabel}>Pending Trackers</div>
            </div>
          </div>
          <div className={styles.buySection}>
            <div className={styles.buySectionTitle}>Buy Trackers</div>
            <div className={styles.quantityControl}>
              <button
                className={styles.quantityBtn}
                onClick={() => handleQuantityChange(-1)}
                disabled={trackerQuantity <= 1}
              >
                -
              </button>
              <span className={styles.quantityValue}>{trackerQuantity}</span>
              <button className={styles.quantityBtn} onClick={() => handleQuantityChange(1)}>
                +
              </button>
            </div>
            <button className={styles.payBtn} onClick={handlePay}>
              Pay
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <FilterToolbar
          searchConfig={{
            placeholder: 'Search by Order Name or ID',
            value: searchTerm,
            onChange: (value) => setSearchTerm(value),
          }}
          dropdowns={[
            {
              placeholder: 'All Status',
              value: statusFilter,
              options: STATUS_OPTIONS,
              onChange: (value) => setStatusFilter(String(value)),
              widthClassName: 'w-auto',
            },
            {
              placeholder: 'Sort By',
              value: sortBy,
              options: SORT_OPTIONS,
              onChange: (value) => setSortBy(String(value)),
              widthClassName: 'w-auto',
            },
          ]}
        />

        {/* Tracker Table */}
        <DynamicTable
          columns={columns}
          data={filteredAndSortedTrackers}
          wrapperClassName={styles.tableWrapper}
          tableClassName={styles.table}
          emptyState={
            <tr className={styles.emptyRow}>
              <td colSpan={columns.length} className={styles.emptyCell}>
                No trackers found
              </td>
            </tr>
          }
        />
      </div>
    </section>
  );
};

export default TrackerManagerPage;


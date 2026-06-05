'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { motion, AnimatePresence } from 'framer-motion';
import { zeroResultsVariants } from 'apps/buyer/utils/motionVariants';

import { GET_TRANSACTIONS } from '../../../graphql/queries';
import CustomPagination from 'apps/buyer/components/pagination/CustomPagination';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_TRANSACTION_HISTORY_FILTER,
  BUYER_TRANSACTION_HISTORY_VIEW_DETAIL,
  BUYER_TRANSACTION_HISTORY_VIEWLIST,
} from 'apps/buyer/constants/mix_panel_constant';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import FilterToolbar from 'apps/buyer/components/table-header/filter-toolbar';
import DynamicTable, {
  DynamicTableColumn,
} from 'apps/buyer/components/table/dynamic-table';
import dynamicTableStyles from 'apps/buyer/components/table/dynamic-table.module.css';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import type { SortDirection } from 'apps/buyer/components/table/dynamic-table';

const TransactionList = () => {
  const [listTransactions, setListTransactions] = useState([]);
  const [hasFetched, setHasFetched] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const pageSize = 10;
  const [selectFilter, setSelectFilter] = useState<any>('');
  const [searchId, setSearchId] = useState<string>('');
  const debouncedSearchId = useDebounce(searchId, 2000); // 2 second debounce
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Build sortBy parameter for API
  const sortBy = useMemo(() => {
    if (!sortColumn || !sortDirection) return null;
    return `${sortColumn}:${sortDirection}`;
  }, [sortColumn, sortDirection]);

  // Build query variables with proper null handling
  const queryVariables = useMemo(() => {
    return {
      searchId: debouncedSearchId.trim() || null,
      sortBy: sortBy || null,
      transactionStatus: selectFilter || null,
      skip: currentPage * pageSize,
      limit: pageSize,
    };
  }, [debouncedSearchId, sortBy, selectFilter, currentPage, pageSize]);

  const { data, loading } = useQuery(GET_TRANSACTIONS, {
    variables: queryVariables,
    fetchPolicy: 'network-only',
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
  });

  const getData = data?.getTransactions?.items;
  const totalCount = data?.getTransactions?.pagination?.totalCount || 0;

  useEffect(() => {
    if (getData) {
      setListTransactions(getData);
      trackMixpanelEvent(BUYER_TRANSACTION_HISTORY_VIEWLIST);
    }
  }, [getData]);

  // Reset pagination when search, filter, or sort changes
  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedSearchId, selectFilter, sortColumn, sortDirection]);

  const handleSort = useCallback((columnKey: string, direction: SortDirection) => {
    setSortColumn(direction ? columnKey : '');
    setSortDirection(direction);
  }, []);

  const handlePageChange = useCallback((selectedPage: number) => {
    setCurrentPage(selectedPage);
  }, []);

  const getTransactionStatus = (value: any) => {
    switch (value) {
      case 'INITIATED':
        return { name: 'Initiated', className: 'status_open' };
      case 'PENDING':
        return { name: 'pending', className: 'status_open' };
      case 'FAILED':
        return { name: 'Failed', className: 'status_open' };
      case 'REJECTED':
        return { name: 'Rejected', className: 'status_open' };
      case 'CANCELLED':
        return { name: 'Cancelled', className: 'status_open' };
      case 'IN_ESCROW':
        return { name: 'In Escrow', className: 'status_pickup' };
      case 'PROCESSING':
        return { name: 'Processing', className: 'status_transnit' };
      case 'PAID':
        return { name: 'Paid', className: 'badge bg-success' };
      case 'REFUNDED':
        return { name: 'Refunded', className: 'status_pickup' };
      default:
        return;
    }
  };

  const handleViewTransaction = useCallback((transaction: any) => {
    window.location.href = `/app/transactions/${transaction?.id}`;
    trackMixpanelEvent(BUYER_TRANSACTION_HISTORY_VIEW_DETAIL, {
      transactionId: transaction?.id,
    });
  }, []);

  const resolveStatusTone = useCallback((status?: string) => {
    switch (status) {
      case 'PAID':
        return 'success';
      case 'FAILED':
      case 'REJECTED':
      case 'CANCELLED':
        return 'danger';
      case 'INITIATED':
      case 'PENDING':
        return 'warning';
      default:
        return 'info';
    }
  }, []);

  const columns = useMemo<DynamicTableColumn<any>[]>(() => {
    return [
      {
        key: 'orderId',
        header: 'PO ID',
        cellClassName: 'w-20',
        mobileLabel: 'PO ID',
      },
      {
        key: 'amount',
        header: 'Amount',
        render: (row) => formatDecimalPrice(row?.amount),
        mobileLabel: 'Total Amount',
      },
      {
        key: 'currency',
        header: 'Currency',
        render: (row) => row?.currency || 'USD',
        hideOnMobile: true,
      },
      {
        key: 'paymentStatus',
        header: 'Payment Status',
        mobileLabel: 'Status',
        render: (row) => {
          const statusName =
            getTransactionStatus(row?.transactionStatus)?.name || '';
          const tone = resolveStatusTone(row?.transactionStatus);
          const toneClass =
            dynamicTableStyles[`statusPill_${tone}`] ?? '';
          return (
            <span
              className={[
                dynamicTableStyles.statusPill,
                toneClass,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {statusName}
            </span>
          );
        },
      },
      {
        key: 'createdAt',
        header: 'Created On',
        render: (row) => moment(row?.createdAt)?.format('lll'),
        mobileLabel: 'Created At',
        sortable: true,
      },
      {
        key: 'action',
        header: 'Action',
        align: 'center',
        hideOnMobile: true,
        render: (row) => (
          <button
            type="button"
            className={dynamicTableStyles.viewButton}
            onClick={() => handleViewTransaction(row)}
          >
            View
          </button>
        ),
      },
    ];
  }, [handleViewTransaction, resolveStatusTone]);

  const skeletonBase: React.CSSProperties = {
    display: 'inline-block',
    background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
    backgroundSize: '800px 100%',
    animation: 'buyerTxShimmer 1.4s ease-in-out infinite',
    borderRadius: 6,
  };
  const skeletonBone = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
    ...skeletonBase, width: w, height: h, ...extra,
  });

  const skeletonRows = (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <tr key={i} style={{ opacity: 1 - i * 0.12 }}>
          <td><span style={skeletonBone('80px', '13px')} /></td>
          <td><span style={skeletonBone('70px', '13px')} /></td>
          <td><span style={skeletonBone('40px', '13px')} /></td>
          <td><span style={skeletonBone('64px', '22px', { borderRadius: 999 })} /></td>
          <td><span style={skeletonBone('100px', '13px')} /></td>
          <td style={{ textAlign: 'center' }}><span style={skeletonBone('50px', '30px', { borderRadius: 8 })} /></td>
        </tr>
      ))}
    </>
  );

  const emptyState = !hasFetched ? skeletonRows : (
    <motion.tr
      className="text-center"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.0, 0.0, 0.2, 1] }}
    >
      <td colSpan={columns.length}>
        <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.6rem', opacity: 0.3 }}>📋</span>
          <p style={{ margin: 0, fontWeight: 600, color: '#4b5563', fontSize: '0.9375rem' }}>No Transactions Available</p>
          <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.875rem' }}>Transactions will appear here once orders are placed.</p>
        </div>
      </td>
    </motion.tr>
  );

  return (
    <>
      <style>{`
        @keyframes buyerTxShimmer {
          0%   { background-position: -800px 0; }
          100% { background-position:  800px 0; }
        }
        .transaction-search-input::placeholder {
          color: #393939 !important;
        }
        .transaction-search-form {
          width: 40% !important;
          flex-grow: 0 !important;
          max-width: 40% !important;
        }
        .transaction-filter-toolbar {
          justify-content: space-between !important;
        }
        .transaction-filter-toolbar .filter-toolbar__dropdown {
          margin-left: auto !important;
        }
        @media (max-width: 767.98px) {
          .transaction-search-form {
            width: 100% !important;
            max-width: 100% !important;
            flex: 1 1 100% !important;
          }
          .transaction-filter-toolbar .filter-toolbar__dropdown {
            margin-left: 0 !important;
            width: 100% !important;
          }
        }
      `}</style>
      <div className="row mb-5 mt-10 mt-md-5 align-items-center">
        <div className="col-12 col-md-12 mb-3 mb-md-0">
          <h3 className="text-center text-md-start border-bottom border-gray-300 pb-2">Transactions</h3>
        </div>
        <div className="col-12 col-md-12 mt-4">
          <FilterToolbar
            className="transaction-filter-toolbar"
            searchConfig={{
              placeholder: 'Search by PO ID',
              value: searchId,
              className: 'transaction-search-form',
              inputClassName: 'transaction-search-input',
              onChange: (value) => {
                setSearchId(value);
              },
              onSubmit: (value) => {
                setSearchId(value);
              },
            }}
            dropdowns={[
              {
                id: 'transaction-status-filter',
                placeholder: 'All',
                value: selectFilter,
                widthClassName: 'w-100 w-md-auto',
                options: [
                  { label: 'Initiated', value: 'INITIATED' },
                  { label: 'In Escrow', value: 'IN_ESCROW' },
                  { label: 'Processing', value: 'PROCESSING' },
                  { label: 'Paid', value: 'PAID' },
                  { label: 'Refunded', value: 'REFUNDED' },
                  { label: 'Failed', value: 'FAILED' },
                ],
                onChange: (value) => {
                  const nextValue = typeof value === 'string' ? value : '';
                  setSelectFilter(nextValue);
                  trackMixpanelEvent(BUYER_TRANSACTION_HISTORY_FILTER, {
                    filterKeyword: nextValue,
                  });
                },
              },
            
            ]}           
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!loading && hasFetched && (
          <motion.div
            key={`tx-count-${totalCount}`}
            className="mb-4"
            style={{ fontSize: '16px', color: '#393939', fontWeight: 400 }}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {totalCount === 1
              ? '1 record found'
              : `${totalCount || 0} records found`}
          </motion.div>
        )}
      </AnimatePresence>

      <DynamicTable
        columns={columns}
        data={listTransactions ?? []}
        emptyState={emptyState}
        onRowClick={handleViewTransaction}
        rowKey={(row: any) => row?.id ?? row?.orderId ?? ''}
        loading={loading && hasFetched}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={handleSort}
      />

      {totalCount > pageSize && (
        <div className="mt-4">
          <CustomPagination
            totalItems={totalCount}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </>
  );
};

export default TransactionList;

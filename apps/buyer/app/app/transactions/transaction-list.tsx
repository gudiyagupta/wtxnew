'use client';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';

import { GET_TRANSACTIONS } from '../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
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

const TransactionList = () => {
  const [listTransactions, setListTransactions] = useState([]);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [selectFilter, setSelectFilter] = useState<any>('');

  const { data, loading } = useQuery(GET_TRANSACTIONS, {
    variables: selectFilter.length
      ? {
          transactionStatus: selectFilter,
        }
      : {},
  });

  const getData = data?.getTransactions?.items;

  useEffect(() => {
    if (getData) {
      setListTransactions(getData);
      trackMixpanelEvent(BUYER_TRANSACTION_HISTORY_VIEWLIST);
    }
  }, [getData]);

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
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = listTransactions?.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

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

  const emptyState = (
    <tr className="text-center py-3">
      <td colSpan={columns.length}>
        <h3 className="m-0 text-muted py-4">
          <i className="fa fa-warning me-2" />
          No Transactions Available
        </h3>
      </td>
    </tr>
  );

  return (
    <>
      <Spinner show={loading}>
        <>
          <div className="row mb-5 mt-10 mt-md-5 align-items-center">
            <div className="col-12 col-md-12 mb-3 mb-md-0">
              <h3 className="text-center text-md-start">Transactions</h3>
            </div>
            <div className="col-12 col-md-12">
              <FilterToolbar
                className="justify-content-md-end"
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


          {!loading && (
            <div className="mb-2" style={{ fontSize: '14px', color: '#6c757d' }}>
              {listTransactions?.length === 1
                ? '1 record found'
                : `${listTransactions?.length || 0} records found`}
            </div>
          )}

          {loading ? (
            <h2>Loading...</h2>
          ) : (
            <DynamicTable
              columns={columns}
              data={currentItems ?? []}
              emptyState={emptyState}
              onRowClick={handleViewTransaction}
              rowKey={(row: any) => row?.id ?? row?.orderId ?? ''}
            />
          )}
        </>
        <PaginatedItems
          itemsPerPage={itemsPerPage}
          items={listTransactions}
          setItemOffset={setItemOffset}
        />
      </Spinner>
    </>
  );
};

export default TransactionList;

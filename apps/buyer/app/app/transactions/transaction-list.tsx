'use client';
import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';

import { GET_TRANSACTIONS } from '../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from '../rfq/accepted-action-needed';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_TRANSACTION_HISTORY_FILTER,
  BUYER_TRANSACTION_HISTORY_VIEW_DETAIL,
  BUYER_TRANSACTION_HISTORY_VIEWLIST,
} from 'apps/buyer/constants/mix_panel_constant';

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

  return (
    <>
      <Spinner show={loading}>
        <>
          <div className="row mb-5 mt-5">
            <div className="col-6">
              <h2>Transaction History</h2>
            </div>
            <div className="col-6">
              <select
                className="form-select w-50 ms-auto"
                value={selectFilter}
                onChange={(e) => {
                  setSelectFilter(e.target.value);
                  trackMixpanelEvent(BUYER_TRANSACTION_HISTORY_FILTER, {
                    filterKeyword: e.target.value,
                  });
                }}
              >
                <option value="">All</option>
                <option value="INITIATED">Initiated</option>
                <option value="IN_ESCROW"> In Escrow</option>
                <option value="PROCESSING">Processing</option>
                <option value="PAID">Paid</option>
                <option value="REFUNDED">Refunded</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>

          {loading ? (
            <h2>Loading...</h2>
          ) : (
            <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
              <thead>
                <tr>
                  <th scope="col">PO ID</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Currency</th>
                  <th scope="col">Payment Status</th>
                  <th scope="col">Created On</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              {currentItems?.length !== 0 ? (
                <tbody>
                  {currentItems?.map((listTransaction: any, i: number) => {
                    return (
                      <tr key={i}>
                        <td className="w-20">{listTransaction.orderId}</td>
                        <td>{formatDecimalPrice(listTransaction?.amount)}</td>
                        <td>{listTransaction?.currency || 'USD'}</td>
                        <td>
                          {
                            getTransactionStatus(
                              listTransaction?.transactionStatus
                            )?.name
                          }
                        </td>
                        <td>
                          {moment(listTransaction?.createdAt)?.format('lll')}
                        </td>
                        <td
                          className="link_button view-link cursor-pointer"
                          onClick={() => {
                            window.location.href = `/app/transactions/${listTransaction?.id}`;
                            trackMixpanelEvent(
                              BUYER_TRANSACTION_HISTORY_VIEW_DETAIL,
                              {
                                transactionId: listTransaction?.id,
                              }
                            );
                            // GTI
                            // routerr.push(`/app/orders/${product?.id}`);
                          }}
                        >
                          View
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              ) : (
                <tr className="text-center py-3">
                  <td colSpan={9}>
                    <h3 className="m-0 text-muted py-4">
                      <i className="fa fa-warning me-2" />
                      No Transactions Available
                    </h3>
                  </td>
                </tr>
              )}
            </table>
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

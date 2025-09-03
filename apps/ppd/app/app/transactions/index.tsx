'use client';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';

// Static imports
import { GET_TRANSACTION_DATA } from 'apps/ppd/graphql/queries';
import PaymentStatus from '../../../components/modal/payment-status';
import transactionData from '../../../data/transactions.json';
import PaginatedItems from 'apps/ppd/components/pagination/pagination';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_TRANSACTION_HISTORY_FILTER,
  PPD_TRANSACTION_HISTORY_VIEW_DETAIL,
  PPD_TRANSACTION_HISTORY_VIEWLIST,
} from 'apps/ppd/constants/mix_panel_constant';

const RFQ = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectValue, setSelectValue] = useState<string>('');
  const [poId, setPoId] = useState<string>('');
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10);

  const { data } = useQuery(GET_TRANSACTION_DATA, {
    variables: selectValue.length
      ? {
          transactionStatus: selectValue,
        }
      : {},
  });
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data?.getTransactions?.items?.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  useEffect(() => {
    trackMixpanelEvent(PPD_TRANSACTION_HISTORY_VIEWLIST);
  }, []);
  return (
    <div className="table-tabs rounded poContainer">
      <div className="mt-5 p-4">
        <div className="row">
          <div className="col-6">
            <h3>Transactions</h3>
          </div>
          <div className="col-6">
            <select
              className="form-select w-100 w-md-50  ms-auto"
              onChange={(e: any) => {
                setSelectValue(e.target.value);
                trackMixpanelEvent(PPD_TRANSACTION_HISTORY_FILTER, {
                  value: e.target.value,
                });
              }}
              value={selectValue}
            >
              <option value="">All</option>
              <option value="INITIATED">Initiated</option>
              <option value="IN_ESCROW"> In Escrow</option>
              <option value="PROCESSING">Processing</option>
              <option value="PAID">Paid</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>

        <div className="card-body mt-8">
          <div className="table-responsive">
            <table className="table table-centered text-nowrap table-borderless mb-0 ">
              <thead className="transaction-table-head">
                <tr>
                  {transactionData?.tableColumn?.map(
                    (column: any, index: number) => (
                      <th key={index}>
                        <span>{column?.name}</span>
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {currentItems?.length ? (
                  currentItems?.map((transaction: any, index: number) => (
                    <tr key={index}>
                      <td>
                        {transaction?.orderId}
                        {/* {transaction?.id_Type === 'Seller' ? (
                            <p className="ps-3 transaction-type">
                              {transaction?.id_Type}
                            </p>
                          ) : (
                            <Link
                              href={`app/order-history/logistics?id=${transaction?.id}?status=delivered+%28logistics%29`}
                            >
                              <p className="ps-3 transaction-type">
                                {transaction?.id_Type}
                              </p>
                            </Link>
                          )} */}
                      </td>

                      <td>$ {transaction?.amount}</td>
                      <td>{transaction?.currency || 'USD'}</td>
                      {/* <td>{transaction?.type}</td> */}
                      <td>
                        <span
                          className="clickable"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPoId(transaction?.orderId);
                            // setOpen(true);
                          }}
                        >
                          {transaction?.transactionStatus}
                        </span>
                      </td>
                      <td>
                        {moment(transaction?.createdAt).format('MM/DD/YYYY')}
                      </td>
                      <td
                        className="link_button view-link cursor-pointer"
                        onClick={() => {
                          window.location.href = `/app/transactions/${transaction?.id}`;
                          trackMixpanelEvent(
                            PPD_TRANSACTION_HISTORY_VIEW_DETAIL,
                            {
                              id: transaction?.id,
                            }
                          );
                          // GTI
                          // routerr.push(`/app/orders/${product?.id}`);
                        }}
                      >
                        View
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center">
                      <h3 className="m-0 text-muted py-4">
                        <i className="fa fa-warning me-2"></i>No Transactions
                        Available
                      </h3>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className=" border-top d-md-flex justify-content-center align-items-center px-6 pt-3">
          <PaginatedItems
            itemsPerPage={itemsPerPage}
            items={data?.getTransactions?.items}
            setItemOffset={setItemOffset}
          />
        </div>
        {open ? (
          <PaymentStatus poId={poId} onClose={() => setOpen(false)} />
        ) : (
          ''
        )}
      </div>
    </div>
  );
};

export default RFQ;

'use client';
import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';

// Static imports
import { GET_TRANSACTION_DATA } from 'apps/ppd/graphql/queries';
import PaymentStatus from '../../../components/modal/payment-status';
import transactionData from '../../../data/transactions.json';

const RFQ = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectValue, setSelectValue] = useState<string>('');
  const [poId, setPoId] = useState<string>('');

  const { data } = useQuery(GET_TRANSACTION_DATA, {
    variables: selectValue.length
      ? {
          transactionStatus: selectValue,
        }
      : {},
  });

  return (
    <div className="table-tabs rounded poContainer">
      <div className="mt-5 p-4">
        <div className="row">
          <div className="col-6">
            <h3>Transactions</h3>
          </div>
          <div className="col-6">
            <select
              className="form-select w-50 ms-auto"
              onChange={(e: any) => setSelectValue(e.target.value)}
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
                {data?.getTransactions?.items?.length ? (
                  data?.getTransactions?.items?.map(
                    (transaction: any, index: number) => (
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
                        <td>{transaction?.currency}</td>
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
                          {moment(transaction?.createdAt).format('MM-DD-YYYY')}
                        </td>
                      </tr>
                    )
                  )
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

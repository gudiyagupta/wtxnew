'use client';
import React, { useState } from 'react';
// Static imports
import PaymentStatus from '../../../components/modal/payment-status';
import transactionData from '../../../data/transactions.json';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import {  GET_TRANSACTION_DATA } from 'apps/ppd/graphql/queries';
import moment from 'moment';

const RFQ = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectValue, setSelectValue] = useState<string>('All');
  const [poId, setPoId] = useState<string>('');

  const { data } = useQuery(GET_TRANSACTION_DATA);

  console.log('transactionData',data)
  const filteredResults =
    selectValue === 'All'
      ? transactionData.data
      : transactionData.data.filter((item: any) => item.type === selectValue);

  return (
    <div className="table-tabs rounded poContainer">
      <div className="mt-5 p-4">
        <h3>Transactions</h3>
        {/* <select
          className="form-select cm-custom-select rounded w-15 mt-4"
          aria-label="Transaction type"
          onChange={(e: any) => setSelectValue(e.target.value)}
          value={selectValue}
        >
          <option value="All">All</option>
          <option value="Debit">Debit</option>
          <option value="Credit">Credit</option>
        </select> */}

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
                {data?.getTransactions?.items?.length ? data?.getTransactions?.items?.map((transaction: any, index: number) => (
                 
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
                            setOpen(true);
                            setPoId(transaction?.orderId);
                          }}
                        >
                          {transaction?.transactionStatus}
                        </span>
                      </td>
                      <td>{moment(transaction?.createdAt).format("MM-DD-YYYY")}</td>
                    </tr>
                 
                )) : <tr><td colSpan={4}>No transaction found</td></tr>}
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

'use client';
import React, { useState } from 'react';
// Static imports
import PaymentStatus from '../../../components/modal/payment-status';
import transactionData from '../../../data/transactions.json';
import Link from 'next/link';

const RFQ = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectValue, setSelectValue] = useState<string>('All');
  const [poId, setPoId] = useState<string>('');

  console.log(selectValue);

  const filteredResults =
    selectValue === 'All'
      ? transactionData.data
      : transactionData.data.filter((item: any) => item.type === selectValue);

  return (
    <div className="table-tabs rounded poContainer">
      <div className="mt-5 p-4">
        <h3>Transactions</h3>
        <select
          className="form-select cm-custom-select rounded w-15 mt-4"
          aria-label="Transaction type"
          onChange={(e: any) => setSelectValue(e.target.value)}
          value={selectValue}
        >
          <option value="All">All</option>
          <option value="Debit">Debit</option>
          <option value="Credit">Credit</option>
        </select>

        <div className="card-body mt-8">
          <div className="table-responsive">
            <table className="table table-centered text-nowrap table-borderless mb-0 ">
              <thead className="transaction-table-head">
                <tr>
                  {transactionData?.tableColumn?.map((column: any) => (
                    <th key={column?.name}>
                      <span>{column?.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((transaction: any, index: number) => (
                  <>
                    <tr key={index}>
                      <td>
                        <div className="d-flex">
                          {transaction?.po_id}
                          {transaction?.id_Type === 'Seller' ? (
                            <p className="ps-3 transaction-type">
                              {transaction?.id_Type}
                            </p>
                          ) : (
                            <Link href="app/order-history/logistics?status=delivered+%28logistics%29">
                              <p className="ps-3 transaction-type">
                                {transaction?.id_Type}
                              </p>
                            </Link>
                          )}
                        </div>
                      </td>

                      <td>{transaction?.amount}</td>
                      <td>{transaction?.currency}</td>
                      <td>{transaction?.type}</td>
                      <td>
                        {/* <p className='mb-0' onClick={() => setOpen(true)}>
                        {transaction?.payment_status}
                      </p> */}

                        <span
                          className="clickable"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevents the click event from bubbling up to the parent elements
                            setOpen(true);
                            setPoId(transaction?.po_id); // Assuming you have a state variable for po_id
                          }}
                        >
                          {transaction?.payment_status}
                        </span>
                      </td>
                      <td>{transaction?.createdOn}</td>
                    </tr>
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {open ? <PaymentStatus poId={poId} onClose={() => setOpen(false)} /> : ''}
      </div>
    </div>
  );
};

export default RFQ;

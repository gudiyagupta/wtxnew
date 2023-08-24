/* eslint-disable */
"use client"

import Header from 'apps/admin/components/header/header';
import Layout from 'apps/admin/components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Link from 'next/link';
import rows from "../../public/data/Table/return.json";
import styles from './page.module.css';


export interface ReturnRefundProps { }

export function ReturnRefund(props: ReturnRefundProps) {
  const column = ['Request ID', 'Request Type', 'Order Date', 'Order Amount', 'Discount Amount', 'Request Status'];
  const options = ["Resolved", "Pending", "Rejected"]
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Return/Refund' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Orders' />
              {/* card body */}
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-light">
                      <tr>
                        {column.map((column) => (
                          <th key={column}>
                            {column}
                          </th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {
                        rows.map((row) => (
                          <>
                            <tr>
                              <td><a href="#" className="text-reset">{row.Request_ID}</a></td>
                              <td><a href="#" className="text-reset">{row.Request_Type}</a></td>
                              <td>{row.Order_Date}</td>
                              <td>{row.Order_Amount}</td>
                              <td>{row.Discount_Amount}</td>
                              <td><span className={row.statusClass}>{row.Request_Status}</span></td>
                            </tr>
                          </>

                        ))

                      }
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing 1 to 8 of 12 entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li className="page-item disabled"><a className="page-link " href="#!">Previous</a></li>
                    <li className="page-item"><a className="page-link active" href="#!">1</a></li>
                    <li className="page-item"><a className="page-link" href="#!">2</a></li>
                    <li className="page-item"><a className="page-link" href="#!">3</a></li>
                    <li className="page-item"><a className="page-link" href="#!">Next</a></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default ReturnRefund;

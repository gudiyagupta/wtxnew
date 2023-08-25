/* eslint-disable */
"use client"
import Header from '../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Link from 'next/link';
import rows from "../../public/data/Table/orders.json";
import styles from './page.module.css';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import * as queries from '../../../../src/graphql/queries'
import { GraphQLQuery } from '@aws-amplify/api';


// QUERIES
export const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $limit: Int
    $from: Int
  ) {
    searchOrders(
      limit: $limit
      from: $from
    ) {
      items {
        id
        buyer {
          name
        }
        orderDate
        orderStatus
        total
        code
      }
      total
    }
  }
`;

type SearchOrdersQueryVariables = {
  limit?: number | null,
  from?: number | null,
};

type SearchOrdersQuery = {
  searchOrders?:  {
    items:  Array< {
        id: string,
        buyer?:  {
          name?: string
        } | null,
        orderDate?: string,
        orderStatus?: string
    } | null >,
    total?: number | null
  } | null,
};



export interface OrdersProps { }

export function Orders(props: OrdersProps) {

  const [orders, setOrders] = useState<any>()
  const [totalOrders, setTotalOrders] = useState<any>(0)
  let limit = 10;
  let from = 0;
  const [currentPage, setCurrentPage] = useState<number>(0)

  useEffect(() =>{
    fetchOrders()
  },[])

  useEffect(() =>{
    console.log("orders", orders)
  },[orders])

  const fetchOrders = async() =>{
    try {
      const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
        query: searchOrders,
        variables: {limit: 10, from:0}
      })
      setOrders(res.data?.searchOrders?.items)
      setTotalOrders(res.data?.searchOrders?.total)
    } catch (error) {
      console.log("error", error)
    }
  }

  const column = [ 'Order Number', 'Buyer Name', 'Status', 'Amount', 'Created At', "Action"];
  const options = ["Active", "Deactive", "On Hold"]
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Orders' />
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
                        orders && orders.map((rows:any) => (
                          <>
                            <tr key={rows.code}>
                              <td><a href="#" className="text-reset">{rows.code}</a></td>
                              <td>{rows.buyer.name}</td>
                              <td>
                                <span className={rows.statusClass}>{rows.orderStatus}</span>
                              </td>
                              <td>${rows.total}</td>
                              <td>{rows.orderDate}</td>
                              <td>
                                <div className="dropdown">
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li><Link className="dropdown-item" href={`/orders/${rows?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                  </ul>
                                </div>
                              </td>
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
                    {
                      Array.from({ length: totalOrders/limit }, (_, index) => (
                        <li className="page-item"><a className={`page-link ${currentPage === index ? "active" : ""}`} href="#!">{index+1}</a></li>
                        ))  
                      }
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

export default Orders;

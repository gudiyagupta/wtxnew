/* eslint-disable */
"use client"
import Header from '../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Link from 'next/link';
import styles from './page.module.css';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import { GraphQLQuery } from '@aws-amplify/api';
import { Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';


const searchOrders = /* GraphQL */ `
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
  searchOrders?: {
    items: Array<{
      id: string,
      buyer?: {
        name?: string
      } | null,
      orderDate?: string,
      orderStatus?: string
    } | null>,
    total?: number | null
  } | null,
};



export interface OrdersProps { }

export function Orders(props: OrdersProps) {

  const column = ['Order Number', 'Buyer Name', 'Status', 'Amount', 'Created At', "Action"];
  const options = ["Active", "Deactive", "On Hold"]

  const [orders, setOrders] = useState<any>()
  const [totalOrders, setTotalOrders] = useState<any>(0)
  const [currentPage, setCurrentPage] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);

  useEffect(() => {
    Amplify.configure(awsExports);
    fetchOrders()
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [from])

  const fetchOrders = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
        query: searchOrders,
        variables: { limit, from }
      })
      setOrders(res.data?.searchOrders?.items)
      setTotalOrders(res.data?.searchOrders?.total)
    } catch (error) {
      console.log("error", error)
    }
  }

  const prevPage = () =>{
    if(from - limit > 0){
      setFrom(from - limit)
    }else{
      setFrom(0)
    }
  }

  const nextPage = () =>{
    if(from + limit < totalOrders){
      setFrom(from + limit)
    }
  }

  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Orders Management' />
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
                        orders && orders.map((rows: any) => (
                          <>
                            <tr key={rows.code}>
                              <td><a href="#" className="text-reset">{rows.code}</a></td>
                              <td>{rows.buyer.name}</td>
                              <td>
                                <span className={rows.statusClass}>{rows.orderStatus}</span>
                              </td>
                              <td>${rows.total.toFixed(2)}</td>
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
                <span>Showing {from + 1} to {from+limit} of {totalOrders} entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                    <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalOrders ? "disabled" : ""}`}><a className="text-light">Next</a></li>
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

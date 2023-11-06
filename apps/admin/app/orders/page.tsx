/* eslint-disable */
"use client"
import { GraphQLQuery } from '@aws-amplify/api';
import TableHeader from 'apps/admin/components/table-header/table-header';
import { API, Amplify } from 'aws-amplify';
import moment from 'moment';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import awsExports from '../../../../src/aws-exports';
import Layout from '../../components/layout/layout';
import styles from './page.module.css';

// QUERIES START
const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $filter: SearchableOrderFilterInput
    $sort: [SearchableOrderSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableOrderAggregationInput]

  ) {
    searchOrders(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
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
      nextToken
    }
  }
`;
// QUERIES END
interface SearchOrdersQuery {
  searchOrders?: {
    items: Array<Orders>,
    total?: number
    nextToken:String|null,
  } | null,
};

interface Orders {
  id: string,
  buyer: {
    name: string
  },
  orderDate: string,
  orderStatus: string,
  total: number | string,
  code: string
}

interface OrderStatusBadge {
  [key: string]: {
    name: string;
    orderCSS: string;
  };
}

interface OrdersProps { }

function Orders(props: OrdersProps) {

  const column = ['Order Number', 'Buyer Name', 'Status', 'Amount', 'Created At', "Action"];
  const options = ["All", "Open", "Ready for pickup", "In transit", "Delivered", "Closed", "Cancelled"]

  const [orders, setOrders] = useState<Array<Orders>>()
  const [totalOrders, setTotalOrders] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState(null);
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchOrders()
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [from, searchParam, selectFilter]);
    
 

  const fetchOrders = async () => {
    setIsLoading(true);
    let filter = {}
    if (selectFilter) {
      if (selectFilter === "open") filter = { orderStatus: { eq: "OPEN" } }
      if (selectFilter === "ready for pickup") filter = { orderStatus: { eq: "READY_FOR_PICKUP" } }
      if (selectFilter === "in transit") filter = { orderStatus: { eq: "IN_TRANSIT" } }
      if (selectFilter === "delivered") filter = { orderStatus: { eq: "DELIVERED" } }
      if (selectFilter === "closed") filter = { orderStatus: { eq: "CLOSED" } }
      if (selectFilter === "cancelled") filter = { orderStatus: { eq: "CANCELLED" } }
    }
    if (searchParam.length !== 0) {
      filter = { code: { wildcard: `${searchParam}*` } }
    }
    if (searchParam.length !== 0 && selectFilter) {
      if (selectFilter === "open") filter = { orderStatus: { eq: "OPEN" }, code: { wildcard: `${searchParam}*` } }
      if (selectFilter === "ready for pickup") filter = { orderStatus: { eq: "READY_FOR_PICKUP" }, code: { wildcard: `${searchParam}*` } }
      if (selectFilter === " in transit") filter = { orderStatus: { eq: "IN_TRANSIT" }, code: { wildcard: `${searchParam}*` } }
      if (selectFilter === "closed") filter = { orderStatus: { eq: "CLOSED" }, code: { wildcard: `${searchParam}*` } }
      if (selectFilter === "delivered") filter = { orderStatus: { eq: "DELIVERED" }, code: { wildcard: `${searchParam}*` } }
      if (selectFilter === "cancelled") filter = { orderStatus: { eq: "CANCELLED" }, code: { wildcard: `${searchParam}*` } }
    }
    try {
      const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
        query: searchOrders,
        variables: { limit, from, filter: filter }
      })
      res.data?.searchOrders?.items.forEach((item) => {
        if (item?.orderDate) {
          item.orderDate = (moment(item?.orderDate).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setOrders(res.data?.searchOrders?.items)
      setTotalOrders(res.data?.searchOrders?.total ?? 0)
      setIsLoading(false);
    } catch (error) {
      console.log("error", error)
    }
  }
  useEffect(() => {
    getData(null)
  }, [])
  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfOrders(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  }
  const numberOfOrders = async (token: string | null) => {
    const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
      query: searchOrders,
      variables: { limit: 1000, nextToken: token,  }
    })
    return { count: res?.data?.searchOrders?.items?.length, nextToken: res?.data?.searchOrders?.nextToken };
  }

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }

  const nextPage = () => {
    if (from + limit < totalOrders) {
      setFrom(from + limit)
    }
  }

  const orderStatusBadge: OrderStatusBadge = {
    OPEN: { name: "Open", orderCSS: "badge bg-light-warning text-dark" },
    READY_FOR_PICKUP: { name: "Ready for Pick-up", orderCSS: "badge bg-gray-200 text-dark" },
    IN_TRANSIT: { name: "In-transit", orderCSS: "badge bg-gray-200 text-dark" },
    DELIVERED: { name: "Delivered", orderCSS: "badge bg-light-success text-dark" },
    RETURN_REQUESTED: { name: "Return Requested", orderCSS: "badge bg-light-info text-dark" },
    RETURN_ACCEPTED: { name: "Return Accepted", orderCSS: "badge bg-light-info text-dark" },
    RETURN_REJECTED: { name: "Return Rejected", orderCSS: "badge bg-light-info text-dark" },
    RETURNED: { name: "Returned", orderCSS: "badge bg-light-info text-dark" },
    CLOSED: { name: "Closed", orderCSS: "badge bg-light-danger text-dark" },
    CANCELLED: { name: "Cancelled", orderCSS: "badge bg-light-danger text-dark" }
  }

  return (
    <Layout>
      <div className={styles['container']}>
        {/* <Header heading='Orders Management' /> */}
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search By Order Number' onChange={(e) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)} />
              {/* card body */}
              {isLoading ?
                (
                  <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
                    <div className="spinner-border primary" role="status">
                    </div>
                  </div>
                ) :
                (<div className="card-body p-0">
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
                          orders ? orders.map((order: Orders) => (
                            <tr key={order.code}>
                              <td><a href="#" className="text-reset">{order.code}</a></td>
                              <td>{order.buyer?.name}</td>
                              <td>
                                <span className={`${orderStatusBadge[order.orderStatus].orderCSS}`}>{orderStatusBadge[order.orderStatus].name}</span>
                              </td>
                              <td>${typeof order.total === "string" ? order.total : order.total.toFixed(2)}</td>
                              <td>{order.orderDate}</td>
                              <td>
                                <div className="dropdown">
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li><Link className="dropdown-item" href={`/orders/${order?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                  </ul>
                                </div>
                              </td>
                            </tr>
                          ))
                          :
                          <tr>
                          <td>No data avialable</td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                </div>)

              }
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing {from + 1} to {from + limit} of {count} entries</span>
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

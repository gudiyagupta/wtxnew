/* eslint-disable */
"use client"

import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import moment from 'moment';
import { useEffect, useState } from "react";
import orderStatusData from '../../../data/order_status.json';
import { TableHeader } from '@wtx/shared/ui';
import VerifySeller from 'apps/seller/components/verify-seller/verify-seller';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';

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
    nextToken: String | null,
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

interface OrdersProps { }

function OrderList(props: OrdersProps) {
  const router = useRouter()
  const [currentSeller, setcurrentSeller] = useState<any>(null)

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setcurrentSeller(decoded)
    }
  }, []);

  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Array<Orders>>()
  const [totalOrders, setTotalOrders] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [count, setCount] = useState<number | null>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: "desc",
    field: "createdAt"
})

  useEffect(() => {
    if (currentSeller) {
      const timer = setTimeout(()=>{
          fetchOrders(null, null)
      },250)

      return () => clearTimeout(timer)
    }
  }, [from, searchParam, selectFilter, currentSeller]);

  const sortTable = (keyName: string) => {
    const params = {
        direction: sortingParam?.field === keyName ? sortingParam?.direction === "asc" ? "desc" : "asc" : "asc",
        field: keyName
    }
    setSortingParam(params);
    fetchOrders(params, null)
}

const gotoNextPage = (index:number) => {
  setPage(index);
  fetchOrders(null, index);
}

  const fetchOrders = async (params:any, pageCount: any) => {
    setIsLoading(true);
    let filter = {}
    if (selectFilter) {
      let status: any = orderStatusData?.data.filter((data: any) => {
        let returnData = data.search_value === selectFilter && data.orderStatus
        return returnData
      })

      if (selectFilter === 'all') {
        filter = { code: { wildcard: `${searchParam}*` }, sellerId: { eq: currentSeller?.sellerId } }
      } else {
        filter = { orderStatus: { eq: status[0]?.orderStatus }, code: { wildcard: `${searchParam}*` }, sellerId: { eq: currentSeller?.sellerId } }
      }
    }

    try {
      const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
        query: searchOrders,
        variables: { limit, from: (pageCount ? pageCount-1 : page-1)*limit, filter: filter, sort: params ? params : sortingParam, }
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


  // 34 entries count
  useEffect(() => {
    if (currentSeller?.sellerId) {
      getData(null)
    }
  }, [currentSeller])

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
      variables: { limit: 1000, nextToken: token, filter: { sellerId: { eq: currentSeller?.sellerId } } }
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

  return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        {/* card */}
        <div className="card h-100 card-lg">
          <TableHeader dropdown={true} statusOptions={orderStatusData?.data[orderStatusData?.data?.length - 2].options || []} searchPlaceholder='Search By Order Number' onChange={(e:any) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)} />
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
                <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="bg-primary-subtle">
                    <tr>
                      {orderStatusData?.data[orderStatusData?.data?.length - 1].tableColumn?.map((column) => (
                       <th key={column?.name}>
                       <span>
                       {column?.name}
                       </span>
                       <span className={`${!column?.status && 'd-none'} cursor-pointer`} style={{ marginLeft: "5px"}} onClick={() => sortTable(column?.key)}>
                           <i className="fa fa-fw fa-sort"></i>
                       </span>
                   </th>))}
                    </tr>
                  </thead>
                  <>
                  </>
                  <tbody>
                    {
                    // (currentSeller?.seller?.verified && currentSeller?.seller?.active) ?
                    //  ( orders && orders?.length !== 0 ? orders!.map((order: Orders) => (
                    //     <tr key={order.code} onClick={() => router.push(`/app/order/${order?.id}`)} style={{ cursor: "pointer" }}>
                    //       <td><Link href={`/app/order/${order?.id}`} className="text-reset">{order.code}</Link></td>
                    //       <td>{order.buyer?.name}</td>
                    //       <td>
                    //         <span className=
                    //           {`${orderStatusData?.data?.find((data: any) => data?.orderStatus === order.orderStatus && data?.order_css)?.order_css}`}
                    //         >{orderStatusData?.data?.find((data: any) => data?.orderStatus === order.orderStatus && data?.order_css)?.search_value}</span>
                    //       </td>
                    //       <td>${typeof order.total === "string" ? order.total : order.total.toFixed(2)}</td>
                    //       <td>{order.orderDate}</td>
                    //     </tr>
                    //   ))
                        <tr style={{ cursor: "pointer" }}>
                          <td><Link href={`/app/order/4531523954`} className="text-reset">4531523954</Link></td>
                          <td>Test Company</td>
                          <td>Strawberry</td>
                          <td><span className="">Open</span></td>
                          <td>$90.00</td>
                          <td>4-Apr-24, 20:09</td>
                          <td><Link href="" className="btn bg-light text-dark"><i className="bi bi-eye"></i></Link></td>
                        </tr>
                      // ))
                       
                        //  :
                        // <td colSpan={7}>
                        //   <VerifySeller/>
                        // </td>
                    }
                  </tbody>
                </table>
              </div>
            </div>)
          }
          <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {count !== 0 && !isLoading && <>
              <span>Showing {((page-1) *limit) + 1} to {(page === (Math.ceil(totalOrders / limit)) ? count : page*limit)} of {count} entries</span>
                {/* { totalOrders > limit &&  */}
                <nav aria-label="Page navigation example">
                <ul className="pagination">
                <li onClick={() => page !== 1 && gotoNextPage(page-1)} className={`page-item ${page === 1 && 'disabled'} cursor-pointer`}><a className="page-link">Prev</a></li>
                {Array(Math.ceil(totalOrders / limit))?.fill(0).map((item: any, i:number) => {
                return <li onClick={() => gotoNextPage(i+1)} key={i} className={`page-item ${page === i+1 && 'active'} cursor-pointer`}><a className="page-link" >{i+1}</a></li>
               })}
                <li onClick={() => page !== Math.ceil(totalOrders / limit) && gotoNextPage(page+1)} className={`page-item ${page >=  Math.ceil(totalOrders / limit) && 'disabled'} cursor-pointer`}><a className="page-link">Next</a></li>
                </ul> 
                </nav> 
                {/* } */}
            </>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderList;
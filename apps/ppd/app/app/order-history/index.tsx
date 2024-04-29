/* eslint-disable */
'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import moment from 'moment';
import { useEffect, useState } from 'react';
import orderStatusData from '../../../data/order_status.json';
import newOrderData from '../../../data/new-order-history-data.json';
import { TableHeader } from '@wtx/shared/ui';
import VerifySeller from 'apps/ppd/components/verify-seller/verify-seller';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import viewIcon from '../../../assets/eyeIcon.png';
import Filters from 'apps/ppd/components/modal/filters';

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
    items: Array<Orders>;
    total?: number;
    nextToken: String | null;
  } | null;
}

interface Orders {
  id: string;
  buyer: {
    name: string;
  };
  orderDate: string;
  orderStatus: string;
  total: number | string;
  code: string;
}

interface OrdersProps {}

function OrderHistory(props: OrdersProps) {
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);
  const [currentSeller, setcurrentSeller] = useState<any>('');
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Array<Orders>>();
  const [totalOrders, setTotalOrders] = useState<number>(
    newOrderData?.data?.length
  );
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>('');
  //   const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [count, setCount] = useState<number | null>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  useEffect(() => {
    if (currentSeller) {
      const timer = setTimeout(() => {
        fetchOrders(null, null);
      }, 250);

      return () => clearTimeout(timer);
    }
  }, [from, searchParam, selectFilter, currentSeller]);

  const sortTable = (keyName: string) => {
    const params = {
      direction:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
      field: keyName,
    };
    setSortingParam(params);
    fetchOrders(params, null);
  };

  const gotoNextPage = (index: number) => {
    setPage(index);
    fetchOrders(null, index);
  };

  const fetchOrders = async (params: any, pageCount: any) => {
    // setIsLoading(true);
    let filter = {};
    if (selectFilter) {
      let status: any = orderStatusData?.data.filter((data: any) => {
        let returnData = data.search_value === selectFilter && data.orderStatus;
        return returnData;
      });

      if (selectFilter === 'all') {
        filter = {
          code: { wildcard: `${searchParam}*` },
          sellerId: { eq: currentSeller?.sellerId },
        };
      } else {
        filter = {
          orderStatus: { eq: status[0]?.orderStatus },
          code: { wildcard: `${searchParam}*` },
          sellerId: { eq: currentSeller?.sellerId },
        };
      }
    }

    try {
      const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
        query: searchOrders,
        variables: {
          limit,
          from: (pageCount ? pageCount - 1 : page - 1) * limit,
          filter: filter,
          sort: params ? params : sortingParam,
        },
      });
      res.data?.searchOrders?.items.forEach((item) => {
        if (item?.orderDate) {
          item.orderDate = moment(item?.orderDate)
            .local()
            .format('D-MMM-YY, HH:mm')
            .toString();
        }
      });
      setOrders(res.data?.searchOrders?.items);
      setTotalOrders(res.data?.searchOrders?.total ?? 0);
      //   setIsLoading(false);
    } catch (error) {
      console.log('error', error);
    }
  };

  // 34 entries count
  useEffect(() => {
    if (currentSeller?.sellerId) {
      getData(null);
    }
  }, [currentSeller]);

  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfOrders(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  };

  const numberOfOrders = async (token: string | null) => {
    const res = await API.graphql<GraphQLQuery<SearchOrdersQuery>>({
      query: searchOrders,
      variables: {
        limit: 1000,
        nextToken: token,
        filter: { sellerId: { eq: currentSeller?.sellerId } },
      },
    });
    return {
      count: res?.data?.searchOrders?.items?.length,
      nextToken: res?.data?.searchOrders?.nextToken,
    };
  };

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit);
    } else {
      setFrom(0);
    }
  };

  const nextPage = () => {
    if (from + limit < totalOrders) {
      setFrom(from + limit);
    }
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-xl-12 col-12 mb-5">
          {/* card */}
          <div className="card h-100 card-lg">
            <TableHeader
              statusOptions={
                orderStatusData?.data[orderStatusData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search"
              onChange={(e: any) => {
                setSearchParam(e.target.value);
              }}
              handleChange={(e: any) => setSelectFilter(e.target.value)}
              customFilter
              onFilter={() => {
                setOpen(true);
              }}
            />
            {/* card body */}
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="">
                    <tr>
                      {newOrderData?.tableColumn?.map((column: any) => (
                        <th key={column?.name}>
                          <span>{column?.name}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {newOrderData?.data.map((order: any, index: number) => (
                      <tr key={index}>
                        <td>{order.po_id}</td>
                        <td>{order.product_name}</td>
                        <td>{order.seller_name}</td>
                        <td>{order.deliver_by}</td>
                        <td>{order.price}</td>
                        <td>{order.createdAt}</td>
                        <td>{order.status}</td>
                        <td>
                          <Link
                            href={{
                              pathname: `app/order-history/${order.deliver_by?.toLowerCase()}`,
                              query: { status: order?.status?.toLowerCase() },
                            }}
                          >
                            <img
                              src={viewIcon?.src}
                              className="cursor-pointer"
                              alt="view_order"
                              height={24}
                              width={24}
                            />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              {/* {count !== 0 && !isLoading && */}

              <>
                <span>
                  Showing {(page - 1) * limit + 1} to{' '}
                  {page === Math.ceil(totalOrders / limit)
                    ? count
                    : page * limit}{' '}
                  of {count} entries
                </span>
                {/* {totalOrders > limit && ( */}
                <nav aria-label="Page navigation example">
                  <ul className="pagination">
                    <li
                      onClick={() => page !== 1 && gotoNextPage(page - 1)}
                      className={`page-item ${
                        page === 1 && 'disabled'
                      } cursor-pointer`}
                    >
                      <a className="page-link pagination-footer-order">
                        Previous
                      </a>
                    </li>
                    {/* {Array(Math.ceil(totalOrders / limit))
                      ?.fill(0)
                      .map((item: any, i: number) => {
                        return (
                          <li
                            onClick={() => gotoNextPage(i + 1)}
                            key={i}
                            className={`page-item ${
                              page === i + 1 && 'active'
                            } cursor-pointer`}
                          >
                            <a className="page-link">{i + 1}</a>
                          </li>
                        );
                      })} */}
                    <li
                      onClick={() =>
                        page !== Math.ceil(totalOrders / limit) &&
                        gotoNextPage(page + 1)
                      }
                      className={`page-item ${
                        page >= Math.ceil(totalOrders / limit) && 'disabled'
                      } cursor-pointer`}
                    >
                      <a className="page-link pagination-footer-order">Next</a>
                    </li>
                  </ul>
                </nav>
                {/* )} */}
              </>
              {/* } */}
            </div>
          </div>
        </div>

        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
}

export default OrderHistory;

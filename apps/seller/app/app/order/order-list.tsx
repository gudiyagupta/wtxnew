/* eslint-disable */
'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import moment from 'moment';
import { useEffect, useState } from 'react';
import orderStatusData from '../../../data/order_status.json';
import { TableHeader } from '@wtx/shared/ui';
import VerifySeller from 'apps/seller/components/verify-seller/verify-seller';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import { GET_ORDER_LIST } from 'apps/seller/graphql/queries/order';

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
  orderDate: string;
  orderStatus: string;
  total: number | string;
  code: string;
  orderNumber: string;
  buyerName: string;
  productname: string;
  status: string;
  amount: string;
  createdAt: string;
}

interface OrdersProps {}

function OrderList(props: OrdersProps) {
  const router = useRouter();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [keyName, setKeyName] = useState('');

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setcurrentSeller(decoded);
    }
  }, []);

  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Array<Orders>>();
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [count, setCount] = useState<number | null>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  let productInput: any = {
    sellerId: currentSeller?.userId,
    limit: limit,
    page: page,
  };
  if (selectFilter !== 'all') {
    productInput = {
      ...productInput,
      filter: {
        status: selectFilter,
      },
    };
  }

  const sortTable = (keyName: string) => {
    const params = {
      order:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
    };
    setSortingParam(params);
  };

  const { data } = useQuery(GET_ORDER_LIST, {
    variables: productInput,
  });
  
  console.log(currentSeller?.userId, "id of seller")
  const currentSellerData = data;
  console.log(currentSellerData, "order data receievdd")

  useEffect(() => {
    if (currentSellerData) {
      const timer = setTimeout(() => {
        fetchOrders(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [from, searchParam, selectFilter, currentSellerData]);

  const gotoNextPage = (index: number) => {
    setPage(index);
    fetchOrders(null, index);
  };

  const fetchOrders = async (params: any, pageCount: any) => {
    setIsLoading(true);
    try {
      if (data) {
        // console.log(data, "data in the list");
        setTotalOrders(data.getOrderListBySellerId.data.length);
        if (searchParam === '') {
          const updatedProductList = data?.getOrderListBySellerId?.data.map(
            (item: any) => {
              if (item?.createdAt) {
                return {
                  ...item,
                  createdAt: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm'),
                };
              } else {
                return item;
              }
            }
          );
          setIsLoading(false);
          setOrders(updatedProductList);
        } else {
          const filtered = data?.getOrderListBySellerId?.data.filter(
            (product: any) => {
              return product.productName
                .toLowerCase()
                .includes(searchParam.toLowerCase());
            }
          );
          setIsLoading(false);
          setOrders(filtered);
        }
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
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

  const indexOfLastItem = page * limit;
  const indexOfFirstItem = indexOfLastItem - limit;
  const currentItems = orders?.slice(indexOfFirstItem, indexOfLastItem);

  const pageNumbers = [];
  let totalPages = 0;
  if (currentItems) {
    totalPages = Math.ceil(currentItems?.length / limit ?? 0);
  }

  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  console.log()

  return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader
            dropdown={true}
            statusOptions={
              orderStatusData?.data[orderStatusData?.data?.length - 2]
                .options || []
            }
            searchPlaceholder="Search By Order Number"
            onChange={(e: any) => {
              setSearchParam(e.target.value);
            }}
            handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
          {isLoading ? (
            <div
              className="d-flex justify-content-center align-items-lg-center"
              style={{ height: '30rem' }}
            >
              <div className="spinner-border primary" role="status"></div>
            </div>
          ) : (
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="bg-primary-subtle">
                    <tr>
                      {orderStatusData?.data[
                        orderStatusData?.data?.length - 1
                      ].tableColumn?.map((column) => (
                        <th key={column?.name}>
                          <span>{column?.name}</span>
                          <span
                            className={`${
                              !column?.status && 'd-none'
                            } cursor-pointer`}
                            style={{ marginLeft: '5px' }}
                            onClick={() => {
                              setKeyName(column?.key);
                              sortTable(column?.key);
                            }}
                          >
                            <i className="fa fa-fw fa-sort"></i>
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <></>
                  <tbody>
                    {orders && orders?.length !== 0 ? (
                      orders!.map((order: Orders) => (
                        <tr
                          key={order.code}
                          onClick={() => router.push(`/app/order/${order?.id}`)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td>
                            <Link
                              href={`/app/order/${order?.id}`}
                              className="text-reset"
                            >
                              {order.orderNumber}
                            </Link>
                          </td>
                          <td>{order.buyerName}</td>
                          <td>{order.productname}</td>
                          <td>
                            <span
                              className={`${
                                orderStatusData?.data?.find(
                                  (data: any) =>
                                    data?.orderStatus === order.orderStatus &&
                                    data?.order_css
                                )?.order_css
                              }`}
                            >
                              {/* {
                                  orderStatusData?.data?.find(
                                    (data: any) =>
                                      data?.orderStatus === order.orderStatus &&
                                      data?.order_css
                                  )?.search_value
                                } */}
                              {order?.status ? order?.status : 'N/A'}
                            </span>
                          </td>
                          <td>
                            $
                            {typeof order.amount === 'string'
                              ? order.amount
                              : order.amount}
                          </td>
                          <td>{order.createdAt}</td>
                          <td>
                            <Link
                              href={`order/${order?.id}`}
                              className="btn bg-light text-dark"
                            >
                              <i className="bi bi-eye"></i>
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr className="text-center py-3">
                        <td colSpan={10}>
                          <h3 className="m-0 text-muted py-4">
                            <i className="fa fa-warning me-2" />
                            No Order Found
                          </h3>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {/* <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {count !== 0 && !isLoading && (
              <>
                <span>
                  Showing {(page - 1) * limit + 1} to{' '}
                  {page === Math.ceil(totalOrders / limit)
                    ? count
                    : page * limit}{' '}
                  of {count} entries
                </span>
                <nav aria-label="Page navigation example">
                  <ul className="pagination">
                    <li
                      onClick={() => page !== 1 && gotoNextPage(page - 1)}
                      className={`page-item ${
                        page === 1 && 'disabled'
                      } cursor-pointer`}
                    >
                      <a className="page-link">Prev</a>
                    </li>
                    {Array(Math.ceil(totalOrders / limit))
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
                      })}
                    <li
                      onClick={() =>
                        page !== Math.ceil(totalOrders / limit) &&
                        gotoNextPage(page + 1)
                      }
                      className={`page-item ${
                        page >= Math.ceil(totalOrders / limit) && 'disabled'
                      } cursor-pointer`}
                    >
                      <a className="page-link">Next</a>
                    </li>
                  </ul>
                </nav>
              </>
            )}
          
          </div> */}
          <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {!isLoading && (
              <>
                <span>
                  Showing {(page - 1) * limit + 1} to {page * limit} of {count}{' '}
                  entries
                </span>
                <nav aria-label="Page navigation">
                  <ul className="pagination">
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                      <button
                        className="page-link pagination_btn"
                        // onClick={() => handlePageChange(page - 1)}
                        onClick={() => setPage(page - 1)}
                      >
                        Previous
                      </button>
                    </li>
                    {[...Array(totalPages).keys()].map((page) => (
                      <li
                        key={page}
                        className={`page-item ${
                          page === page + 1 ? 'active' : ''
                        }`}
                      >
                        <button
                          className="page-link"
                          // onClick={() => handlePageChange(page + 1)}
                        >
                          {page + 1}
                        </button>
                      </li>
                    ))}
                    <li
                      className={`page-item pagination_btn ${
                        !orders || orders.length === 0 ? 'disabled' : ''
                      }`}
                    >
                      <button
                        className="page-link"
                        onClick={() =>
                          !orders || orders.length > 0 ? setPage(page + 1) : ''
                        }
                        // onClick={() => handlePageChange(page + 1)}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderList;

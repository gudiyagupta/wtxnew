/* eslint-disable */
'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

// static imports
import orderStatusData from '../../../data/order_status.json';
import { GET_ORDER_LIST } from 'apps/seller/graphql/queries/order';
import TableHeader from '../../../components/table-header/TableHeader';

interface buyerProps {
  name: string;
  firstName: string;
  lastName: string;
}
interface itemProps {
  farmId: string;
  id: string;
  image: string;
  name: string;
  price: string;
  quantity: string;
  unit: string;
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
  buyer: buyerProps;
  item: itemProps;
}

function OrderList() {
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
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  let productInput: any = {
    // sellerId: currentSeller?.userId,
    sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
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

  const { data, error } = useQuery(GET_ORDER_LIST, {
    variables: productInput,
  });

  const currentSellerData = data;

  useEffect(() => {
    if (currentSellerData) {
      const timer = setTimeout(() => {
        fetchOrders(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [from, searchParam, selectFilter, currentSellerData]);


  const fetchOrders = async (params: any, pageCount: any) => {
    setIsLoading(true);
    try {
      if (data) {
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

  useEffect(() => {
    if (error) {
      const networkError = error.networkError as any;
      if (networkError?.result?.errors?.[0]?.message) {
        toast.error(networkError.result.errors[0].message);
      } else {
        toast.error('An unknown error occurred.');
      }
      setIsLoading(false);
    }
  }, [error]);

  return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg py-3">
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
            <div className="card-body pt-2">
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
                              {order.id}
                            </Link>
                          </td>
                          <td>
                            {order?.buyer?.name
                              ? order?.buyer?.name
                              : order?.buyer?.firstName
                              ? `${order?.buyer?.firstName} ${order?.buyer?.lastName}`
                              : 'N/A'}
                          </td>
                          <td>{order.item.name ? order.item.name : 'N/A'}</td>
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
                              {order?.orderStatus ? order?.orderStatus : 'N/A'}
                            </span>
                          </td>
                          <td>
                            $
                            {typeof order.total === 'string'
                              ? order.total
                              : order.total}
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
        </div>
      </div>
    </div>
  );
}

export default OrderList;

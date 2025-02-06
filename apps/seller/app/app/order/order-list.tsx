/* eslint-disable */
'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

// static imports
import orderStatusData from '../../../data/order_status.json';
import { GET_ORDER_LIST } from 'apps/seller/graphql/queries/order';
import TableHeader from '../../../components/table-header/TableHeader';
import useOrder from './useOrder';
import { formatDate, removeEmptyKeys } from 'apps/seller/utils/functions';
import PaginatedItems from '../../../../seller/components/pagination/pagination';

interface buyerProps {
  name: string;
  firstName: string;
  lastName: string;
  fullName: string;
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
  total: number;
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
  const { getfilterValue } = useOrder();
  const sellerID =
    typeof window !== 'undefined'
      ? window?.localStorage?.getItem('userId')
      : null;
  const [currentSeller, setcurrentSeller] = useState<any>(sellerID);
  const [keyName, setKeyName] = useState('');

  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Array<Orders>>();
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });
  // search
  const [searchParam, setSearchParam] = useState<string>();
  const [debouncedSearchParam, setDebouncedSearchParam] = useState<string>();

  // filter for api
  const [filterValues, setFilterValues] = useState<any>({
    field: 'createdAt',
    order: 'DESCENDING',
    status: '',
  });

  // api params
  const [productInput, setProductInput] = useState<any>({
    sellerId: currentSeller,
    page: page,
    orderNumber: '',
    filter: removeEmptyKeys(filterValues),
  });

  const sortTable = (filterName: string) => {
    const params = {
      order:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
    };
    setSortingParam(params);

    setFilterValues({
      ...filterValues,
      field: filterName,
      order: filterValues?.order === 'DESCENDING' ? 'ASCENDING' : 'DESCENDING',
    });
  };

  const {
    data,
    error,
    refetch: refetchOrderList,
  } = useQuery(GET_ORDER_LIST, {
    variables: removeEmptyKeys(productInput),
    skip: !productInput.sellerId,
  });

  // fetch orderlist on change of filterValues, search
  useEffect(() => {
    setProductInput({
      ...productInput,
      orderNumber: debouncedSearchParam,
      filter: removeEmptyKeys(filterValues),
    });
  }, [filterValues, debouncedSearchParam]);

  // update filter values
  useEffect(() => {
    setFilterValues({
      ...filterValues,
      status: selectFilter !== 'all' ? getfilterValue(selectFilter) : '',
    });
  }, [selectFilter]);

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
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  const pageNumbers = [];
  let totalPages = 0;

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

  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = orders
    ? orders!.slice(indexOfFirstItem, indexOfLastItem)
    : [];

  // delay api call for search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchParam(searchParam);
    }, 1000);

    setItemOffset(0);
    return () => {
      clearTimeout(handler);
    };
  }, [searchParam]);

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
            searchType="number"
            searchPlaceholder="Search By Order Number"
            onChange={(e: any) => {
              setSearchParam(e.target.value.toString().trim());
            }}
            handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
          {isLoading ? (
            <div
              className="d-flex justify-content-center align-items-center"
              style={{ height: '30rem' }}
            >
              <div className="spinner-border primary" role="status"></div>
            </div>
          ) : (
            <div className="card-body pt-2">
              <div className="table-responsive">
                <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                  {/* table headers */}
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
                              sortTable(column.filterName);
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
                    {currentItems && currentItems?.length !== 0 ? (
                      currentItems!.map((order: Orders) => (
                        <tr
                          key={order.code}
                          // onClick={
                          //   () => {
                          //     window.location.href = `/app/order/${order?.id}`;
                          //   }
                          //   // GTI
                          //   // routerr.push(`/app/order/${order?.id}`)
                          // }
                          // style={{ cursor: 'pointer' }}
                        >
                          {/* Order Number */}
                          <td
                            className="text-reset"
                            //                             onClick={() =>
                            //                             {
                            // window.location.href=`/app/order/${order?.id}`
                            // // GTI
                            //                               // routerr.push(`/app/order/${order?.id}`)
                            //                             }
                            //                             }
                          >
                            {order.id}
                          </td>
                          {/* Buyer Name */}
                          <td>{order?.buyer?.fullName || 'N/A'}</td>
                          {/* Product Name */}
                          <td>{order.item.name ? order.item.name : 'N/A'}</td>
                          {/* Status */}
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
                              {orderStatusData?.data?.find(
                                (data: any) =>
                                  data?.orderStatus === order.orderStatus &&
                                  data?.order_css
                              )?.search_value || 'N/A'}
                            </span>
                          </td>
                          {/* Amount */}
                          <td>
                            ${order.total ? order.total.toFixed(2) : 'N/A'}
                          </td>
                          {/* Created At */}
                          <td>
                            {order?.createdAt
                              ? formatDate(order?.createdAt)
                              : 'N/A'}
                          </td>
                          {/* Action */}
                          <td>
                            <i
                              className="bi bi-eye btn bg-light text-dark"
                              onClick={
                                () =>
                                  (window.location.href = `/app/order/${order?.id}`)
                                // GTI
                                // routerr.push(`/app/order/${order?.id}`)
                              }
                            ></i>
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
          {/* pagination */}
          {currentItems && currentItems?.length > 0 && (
            <PaginatedItems
              itemsPerPage={itemsPerPage}
              items={orders}
              setItemOffset={setItemOffset}
              currentPage={itemOffset}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderList;

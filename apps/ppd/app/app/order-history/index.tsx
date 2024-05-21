/* eslint-disable */
'use client';

import { useEffect, useState } from 'react';
import orderStatusData from '../../../data/order_status.json';
import newOrderData from '../../../data/new-order-history-data.json';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import viewIcon from '../../../assets/eyeIcon.png';
import Filters from '../../../components/modal/order-history-filter';
import ExpandableContent from './expandable';
import chevronUpIcon from '../../../assets/dropup.png';
import chevronDownIcon from '../../../assets/dropdown.png';
import { useQuery } from '@apollo/client';
import { GET_ORDER_HISTORY } from '../../../../ppd/graphql/queries';
import moment from 'moment';
import toast from 'react-hot-toast';

function OrderHistory(props: any) {
  const router = useRouter();
  const [isSearch, setSearch] = useState(null);
  const [orderHistoryFilterData, setOrderHistoryFilterData] = useState({
    sort: null,
    customFromDate: null,
    customToDate: null,
    orderStatus: [],
    transportedBy: null,
    postedOn: null,
  });

  const { data, loading, error } = useQuery(GET_ORDER_HISTORY, {
    variables: {
      filter: {
        customPostedOn: {
          from: orderHistoryFilterData.customFromDate,
          to: orderHistoryFilterData.customToDate,
        },
        orderStatus: orderHistoryFilterData.orderStatus,
        postedOn: orderHistoryFilterData.postedOn,
        transportedBy: orderHistoryFilterData.transportedBy,
      },
      sort: orderHistoryFilterData.sort,
      search: isSearch,
    },
  });
  const [open, setOpen] = useState<boolean>(false);

  const [page, setPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState<number>(
    data?.getOrderHistory?.data?.length === 0
      ? 0
      : data?.getOrderHistory?.data?.length
  );

  useEffect(() => {
    if (error) {
      const networkError = error.networkError as any;
      if (networkError?.result?.errors?.[0]?.message) {
        toast.error(networkError.result.errors[0].message);
      } else {
        toast.error('An unknown error occurred.');
      }
    }
  }, [error]);

  useEffect(() => {
    setTotalOrders(data?.getOrderHistory?.data?.length);
  }, [loading]);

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
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  const toggleExpand = (index: number) => {
    const currentIndex = expandedRows.indexOf(index);
    const newExpandedRows = [...expandedRows];
    if (currentIndex === -1) {
      newExpandedRows.push(index);
    } else {
      newExpandedRows.splice(currentIndex, 1);
    }
    setExpandedRows(newExpandedRows);
  };

  const gotoNextPage = (index: number) => {
    setPage(index);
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

  function truncateText(text: string, wordCount: number) {
    const words = text.split(' ');
    if (words.length > wordCount) {
      return words.slice(0, wordCount).join(' ') + '...';
    }
    return text;
  }

  return (
    <div className="container-fluid p-5">
      <div className="row">
        <div className="col-xl-12 col-12 mb-5">
          {/* card */}
          <div className="card h-100 card-sm">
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
              setSearch={setSearch}
            />
            {/* card body */}
            <Spinner
              show={data?.getOrderHistory?.data === undefined ? true : false}
            >
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-sm table-borderless mb-0">
                    <thead className="tables-font-size">
                      <tr>
                        {newOrderData?.tableColumn?.map(
                          (column: any, index: number) => (
                            <th
                              className={`${index == 0 ? 'pe-13' : ''}`}
                              key={column?.index}
                            >
                              {column?.name}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {data?.getOrderHistory?.data?.map(
                        (order: any, index: number) => (
                          <>
                            <tr key={index} className="tables-font-size">
                              <td>{order?.ppdPo?.poId}</td>
                              <td
                                className="text-truncate"
                                data-toggle="tooltip"
                                title={order?.item?.name}
                              >
                                {truncateText(order?.item?.name, 2)}
                              </td>
                              <td>{order?.seller?.businessName}</td>
                              {order?.type === 'self' ? (
                                <td>{order.transportedBy}</td>
                              ) : (
                                <td
                                  onClick={() => toggleExpand(index)}
                                  className="order-history-link"
                                >
                                  {order?.transportedBy}
                                  <img
                                    src={
                                      expandedRows.includes(index)
                                        ? chevronUpIcon?.src
                                        : chevronDownIcon?.src
                                    }
                                    width={24}
                                    height={24}
                                    alt={
                                      expandedRows.includes(index)
                                        ? 'Collapse'
                                        : 'Expand'
                                    }
                                    className="ms-3 chevron-expand-icon"
                                    onClick={() => toggleExpand(index)}
                                  />
                                </td>
                              )}

                              <td>${order?.total}</td>
                              <td>
                                {moment(order?.createdAt).format(
                                  'MM-DD-YYYY HH:mm'
                                )}
                              </td>
                              <td>
                                {order?.orderStatus === 'READY_FOR_PICKUP'
                                  ? 'Ready for Pickup (PPD)'
                                  : order?.orderStatus === 'PROCESSING'
                                  ? 'Processing'
                                  : order?.orderStatus === 'IN_TRANSIT'
                                  ? 'In Transit (PPD)'
                                  : order?.orderStatus === 'DELIVERED'
                                  ? 'Delivered (PPD)'
                                  : order?.orderStatus}
                              </td>
                              <td>
                                <Link
                                  href={{
                                    pathname: `app/order-history/${order.type}`,
                                    query: {
                                      status: order?.orderStatus?.toLowerCase(),
                                      id: order?.id,
                                    },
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
                            {expandedRows.includes(index) && (
                              <ExpandableContent
                                content={[
                                  order?.ppdPo?.poId,
                                  `$` + order?.total,
                                  moment(order?.createdAt).format(
                                    'MM-DD-YYYY HH:mm'
                                  ),
                                  order?.orderStatus == 'READY_FOR_PICKUP'
                                    ? 'Ready for Pickup (PPD)'
                                    : order?.orderStatus === 'PROCESSING'
                                    ? 'Processing'
                                    : order?.orderStatus === 'IN_TRANSIT'
                                    ? 'In Transit (PPD)'
                                    : order?.orderStatus === 'DELIVERED'
                                    ? 'Delivered (PPD)'
                                    : order?.orderStatus,
                                ]}
                              />
                            )}
                          </>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 pt-3">
                <span>
                  Showing {(page - 1) * limit + 1} to{' '}
                  {Math.min(page * limit, totalOrders)} of {totalOrders} entries
                </span>
                <nav
                  aria-label="Page navigation example"
                  className="align-items-center"
                >
                  <ul className="pagination">
                    <li
                      onClick={prevPage}
                      className={`page-item ${page === 1 && 'disabled'}`}
                    >
                      <a className="page-link pagination-footer-order">
                        Previous
                      </a>
                    </li>
                    <li
                      onClick={nextPage}
                      className={`page-item ${
                        page * limit >= totalOrders && 'disabled'
                      }`}
                    >
                      <a className="page-link pagination-footer-order btn-sm">
                        Next
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>
            </Spinner>
          </div>
        </div>

        {open && (
          <Filters
            onClose={() => setOpen(false)}
            setOrderHistoryFilterData={setOrderHistoryFilterData}
            orderHistoryFilterData={orderHistoryFilterData}
          />
        )}
      </div>
    </div>
  );
}

export default OrderHistory;

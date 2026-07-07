/* eslint-disable */
'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import orderStatusData from '../../../data/order_status.json';
import newOrderData from '../../../data/new-order-history-data.json';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import viewIcon from '../../../assets/eyeIcon.png';
import Filters from '../../../components/modal/order-history-filter';
import ExpandableContent from './expandable';
import { useQuery } from '@apollo/client';
import { GET_ORDER_HISTORY } from '../../../../ppd/graphql/queries';
import moment from 'moment';
import PaginatedItems from 'apps/ppd/components/pagination/pagination';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_ORDER_HISTORY_FILTER_ORDER_LIST,
  PPD_ORDER_HISTORY_SEARCH_ORDER_LIST,
  PPD_ORDER_HISTORY_VIEW_ORDER_DETAIL,
  PPD_ORDER_HISTORY_VIEW_ORDER_LIST,
} from 'apps/ppd/constants/mix_panel_constant';
import {
  pageEnterVariants,
  pageChildVariants,
  listSoftenVariants,
  contentRevealVariants,
  tableRowVariants,
} from 'apps/ppd/utils/motionVariants';

function OrderHistory(props: any) {
  const router = useRouter();
  const [isSearch, setSearch] = useState(null);
  const [hasFetched, setHasFetched] = useState(false);
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);

  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10);

  const [searchParam, setSearchParam] = useState<string>('');
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  //   const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [count, setCount] = useState<number | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [page, setPage] = useState(1);

  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  const [orderHistoryFilterData, setOrderHistoryFilterData] = useState({
    sort: 'NEW_TO_OLD',
    customFromDate: null,
    customToDate: null,
    orderStatus: [],
    transportedBy: null,
    postedOn: null,
  });

  const { data, loading } = useQuery(GET_ORDER_HISTORY, {
    variables: {
      filter: {
        customPostedOn: {
          from: orderHistoryFilterData?.customFromDate,
          to: orderHistoryFilterData?.customToDate,
        },
        orderStatus: orderHistoryFilterData?.orderStatus,
        postedOn: orderHistoryFilterData?.postedOn,
        transportedBy: orderHistoryFilterData?.transportedBy,
      },
      sort: orderHistoryFilterData?.sort,
      search: isSearch,
    },
    errorPolicy: 'all',
    onCompleted: () => {
      setHasFetched(true);
    },
  });

  const [totalOrders, setTotalOrders] = useState<number>(
    data?.getOrderHistory?.data?.length === 0
      ? 0
      : data?.getOrderHistory?.data?.length
  );

  const toggleExpand = (index: number) => {
    const currentIndex = expandedRows.indexOf(index);
    const newExpandedRows = [...expandedRows];
    if (currentIndex === -1) {
      newExpandedRows?.push(index);
    } else {
      newExpandedRows?.splice(currentIndex, 1);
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
    const words = text?.split(' ');
    if (words?.length > wordCount) {
      return words?.slice(0, wordCount)?.join(' ') + '...';
    }
    return text;
  }

  useEffect(() => {
    setTotalOrders(data?.getOrderHistory?.data?.length);
  }, [loading]);

  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data?.getOrderHistory?.data?.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  useEffect(() => {
    trackMixpanelEvent(PPD_ORDER_HISTORY_VIEW_ORDER_LIST);
  }, []);

  const isSoftening = loading && (currentItems?.length ?? 0) > 0;
  return (
    <motion.div
      className="container-fluid mt-5 mb-5 bg-white"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="w-100">
        <motion.div
          className="d-flex justify-content-between align-items-center w-100"
          variants={pageChildVariants}
        >
          <div>
            <div className="tb-title">Order History</div>
          </div>

          <div className="w-100 w-sm-75">
            <TableHeader
              statusOptions={
                orderStatusData?.data[orderStatusData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search By Name,Id"
              onChange={(e: any) => {
                setSearchParam(e.target.value);
                trackMixpanelEvent(PPD_ORDER_HISTORY_SEARCH_ORDER_LIST, {
                  value: e.target.value,
                });
              }}
              handleChange={(e: any) => {
                setSelectFilter(e.target.value);
                trackMixpanelEvent(PPD_ORDER_HISTORY_FILTER_ORDER_LIST, {
                  value: e.target.value,
                });
              }}
              customFilter
              onFilter={() => {
                setOpen(true);
              }}
              setSearch={setSearch}
            />
          </div>
        </motion.div>
        <hr />

        {/* card body */}
        {/* <Spinner
              show={data?.getOrderHistory?.data === undefined ? true : false}
            > */}
        <motion.div variants={pageChildVariants}>
          <motion.div
            variants={listSoftenVariants}
            animate={isSoftening ? 'transitioning' : 'idle'}
            style={{ willChange: 'opacity' }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {loading && !hasFetched ? (
                <motion.div
                  key="order-history-loading"
                  variants={contentRevealVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
                >
                  <Spinner show={loading}>
                    <div className="card-body p-0" />
                  </Spinner>
                </motion.div>
              ) : (
                <motion.div key="order-history-content">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                <thead className="">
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
                  {currentItems?.length > 0 ? (
                    currentItems?.map((order: any, index: number) => (
                      <>
                        <motion.tr
                          key={index}
                          className="tables-font-size"
                          custom={index}
                          variants={tableRowVariants}
                          initial="hidden"
                          animate="visible"
                        >
                          <td>{order?.id}</td>
                          <td
                            className="text-truncate"
                            data-toggle="tooltip"
                            title={order?.item?.name}
                          >
                            {truncateText(order?.item?.name, 2)}
                          </td>
                          <td>{order?.buyer?.fullName}</td>
                          {/* <td>
                          {order.shipmentDetails !== null ? 'Logistics' : 'PPD'}
                        </td> */}
                          <td>${order?.total}</td>
                          <td>
                            {moment(order?.createdAt).format(
                              'MM/DD/YYYY, HH:mm'
                            )}
                          </td>
                          <td>
                            {order?.orderStatus === 'READY_FOR_PICKUP'
                              ? 'Ready for Pickup (PPD)'
                              : order?.orderStatus === 'PROCESSING'
                              ? 'Processing'
                              : order?.orderStatus === 'IN_TRANSIT'
                              ? 'In Transit (PPD)'
                              : order?.orderStatus === 'PROCESS'
                              ? 'Process'
                              : order?.orderStatus === 'DELIVERED'
                              ? 'Delivered (PPD)'
                              : order?.orderStatus}
                          </td>
                          <td>
                            <div
                              onClick={() => {
                                window.location.href = `/app/order-history/${order?.id}?ppd-poID=${order?.ppdPo?.poId}`;
                                trackMixpanelEvent(
                                  PPD_ORDER_HISTORY_VIEW_ORDER_DETAIL,
                                  {
                                    orderId: order?.id,
                                  }
                                );
                              }}
                            >
                              <img
                                src={viewIcon?.src}
                                className="cursor-pointer"
                                alt="view_order"
                                height={24}
                                width={24}
                              />
                            </div>
                          </td>
                        </motion.tr>
                        {expandedRows.includes(index) && (
                          <ExpandableContent
                            content={[
                              order?.ppdPo?.poId,
                              `$` + order?.total,
                              moment(order?.createdAt).format(
                                'MM/DD/YYYY, HH:mm'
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
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8}>No order found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
        <motion.div
          className=" border-top d-md-flex justify-content-center align-items-center px-6 pt-3"
          variants={pageChildVariants}
        >
          <PaginatedItems
            itemsPerPage={itemsPerPage}
            items={data?.getOrderHistory?.data}
            setItemOffset={setItemOffset}
            currentPage={itemOffset}
          />
        </motion.div>

        {open && (
          <Filters
            onClose={() => setOpen(false)}
            setOrderHistoryFilterData={setOrderHistoryFilterData}
            orderHistoryFilterData={orderHistoryFilterData}
          />
        )}
      </div>
    </motion.div>
  );
}

export default OrderHistory;

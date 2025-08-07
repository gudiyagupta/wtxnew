'use client';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';

// Static imports
import productListData from '../../../data/buyer-order.json';
import { GET_ORDERS } from '../../../graphql/queries';
import TableHeader from '../../../components/table-header/TableHeader';
import Filters from '../../../components/modal/buyer-order-filter';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_ADD_REVIEW,
  BUYER_ORDER_HISTORY_SEARCH_PRIMARY_ORDER_LIST,
  BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_DETAIL,
  BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_LIST,
} from 'apps/buyer/constants/mix_panel_constant';

const OrderList = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [OrderSearch, SetOrderSearch] = useState<string>('');
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const [open, setOpen] = useState(false);
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
  });
  const [SelectOrderFilter, setSelectOrderFilter] = useState<any>({
    asc: false,
    orderStatus: []
  });
  const [OrderCustomSelected, selectorderCustomSelected] = useState(false);

  useEffect(() => {
    // Fetch userid
    const userid = window.localStorage.getItem('userId') || '';
    SetOrderFilter({ ...SelectOrderFilter, buyerId: userid });
    setUserId(userid);
  }, []);
  const { data, loading } = useQuery(GET_ORDERS, {
    variables: {
      input: orderFIlter,
    },
    fetchPolicy: 'network-only',
    skip: !userId, // Skip query execution until userId is set
    onCompleted: () => {
      setsearchloading(false);
    },
  });

  const getData = data?.searchOrders?.items;
  const getOrderList = () => {
    setsearchloading(true);
    try {
      if (getData) {
        if (OrderSearch === '') {
          setsearchloading(false);
          setOrders(getData);
        } else {
          const filtered = getData?.filter((product: any) => {
            const searchTerm = OrderSearch.toLowerCase();

            const matchesName = product.item?.name
              .toLowerCase()
              .includes(searchTerm);
            const matchesSellerName =
              product?.poType === 'Seller'
                ? product?.seller?.businessName
                    .toLowerCase()
                    .includes(searchTerm)
                : product?.poType === 'Ppd'
                ? product?.ppd?.businessName.toLowerCase().includes(searchTerm)
                : '';

            const matchesPOID = product.id?.toLowerCase().includes(searchTerm);
            return matchesName || matchesSellerName || matchesPOID;
          });

          setsearchloading(false);
          setOrders(filtered);
        }
      }
    } catch (error) {
      console.log(error);
      setsearchloading(false);
    }
  };
  useEffect(() => {
    if (getData) {
      const timer = setTimeout(() => {
        getOrderList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [OrderSearch, orderFIlter, getData]);
  useEffect(() => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_LIST);
  }, []);

  const getOrderStatus = (value: any) => {
    switch (value) {
      case 'PAYMENT_INITIATED':
        return { name: 'Payment Initiated', class: 'status_open' };
      case 'PAYMENT_FAILED':
        return { name: 'Payment Failed', class: 'status_open' };
      case 'OPEN':
        return { name: 'Open', class: 'status_open' };
      case 'ON_HOLD':
        return { name: 'On Hold', class: 'status_open' };
      case 'READY_FOR_PICKUP_SELLER':
        return { name: 'Ready for pickup seller', class: 'status_pickup' };
      case 'READY_FOR_PICKUP_BUYER':
        return { name: 'Ready for pickup buyer', class: 'status_pickup' };
      case 'IN_TRANSIT_PPD':
        return { name: 'In transit ppd', class: 'status_transnit' };
      case 'IN_TRANSIT':
        return { name: 'In transit', class: 'status_transnit' };
      case 'PROCESSING':
        return { name: 'Processing', class: 'status_open' };
      case 'PROCESS':
        return { name: 'Process', class: 'status_open' };
      case 'READY_FOR_PICKUP_PPD':
        return { name: 'Ready for pickup ppd', class: 'status_pickup' };
      case 'DELIVERED':
        return { name: 'Delivered', class: 'status_delivered' };
      case 'RETURNED':
        return { name: 'Returned', class: 'status_returned' };
      case 'CANCELLED':
        return { name: 'Cancelled', class: 'status_returned' };
      default:
        return;
    }
  };
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = orders.slice(indexOfFirstItem, indexOfLastItem);
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div className="container mt-4 mb-4 bg-white">
          <div className="w-100">
            <div className="d-flex justify-content-between align-items-center w-100">
              <div>
                <div className="tb-title">Primary Orders</div>
              </div>

              <div className="w-100 w-sm-75">
                <TableHeader
                  isCalendar={false}
                  customFilter
                  statusOptions={['Filter 1']}
                  onFilter={() => {
                    setOpen(!open);
                  }}
                  searchPlaceholder="Search By name ,id"
                  SearchValue={OrderSearch}
                  onChange={(e: any) => {
                    SetOrderSearch(e.target.value);
                    trackMixpanelEvent(
                      BUYER_ORDER_HISTORY_SEARCH_PRIMARY_ORDER_LIST,
                      {
                        searchKeyword: e.target.value,
                      }
                    );
                  }}
                />
              </div>
            </div>

            <hr />

            <div className="card-body p-0 pb-4">
              <div className="table-responsive">
                <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="">
                    <tr>
                      {productListData?.data[
                        productListData?.data?.length - 1
                      ].tableColumn?.map((column: any) => (
                        <th key={column?.name} style={{ width: '5%' }}>
                          <span>{column?.name}</span>
                          <span
                            className={`${
                              !column?.status && 'd-none'
                            } cursor-pointer ml-5`}

                            // onClick={() => sortTable(column?.key)}
                          >
                            {/* <i className="fa fa-fw fa-sort"></i> */}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems?.length !== 0 ? (
                      currentItems?.map((product: any) => {
                        return (
                          <tr
                            key={product?.id}
                            // /* onClick={() => routerr.push(`/app/product/${product?.id}`)} */"
                          >
                            {/* order type */}
                            <td>
                              {product?.poType === 'Seller'
                                ? 'Sub PO'
                                : 'Main PO'}
                            </td>
                            {/* Order Raised To */}
                            <td>
                              {product?.logisticsBy === 'ThirdParty'
                                ? 'Third Party'
                                : product?.poType === 'Transx'
                                ? 'GoX'
                                : product?.poType}
                            </td>
                            {/* Business Name */}
                            <td>
                              {product?.poType === 'Seller'
                                ? product?.seller?.businessName
                                : product?.poType === 'Ppd'
                                ? product?.ppd?.businessName
                                : product?.poType === 'Transx'
                                ? product?.transx?.businessName
                                : 'N/A'}
                            </td>
                            {/* PO ID */}
                            <td>{product?.id || 'N/A'}</td>
                            {/* Product Name */}
                            <td className="text-truncate">
                              {(product?.item?.name || product?.productName) ??
                                'N/A'}
                            </td>
                            {/* Transported By */}
                            <td>
                              {product?.logisticsBy === 'ThirdParty'
                                ? 'Third Party'
                                : product?.transXOrderType === null
                                ? 'Action Needed'
                                : product?.transportedBy}
                            </td>
                            {/* Total Amount */}
                            <td> {formatDecimalPrice(product?.total)}</td>
                            {/* Created At */}
                            <td>{moment(product?.createdAt).format('lll')}</td>
                            {/* Status */}
                            <td>
                              {getOrderStatus(product?.orderStatus)?.name}
                            </td>
                            {/* Action */}
                            <td
                              className="link_button view-link cursor-pointer"
                              onClick={() => {
                                window.location.href = `/app/orders/${product?.id}?PoType=${product?.poType}`;
                                trackMixpanelEvent(
                                  BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_DETAIL,
                                  {
                                    orderId: product?.id,
                                    orderType: product?.poType,
                                  }
                                );
                                // GTI
                                // routerr.push(`/app/orders/${product?.id}`);
                              }}
                            >
                              View
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr className="text-center py-3">
                        <td colSpan={9}>
                          <h3 className="m-0 text-muted py-4">
                            <i className="fa fa-warning me-2" />
                            No Orders Available
                          </h3>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <PaginatedItems
          itemsPerPage={itemsPerPage}
          items={orders}
          setItemOffset={setItemOffset}
        />
      </Spinner>
      {open && (
        <Filters
          userId={userId}
          OrderCustomSelected={OrderCustomSelected}
          selectorderCustomSelected={selectorderCustomSelected}
          SetOrderFilter={SetOrderFilter}
          SelectOrderFilter={SelectOrderFilter}
          setSelectOrderFilter={setSelectOrderFilter}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default OrderList;

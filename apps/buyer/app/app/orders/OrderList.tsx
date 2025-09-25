'use client';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import productListData from '../../../data/buyer-order.json';
import { GET_ORDERS } from '../../../graphql/queries';
import TableHeader from '../../../components/table-header/TableHeader';
import Filters from '../../../components/modal/buyer-order-filter';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_ORDER_HISTORY_PRIMARY_ORDER_ADD_REVIEW, BUYER_ORDER_HISTORY_SEARCH_PRIMARY_ORDER_LIST, BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_DETAIL, BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_LIST } from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';
import CustomPagination from '../../../components/pagination/CustomPagination';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';

const OrderList = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState('');

  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;

  const [OrderSearch, setOrderSearch] = useState<string>('');
  const [SearchLoading, setSearchLoading] = useState<boolean>(true);
  const [open, setOpen] = useState(false);

  const [orderFilter, setOrderFilter] = useState<any>({ asc: false });
  const [SelectOrderFilter, setSelectOrderFilter] = useState<any>({
    asc: false,
    orderStatus: [],
  });
  const [OrderCustomSelected, selectOrderCustomSelected] = useState(false);

  // Debounced search value (2-second debounce)
  const debouncedSearch = useDebounce(OrderSearch, 2000);

  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    setOrderFilter({ ...SelectOrderFilter, buyerId: userid });
    setUserId(userid);
  }, []);

  // UseQuery initialized without dynamic variables to avoid auto refetch on every immediate search change
  const { data, loading, refetch } = useQuery(GET_ORDERS, {
    variables: {
      input: {
        ...orderFilter,
        limit: pageSize,
        skip: 0,
        search: null,
        asc: orderFilter.asc ?? null,
      },
    },
    fetchPolicy: 'network-only',
    skip: !userId,
    onCompleted: () => setSearchLoading(false),
  });

  // Update orders in local state whenever data changes
  useEffect(() => {
    if (data?.searchOrders?.items) {
      setOrders(data.searchOrders.items);
    }
  }, [data]);

  useEffect(() => {
    if (!loading) {
      setSearchLoading(false);
    }
  }, [loading, data]);


  // Track initial page view once
  useEffect(() => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_LIST);
  }, []);

  // Effect to fire refetch only after debounce delay; this triggers actual API calls with search params
  useEffect(() => {
    if (!userId) return; // Wait for userId before firing
    setSearchLoading(true);
    setCurrentPage(0);
    refetch({
      input: {
        ...orderFilter,
        limit: pageSize,
        skip: 0,
        search: debouncedSearch || null,
        asc: orderFilter.asc ?? null,
      },
    });
  }, [debouncedSearch, orderFilter, refetch, userId]);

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

  const totalRecords = data?.searchOrders?.pagination?.totalCount || 0;

  // Handle page changes from pagination component 
  const handlePageChange = (selected: number) => {
    if (selected === currentPage) return;
    setCurrentPage(selected);
    setSearchLoading(true);
    refetch({
      input: {
        ...orderFilter,
        limit: pageSize,
        skip: selected * pageSize,
        search: debouncedSearch || null,
        asc: orderFilter.asc ?? null,
      },
    });
  };

  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div className="container mt-4 mb-4 bg-white">
          <div className="w-100">
            <div className="d-flex justify-content-between align-items-center w-100">
              <div>
                <div className="tb-title">Primary Orders</div>
              </div>

              <div className="w-50">
                <TableHeader
                  isCalendar={false}
                  customFilter
                  statusOptions={['Filter 1']}
                  onFilter={() => setOpen(!open)}
                  searchPlaceholder="Search By name ,id"
                  SearchValue={OrderSearch}
                  onChange={(e: any) => {
                    setOrderSearch(e.target.value);
                    trackMixpanelEvent(BUYER_ORDER_HISTORY_SEARCH_PRIMARY_ORDER_LIST, {
                      searchKeyword: e.target.value,
                    });
                  }}
                />
              </div>
            </div>
            <hr />
            <div className="card-body p-0 pb-4">
              <div className="table-responsive mb-4">
                <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead>
                    <tr>
                      {productListData?.data[productListData?.data?.length - 1]?.tableColumn?.map((column: any) => (
                        <th key={column?.name} style={{ width: '5%' }}>
                          <span>{column?.name}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders?.length > 0 ? (
                      orders.map((product: any) => (
                        <tr key={product?.id}>
                          <td>{product?.poType === 'Seller' ? 'Sub PO' : 'Main PO'}</td>
                          <td>
                            {product?.logisticsBy === 'ThirdParty'
                              ? 'Third Party'
                              : product?.poType === 'Transx'
                                ? 'GoX'
                                : product?.poType}
                          </td>
                          <td>
                            {product?.poType === 'Seller'
                              ? product?.seller?.businessName
                              : product?.poType === 'Ppd'
                                ? product?.ppd?.businessName
                                : product?.poType === 'Transx'
                                  ? product?.transx?.businessName
                                  : 'N/A'}
                          </td>
                          <td>{product?.id || 'N/A'}</td>
                          <td className="text-truncate">{product?.item?.name || product?.productName || 'N/A'}</td>
                          <td>
                            {product?.logisticsBy === 'ThirdParty'
                              ? 'Third Party'
                              : product?.transXOrderType === null
                                ? 'Action Needed'
                                : product?.transportedBy}
                          </td>
                          <td>{formatDecimalPrice(product?.total)}</td>
                          <td>{moment(product?.createdAt).format('lll')}</td>
                          <td>{getOrderStatus(product?.orderStatus)?.name}</td>
                          <td
                            className="link_button view-link cursor-pointer"
                            onClick={() => {
                              window.location.href = `/app/orders/${product?.id}?PoType=${product?.poType}`;
                              trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_DETAIL, {
                                orderId: product?.id,
                                orderType: product?.poType,
                              });
                            }}
                          >
                            View
                          </td>
                        </tr>
                      ))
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
              {totalRecords > 0 && (
                <CustomPagination
                  totalItems={totalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                />
              )}
            </div>
          </div>
        </div>
      </Spinner>

      {open && (
        <Filters
          userId={userId}
          OrderCustomSelected={OrderCustomSelected}
          selectorderCustomSelected={selectOrderCustomSelected}
          SetOrderFilter={setOrderFilter}
          SelectOrderFilter={SelectOrderFilter}
          setSelectOrderFilter={setSelectOrderFilter}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default OrderList;




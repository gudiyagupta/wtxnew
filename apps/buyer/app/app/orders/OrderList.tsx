'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { GET_ORDERS } from '../../../graphql/queries';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { toast } from 'react-hot-toast';
import DynamicTable, {
  DynamicTableColumn,
} from 'apps/buyer/components/table/dynamic-table';
import dynamicTableStyles from 'apps/buyer/components/table/dynamic-table.module.css';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_ORDER_HISTORY_SEARCH_PRIMARY_ORDER_LIST, BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_DETAIL, BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_LIST } from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';
import CustomPagination from '../../../components/pagination/CustomPagination';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import FilterToolbar from 'apps/buyer/components/table-header/filter-toolbar';
import { ThisMonthDate, ThisWeekDate, isoDateToday } from 'apps/buyer/components/number-converter/utils';

type DatePresetKey = 'all' | 'today' | 'this_week' | 'this_month' | 'custom';

const STATUS_OPTIONS = [
  { label: 'Payment Initiated', value: 'PAYMENT_INITIATED' },
  { label: 'On Hold', value: 'ON_HOLD' },
  { label: 'Payment Failed', value: 'PAYMENT_FAILED' },
  { label: 'Open', value: 'OPEN' },
  { label: 'Ready for Pickup (Seller)', value: 'READY_FOR_PICKUP_SELLER' },
  { label: 'Ready for Pickup (Buyer)', value: 'READY_FOR_PICKUP_BUYER' },
  { label: 'In Transit (PPD)', value: 'IN_TRANSIT_PPD' },
  { label: 'In Transit', value: 'IN_TRANSIT' },
  { label: 'Process', value: 'PROCESS' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Ready for Pickup (PPD)', value: 'READY_FOR_PICKUP_PPD' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Returned', value: 'RETURNED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const SORT_OPTIONS = [
  { label: 'Latest to Oldest', value: 'desc' },
  { label: 'Oldest to Latest', value: 'asc' },
];

const areRangesEqual = (
  a?: { startDate?: string; endDate?: string },
  b?: { startDate?: string; endDate?: string },
) => !!a && !!b && a.startDate === b.startDate && a.endDate === b.endDate;

interface OrderListProps {
  onCountChange?: (count: number) => void;
}

const OrderList = ({ onCountChange }: OrderListProps) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState('');

  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;

  const [OrderSearch, setOrderSearch] = useState<string>('');
  const [SearchLoading, setSearchLoading] = useState<boolean>(true);
  const [orderFilter, setOrderFilter] = useState<any>({ asc: false, orderStatus: [] });
  const [isPostedDropdownOpen, setIsPostedDropdownOpen] = useState(false);
  const postedDropdownRef = useRef<HTMLDivElement | null>(null);
  const [datePreset, setDatePreset] = useState<DatePresetKey>('all');
  const [customDateRange, setCustomDateRange] = useState<{ startDate: Date | null; endDate: Date | null }>({
    startDate: null,
    endDate: null,
  });
  const datePresets = useMemo(
    () => [
      { label: 'All', value: 'all' as DatePresetKey },
      { label: 'Today', value: 'today' as DatePresetKey, range: isoDateToday },
      { label: 'This Week', value: 'this_week' as DatePresetKey, range: ThisWeekDate },
      { label: 'This Month', value: 'this_month' as DatePresetKey, range: ThisMonthDate },
      { label: 'Custom', value: 'custom' as DatePresetKey },
    ],
    [],
  );

  // Debounced search value (2-second debounce)
  const debouncedSearch = useDebounce(OrderSearch, 1000);

  const updateOrderFilter = useCallback(
    (updater: ((prev: any) => any) | Partial<any>) => {
      setOrderFilter((prev: any) => {
        const prevWithBuyer = userId ? { ...prev, buyerId: userId } : { ...prev };
        const next =
          typeof updater === 'function'
            ? updater(prevWithBuyer)
            : { ...prevWithBuyer, ...updater };
        if (userId) {
          next.buyerId = userId;
        }
        if (!Array.isArray(next.orderStatus)) {
          next.orderStatus = [];
        }
        return next;
      });
    },
    [userId],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setOrderSearch(value);
      trackMixpanelEvent(BUYER_ORDER_HISTORY_SEARCH_PRIMARY_ORDER_LIST, {
        searchKeyword: value,
      });
    },
    [trackMixpanelEvent],
  );

  const handleSortChange = useCallback(
    (value: string | number | readonly string[]) => {
      const nextValue = Array.isArray(value) ? value[0] : value;
      updateOrderFilter((prev: any) => ({
        ...prev,
        asc: nextValue === 'asc',
      }));
    },
    [updateOrderFilter],
  );

  const selectedStatuses: string[] = useMemo(
    () => (Array.isArray(orderFilter?.orderStatus) ? orderFilter.orderStatus : []),
    [orderFilter?.orderStatus],
  );
  const statusValue = selectedStatuses[0] ?? '';

  const handleStatusChange = useCallback(
    (value: string | number | readonly string[]) => {
      const nextValue = Array.isArray(value) ? value[0] : value;
      updateOrderFilter((prev: any) => ({
        ...prev,
        orderStatus: typeof nextValue === 'string' && nextValue ? [nextValue] : [],
      }));
    },
    [updateOrderFilter],
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.react-datepicker-popper') || target?.closest('.react-datepicker__portal')) {
        return;
      }

      if (
        isPostedDropdownOpen &&
        postedDropdownRef.current &&
        !postedDropdownRef.current.contains(event.target as Node)
      ) {
        setIsPostedDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPostedDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPostedDropdownOpen]);

  const handleDatePresetSelect = useCallback(
    (presetKey: DatePresetKey) => {
      if (presetKey === 'all') {
        updateOrderFilter((prev: any) => {
          const { dateFilter: _removed, ...rest } = prev;
          return rest;
        });
        setDatePreset('all');
        setCustomDateRange({ startDate: null, endDate: null });
        setIsPostedDropdownOpen(false);
        return;
      }

      if (presetKey === 'custom') {
        setDatePreset('custom');
        setCustomDateRange((prevRange) =>
          datePreset === 'custom'
            ? prevRange
            : {
                startDate: null,
                endDate: null,
              },
        );
        return;
      }

      const preset = datePresets.find((option) => option.value === presetKey);
      if (preset?.range) {
        updateOrderFilter((prev: any) => ({
          ...prev,
          dateFilter: {
            startDate: preset.range.startDate,
            endDate: preset.range.endDate,
          },
        }));
        setDatePreset(presetKey);
        setCustomDateRange({
          startDate: moment(preset.range.startDate).toDate(),
          endDate: moment(preset.range.endDate).toDate(),
        });
        setIsPostedDropdownOpen(false);
      }
    },
    [datePreset, datePresets, updateOrderFilter],
  );

  const handleCustomDateChange = useCallback(
    (key: 'startDate' | 'endDate', date: Date | null) => {
      setCustomDateRange((prevRange) => ({
        ...prevRange,
        [key]: date,
      }));
    },
    [],
  );

  const handleApplyCustomDates = useCallback(() => {
    if (!customDateRange.startDate || !customDateRange.endDate) {
      toast.error('Please select both start and end dates');
      return;
    }

    const start = moment(customDateRange.startDate).startOf('day');
    const end = moment(customDateRange.endDate).endOf('day');

    if (start.isAfter(end)) {
      toast.error('Start date is greater than End date');
      return;
    }

    updateOrderFilter((prev: any) => ({
      ...prev,
      dateFilter: {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      },
    }));
    setDatePreset('custom');
    setIsPostedDropdownOpen(false);
  }, [customDateRange.endDate, customDateRange.startDate, updateOrderFilter]);

  const handleResetCustomDates = useCallback(() => {
    setCustomDateRange({ startDate: null, endDate: null });
  }, []);

  const togglePostedDropdown = useCallback(() => {
    setIsPostedDropdownOpen((prev) => {
      const next = !prev;
      return next;
    });
  }, []);

  useEffect(() => {
    const currentRange = orderFilter?.dateFilter;
    if (!currentRange) {
      setDatePreset('all');
      setCustomDateRange({ startDate: null, endDate: null });
      return;
    }

    if (areRangesEqual(currentRange, isoDateToday)) {
      setDatePreset('today');
      setCustomDateRange({
        startDate: moment(isoDateToday.startDate).toDate(),
        endDate: moment(isoDateToday.endDate).toDate(),
      });
      return;
    }

    if (areRangesEqual(currentRange, ThisWeekDate)) {
      setDatePreset('this_week');
      setCustomDateRange({
        startDate: moment(ThisWeekDate.startDate).toDate(),
        endDate: moment(ThisWeekDate.endDate).toDate(),
      });
      return;
    }

    if (areRangesEqual(currentRange, ThisMonthDate)) {
      setDatePreset('this_month');
      setCustomDateRange({
        startDate: moment(ThisMonthDate.startDate).toDate(),
        endDate: moment(ThisMonthDate.endDate).toDate(),
      });
      return;
    }

    setDatePreset('custom');
    setCustomDateRange({
      startDate: currentRange.startDate ? moment(currentRange.startDate).toDate() : null,
      endDate: currentRange.endDate ? moment(currentRange.endDate).toDate() : null,
    });
  }, [orderFilter?.dateFilter]);

  const dateLabel = useMemo(() => {
    switch (datePreset) {
      case 'today':
        return 'Today';
      case 'this_week':
        return 'This Week';
      case 'this_month':
        return 'This Month';
      case 'custom':
        if (customDateRange.startDate && customDateRange.endDate) {
          return `${moment(customDateRange.startDate).format('MMM D')} - ${moment(
            customDateRange.endDate,
          ).format('MMM D')}`;
        }
        return 'Custom Range';
      default:
        return 'Posted On';
    }
  }, [customDateRange.endDate, customDateRange.startDate, datePreset]);
  const sortValue = orderFilter?.asc ? 'asc' : 'desc';
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
    setOrderFilter((prev: any) => ({
      ...prev,
      buyerId: userid,
    }));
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

  const getOrderStatus = useCallback((value: any) => {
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
        return { name: 'N/A', class: '' };
    }
  }, []);

  const resolveOrderStatusTone = useCallback((status?: string) => {
    switch (status) {
      case 'DELIVERED':
        return 'success';
      case 'RETURNED':
      case 'CANCELLED':
      case 'PAYMENT_FAILED':
        return 'danger';
      case 'PAYMENT_INITIATED':
      case 'OPEN':
      case 'ON_HOLD':
      case 'READY_FOR_PICKUP_SELLER':
      case 'READY_FOR_PICKUP_BUYER':
      case 'READY_FOR_PICKUP_PPD':
      case 'IN_TRANSIT_PPD':
      case 'IN_TRANSIT':
      case 'PROCESS':
      case 'PROCESSING':
        return 'warning';
      default:
        return 'info';
    }
  }, []);

  const handleViewOrder = useCallback((order: any) => {
    if (!order?.id) return;
    window.location.href = `/app/orders/${order?.id}?PoType=${order?.poType}`;
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_PRIMARY_ORDER_DETAIL, {
      orderId: order?.id,
      orderType: order?.poType,
    });
  }, []);

  const totalRecords = data?.searchOrders?.pagination?.totalCount || 0;

  useEffect(() => {
    if (typeof onCountChange === 'function') {
      onCountChange(totalRecords);
    }
  }, [onCountChange, totalRecords]);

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
  const columns = useMemo<DynamicTableColumn<any>[]>(() => {
    return [
      {
        key: 'orderType',
        header: 'Order Type',
        mobileLabel: 'Order Type',
        render: (row) => (row?.poType === 'Seller' ? 'Sub PO' : 'Main PO'),
      },
      {
        key: 'orderRaisedTo',
        header: 'Order Raised To',
        mobileLabel: 'Raised To',
        render: (row) =>
          row?.logisticsBy === 'ThirdParty'
            ? 'Third Party'
            : row?.poType === 'Transx'
            ? 'GoX'
            : row?.poType ?? 'N/A',
      },
      {
        key: 'businessName',
        header: 'Business Name',
        mobileLabel: 'Business',
        render: (row) => {
          if (row?.poType === 'Seller') {
            return row?.seller?.businessName ?? 'N/A';
          }
          if (row?.poType === 'Ppd') {
            return row?.ppd?.businessName ?? 'N/A';
          }
          if (row?.poType === 'Transx') {
            return row?.transx?.businessName ?? 'N/A';
          }
          return row?.seller?.businessName ?? row?.businessName ?? 'N/A';
        },
      },
      {
        key: 'poId',
        header: 'PO ID',
        mobileLabel: 'PO ID',
        render: (row) => row?.id ?? 'N/A',
      },
      {
        key: 'productName',
        header: 'Product Name',
        mobileLabel: 'Product',
        render: (row) => row?.item?.name ?? row?.productName ?? 'N/A',
      },
      {
        key: 'transportedBy',
        header: 'Transported By',
        mobileLabel: 'Transport',
        render: (row) =>
          row?.logisticsBy === 'ThirdParty'
            ? 'Third Party'
            : row?.transXOrderType === null
            ? 'Action Needed'
            : row?.transportedBy ?? 'N/A',
      },
      {
        key: 'totalAmount',
        header: 'Total Amount',
        mobileLabel: 'Amount',
        render: (row) => formatDecimalPrice(row?.total),
      },
      {
        key: 'createdAt',
        header: 'Created On',
        mobileLabel: 'Created On',
        render: (row) => moment(row?.createdAt).format('lll'),
      },
      {
        key: 'status',
        header: 'Status',
        mobileLabel: 'Status',
        render: (row) => {
          const statusName = getOrderStatus(row?.orderStatus)?.name ?? 'N/A';
          const tone = resolveOrderStatusTone(row?.orderStatus);
          const toneClass =
            dynamicTableStyles[`statusPill_${tone}`] ?? '';
          return (
            <span
              className={[dynamicTableStyles.statusPill, toneClass]
                .filter(Boolean)
                .join(' ')}
            >
              {statusName}
            </span>
          );
        },
      },
      {
        key: 'action',
        header: 'Action',
        align: 'center',
        hideOnMobile: true,
        render: (row) => (
          <button
            type="button"
            className={dynamicTableStyles.viewButton}
            onClick={() => handleViewOrder(row)}
          >
            View
          </button>
        ),
      },
    ];
  }, [getOrderStatus, handleViewOrder, resolveOrderStatusTone]);

  const emptyState = (
    <tr className="text-center py-3">
      <td colSpan={columns.length}>
        <h3 className="m-0 text-muted py-4">
          <i className="fa fa-warning me-2" />
          No Orders Available
        </h3>
      </td>
    </tr>
  );
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div className="container mt-4 mb-4 bg-white">
          <div className="w-100">
          <div className="row mb-5 mt-10 mt-md-5 align-items-center">
            <div className="col-12 col-md-12">
              <FilterToolbar
                className="justify-content-md-end flex-wrap flex-lg-nowrap gap-2 gap-lg-3"
                searchConfig={{
                  placeholder: 'Search by product name or po id',
                  value: OrderSearch,
                  widthClassName: 'w-100 w-lg-50',
                  onChange: (value) => handleSearchChange(value),
                  onSubmit: (value) => handleSearchChange(value),
                }}
                dropdowns={[
                  {
                    id: 'order-sort-filter',
                    placeholder: 'Sort By',
                    value: sortValue,
                    widthClassName: 'w-100 w-md-auto',
                    options: SORT_OPTIONS,
                    onChange: (value) => handleSortChange(value),
                  },
                  {
                    id: 'order-status-filter',
                    placeholder: 'Status',
                    value: statusValue,
                    widthClassName: 'w-100 w-lg-auto',
                    options: STATUS_OPTIONS.map((option) => ({
                      label: option.label,
                      value: option.value,
                    })),
                    onChange: (value) => handleStatusChange(value),
                  },
                ]}
                suffix={
                  <div className="d-flex flex-wrap flex-lg-nowrap align-items-stretch gap-2">
                    <div
                      ref={postedDropdownRef}
                      className="filter-toolbar__dropdown flex-grow-0 flex-shrink-0 position-relative"
                    >
                      <button
                        type="button"
                        className="form-select text-start d-flex align-items-center pe-4"
                        onClick={togglePostedDropdown}
                      >
                        <span>{dateLabel}</span>
                        <span className="ms-auto d-flex align-items-center">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden
                          >
                            <path
                              d="M7 10l5 5 5-5"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </button>
                      {isPostedDropdownOpen && (
                        <div
                          className="position-absolute bg-white border rounded-3 shadow-sm mt-1 p-3"
                          style={{ zIndex: 1050, minWidth: '220px', right: 0 }}
                        >
                          <div className="d-flex flex-column gap-2">
                            {datePresets.map((preset) => (
                              <label
                                key={preset.value}
                                className="d-flex align-items-center gap-2 small mb-0"
                                style={{ cursor: 'pointer' }}
                              >
                                <input
                                  type="radio"
                                  name="posted-on-filter"
                                  className="form-check-input"
                                  checked={datePreset === preset.value}
                                  onChange={() => handleDatePresetSelect(preset.value)}
                                  style={{ cursor: 'pointer' }}
                                />
                                <span>{preset.label}</span>
                              </label>
                            ))}
                          </div>

                          {datePreset === 'custom' && (
                            <div className="mt-3 pt-3" style={{ borderTop: '1px solid #e9ecef' }}>
                              <div className="d-flex flex-column gap-2">
                                <DatePicker
                                  selected={customDateRange.startDate}
                                  onChange={(date) => handleCustomDateChange('startDate', date)}
                                  placeholderText="From"
                                  maxDate={customDateRange.endDate ?? new Date()}
                                  className="form-control form-control-sm"
                                  popperPlacement="bottom-end"
                                  dateFormat="MMM d, yyyy"
                                />
                                <DatePicker
                                  selected={customDateRange.endDate}
                                  onChange={(date) => handleCustomDateChange('endDate', date)}
                                  placeholderText="To"
                                  minDate={customDateRange.startDate ?? undefined}
                                  maxDate={new Date()}
                                  className="form-control form-control-sm"
                                  popperPlacement="bottom-end"
                                  dateFormat="MMM d, yyyy"
                                />
                              </div>
                              <div className="d-flex justify-content-between gap-2 mt-3">
                                <button
                                  type="button"
                                  className="btn-internal-4 btn-sm px-3"
                                  onClick={handleResetCustomDates}
                                >
                                  Clear
                                </button>
                                <button
                                  type="button"
                                  className="btn-internal-5 btn-sm px-4"
                                  onClick={handleApplyCustomDates}
                                >
                                  Apply
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                }
              />
            </div>
          </div>
            <div className="card-body p-0 pb-4">
              <DynamicTable
                columns={columns}
                data={orders ?? []}
                emptyState={emptyState}
                onRowClick={handleViewOrder}
                rowKey={(row: any) => row?.id ?? row?.poType ?? ''}
              />
              {totalRecords > 0 && (
                <div className="mt-4 d-flex justify-content-center">
                  <CustomPagination
                    totalItems={totalRecords}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </Spinner>

    </>
  );
};

export default OrderList;




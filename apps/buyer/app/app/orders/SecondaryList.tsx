'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { usePathname } from 'next/navigation';
import { NetworkStatus, useQuery } from '@apollo/client';
import moment from 'moment';

import { SECONDARY_ORDER_HISTORY_LIST } from '../../../graphql/queries';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import DynamicTable, {
  DynamicTableColumn,
} from 'apps/buyer/components/table/dynamic-table';
import FilterToolbar from 'apps/buyer/components/table-header/filter-toolbar';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import dynamicTableStyles from 'apps/buyer/components/table/dynamic-table.module.css';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_ORDER_HISTORY_SEARCH_SECONDARY_ORDER_LIST,
  BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_DETAIL,
  BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_LIST,
} from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';

type SecondaryFilterState = {
  asc: boolean;
  listingType?: string;
};

interface SecondaryListProps {
  onCountChange?: (count: number) => void;
}

const SecondaryList = ({ onCountChange }: SecondaryListProps) => {
  const pathName = usePathname();
  const [secondaryOrders, setSecondaryOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10);
  const [searchValue, setSearchValue] = useState<string>('');
  const [secondaryFilter, setSecondaryFilter] = useState<SecondaryFilterState>({
    asc: false,
  });

  const debouncedSearch = useDebounce(searchValue, 600);

  useSocketHook(pathName);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);

  const filterVariables = useMemo(() => {
    const filter: Record<string, any> = {
      asc: secondaryFilter.asc,
    };

    if (secondaryFilter.listingType) {
      filter.listingType = secondaryFilter.listingType;
    }

    if (debouncedSearch) {
      filter.search = debouncedSearch.toLowerCase();
    }

    return filter;
  }, [debouncedSearch, secondaryFilter]);

  const { data, loading, networkStatus } = useQuery(
    SECONDARY_ORDER_HISTORY_LIST,
    {
      variables: {
        filter: filterVariables,
      },
      fetchPolicy: 'network-only',
      notifyOnNetworkStatusChange: true,
    }
  );

  const getSecondaryData = data?.SecondaryOrderHistory?.data ?? [];

  useEffect(() => {
    setSecondaryOrders(getSecondaryData);
  }, [getSecondaryData]);

  const totalSecondaryRecords = secondaryOrders.length;

  useEffect(() => {
    if (typeof onCountChange === 'function') {
      onCountChange(totalSecondaryRecords);
    }
  }, [onCountChange, totalSecondaryRecords]);

  useEffect(() => {
    const cleanup = initializeSocketListeners(
      socket,
      'List',
      setSecondaryOrders
    );

    return cleanup;
  }, []);

  useEffect(() => {
    setItemOffset(0);
  }, [debouncedSearch, secondaryFilter]);

  useEffect(() => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_LIST);
  }, []);

  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const secondaryCurrentItems = secondaryOrders.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
    trackMixpanelEvent(BUYER_ORDER_HISTORY_SEARCH_SECONDARY_ORDER_LIST, {
      searchKeyword: value,
    });
  }, []);

  const handleSortChange = useCallback(
    (value: string | number | readonly string[]) => {
      const nextValue = Array.isArray(value) ? value[0] : value;
      setSecondaryFilter((prev) => ({
        ...prev,
        asc: nextValue === 'asc',
      }));
    },
    []
  );

  const handleListingMethodChange = useCallback(
    (value: string | number | readonly string[]) => {
      const nextValue = Array.isArray(value) ? value[0] : value;
      setSecondaryFilter((prev) => {
        const next: SecondaryFilterState = { ...prev };
        if (typeof nextValue === 'string' && nextValue) {
          next.listingType = nextValue;
        } else {
          delete next.listingType;
        }
        return next;
      });
    },
    []
  );

  const isLoading = loading || networkStatus === NetworkStatus.refetch;
  const sortValue = secondaryFilter.asc ? 'asc' : 'desc';
  const listingValue = secondaryFilter.listingType ?? '';

  const listingMethodOptions = useMemo(
    () => [

      { label: 'Fixed Price', value: 'FIXED_PRICE' },
      { label: 'Auction', value: 'AUCTION' },
    ],
    []
  );

  const sortOptions = useMemo(
    () => [
      { label: 'Latest to Oldest', value: 'desc' },
      { label: 'Oldest to Latest', value: 'asc' },
    ],
    []
  );

  const columns = useMemo<DynamicTableColumn<any>[]>(() => {
    return [
      {
        key: 'orderTypeDisplay',
        header: 'Order Type',
        mobileLabel: 'Order Type',
        render: (row) => (row?.createdBy === userId ? 'Sell' : 'Buy'),
      },
      {
        key: 'orderId',
        header: 'PO ID',
        mobileLabel: 'PO ID',
        render: (row) => row?.orderId || 'N/A',
      },
      {
        key: 'productName',
        header: 'Product Name',
        mobileLabel: 'Product',
        render: (row) => row?.productName || 'N/A',
      },
      {
        key: 'quantity',
        header: 'Quantity',
        mobileLabel: 'Quantity',
        render: (row) => {
          const quantity = row?.poDetails?.item?.quantity;
          const unit = row?.poDetails?.item?.unit;
          if (quantity) {
            return `${quantity} ${unit ?? ''}`.trim();
          }
          return 'N/A';
        },
      },
      {
        key: 'listingMethod',
        header: 'Listing Method',
        mobileLabel: 'Listing Method',
        render: (row) => row?.orderType || 'N/A',
      },
      {
        key: 'priceOrBid',
        header: 'Price/Bid',
        mobileLabel: 'Price/Bid',
        render: (row) => {
          if (row?.orderType === 'AUCTION') {
            if (row?.highestBid && row?.highestBid !== '0') {
              return formatDecimalPrice(parseFloat(row?.highestBid));
            }
            return formatDecimalPrice(row?.auctionDetails?.startingBid ?? 0);
          }
          return formatDecimalPrice(
            row?.fixedPriceDetails?.price ?? row?.price ?? 0
          );
        },
      },
      {
        key: 'createdAt',
        header: 'Created At',
        mobileLabel: 'Created At',
        render: (row) =>
          row?.createdAt ? moment(row?.createdAt).format('lll') : 'N/A',
      },
      {
        key: 'endDate',
        header: 'End Date',
        mobileLabel: 'End Date',
        render: (row) => {
          const endDate =
            row?.orderType === 'AUCTION'
              ? row?.auctionDetails?.endTime
              : row?.fixedPriceDetails?.availableUntil;
          return endDate ? moment(endDate).format('lll') : 'N/A';
        },
      },
      {
        key: 'status',
        header: 'Status',
        mobileLabel: 'Status',
        render: (row) => {
          if (row?.createdBy !== userId && row?.status === 'sold') {
            return 'Received';
          }
          if (
            row?.orderType === 'AUCTION' &&
            row?.status === 'onGoing' &&
            row?.highestBidderId === userId
          ) {
            return 'Auction Ongoing';
          }
          if (
            row?.orderType === 'AUCTION' &&
            row?.status === 'onGoing' &&
            row?.highestBidderId !== userId &&
            row?.createdBy !== userId
          ) {
            return 'Outbid';
          }
          if (row?.createdBy === userId && row?.status === 'onGoing') {
            return 'Ongoing';
          }
          if (row?.createdBy === userId && row?.status === 'sold') {
            return 'Sold';
          }
          return row?.status || 'N/A';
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
          onClick={(event) => {
            event.stopPropagation();
            window.location.href = `/app/orders/${row?.id}?PoType=Secondary`;
            trackMixpanelEvent(
              BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_DETAIL,
              {
                orderId: row?.id,
                orderType: 'Secondary',
              }
            );
          }}
        >
          View
        </button>
       
        ),
      },
    ];
  }, [trackMixpanelEvent, userId]);

  const emptyState = useMemo(
    () => (
      <tr className="text-center py-3">
        <td colSpan={columns.length}>
          <h3 className="m-0 text-muted py-4">
            <i className="fa fa-warning me-2" />
            No Orders Available
          </h3>
        </td>
      </tr>
    ),
    [columns.length]
  );

  return (
    <>
      <Spinner show={isLoading}>
        <div className="container mt-4 mb-4 bg-white">
          <div className="w-100">  
            <div className="row mb-4 align-items-center">
              <div className="col-12">
                <FilterToolbar
                  className="justify-content-md-end flex-wrap gap-2 gap-lg-3"
                  searchConfig={{
                    placeholder: 'Search by product name',
                    value: searchValue,
                    widthClassName: 'w-100 w-lg-50',
                    onChange: (value) => handleSearchChange(value),
                    onSubmit: (value) => handleSearchChange(value),
                  }}
                  dropdowns={[
                    {
                      id: 'secondary-order-sort',
                      placeholder: 'Sort By',
                      value: sortValue,
                      widthClassName: 'w-100 w-md-auto',
                      options: sortOptions,
                      onChange: (value) => handleSortChange(value),
                    },
                    {
                      id: 'secondary-order-listing',
                      placeholder: 'Listing Method',
                      value: listingValue,
                      widthClassName: 'w-100 w-md-auto',
                      options: listingMethodOptions,
                      onChange: (value) => handleListingMethodChange(value),
                    },
                  ]}
                />
              </div>
            </div>
            <div className="card-body p-0 pb-4">
              <DynamicTable
                columns={columns}
                data={secondaryCurrentItems}
                emptyState={emptyState}
                rowKey={(row: any) => row?.id ?? row?.orderId ?? ''}
              />
              {secondaryOrders.length > itemsPerPage && (
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={secondaryOrders}
                  setItemOffset={setItemOffset}
                />
              )}
            </div>
          </div>
        </div>
      </Spinner>
    </>
  );
};

export default SecondaryList;

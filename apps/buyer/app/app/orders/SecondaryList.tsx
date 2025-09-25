'use client';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';

// Static imports
import productListData from '../../../data/secondary_order.json';
import { SECONDARY_ORDER_HISTORY_LIST } from '../../../graphql/queries';
import TableHeader from '../../../components/table-header/TableHeader';
import Filters from '../../../components/modal/buyer-order-filter';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';

import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_ORDER_HISTORY_SEARCH_SECONDARY_ORDER_LIST, BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_DETAIL, BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_LIST } from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';

const SecondaryList = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [Secondaryorders, setSecondaryOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [SecondaryOrderSearch, SetSecondaryOrderSearch] = useState<string>('');
  const [SecondarySearchLoading, setSecondarysearchloading] =
    useState<boolean>(true);
  const [open, setOpen] = useState(false);
  const [SecondaryorderFIlter, SetSecondaryOrderFilter] = useState<any>({
    asc: false,
  });
  const [SecondarySelectOrderFilter, setSecondarySelectOrderFilter] =
    useState<any>({
      asc: false,
    });
  const [OrderCustomSelected, selectorderCustomSelected] = useState(false);
  useSocketHook(pathName);
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    SetSecondaryOrderFilter({ ...SecondarySelectOrderFilter });
    setUserId(userid);
  }, []);
  const { data, loading, refetch } = useQuery(SECONDARY_ORDER_HISTORY_LIST, {
    variables: {
      filter: SecondaryorderFIlter,
    },
    // skip: !userId, // Skip query execution until userId is set
    onCompleted: () => {
      setSecondarysearchloading(false);
    },
  });

  const getSecondaryData = data?.SecondaryOrderHistory?.data;
  const getOrderList = () => {
    setSecondarysearchloading(true);
    try {
      if (getSecondaryData) {
        if (
          SecondaryOrderSearch === '' &&
          !SecondarySelectOrderFilter?.listingType
        ) {
          setSecondarysearchloading(false);

          // refetch({
          //   filter: {
          //     asc: false,
          //   },
          // });
        } else if (
          SecondaryOrderSearch === '' &&
          SecondarySelectOrderFilter?.listingType
        ) {
          refetch({
            filter: SecondaryorderFIlter,
          });

          setSecondarysearchloading(false);
        } else {
          refetch({
            filter: {
              asc: false,
              search: SecondaryOrderSearch?.toLowerCase(),
            },
          });

          setSecondarysearchloading(false);
        }
      }
    } catch (error) {
      console.log(error);
      setSecondarysearchloading(false);
    }
  };
  useEffect(() => {
    if (getSecondaryData) {
      setSecondaryOrders(getSecondaryData);
    }
  }, [getSecondaryData]);
  // Called Socket connection and update api data based on different events listener
  useEffect(() => {
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(
      socket,
      'List',
      setSecondaryOrders
    );

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [socket]);
  useEffect(() => {
    if (getSecondaryData) {
      const timer = setTimeout(() => {
        getOrderList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [SecondaryOrderSearch, SecondaryorderFIlter, getSecondaryData]);

  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const SecondarycurrentItems = Secondaryorders?.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  useEffect(() => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_LIST);
  }, []);

  return (
    <>
      <Spinner show={loading}>
        <div className="container mt-4 mb-4 bg-white">
          <div className="w-100">
            <div className="d-flex justify-content-between align-items-center w-100">
              <div>
                <div className="tb-title">Secondary Orders</div>
              </div>

              <div className="w-100 w-sm-75">
                <TableHeader
                  isCalendar={false}
                  customFilter
                  statusOptions={['Filter 1']}
                  onFilter={() => {
                    setOpen(!open);
                  }}
                  searchPlaceholder="Search By Product Name"
                  SearchValue={SecondaryOrderSearch}
                  onChange={(e: any) => {
                    SetSecondaryOrderSearch(e.target.value);
                    trackMixpanelEvent(
                      BUYER_ORDER_HISTORY_SEARCH_SECONDARY_ORDER_LIST,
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
                              !column?.status && 'd-none '
                            } cursor-pointer ml-5`}
                          ></span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SecondarycurrentItems?.length !== 0 ? (
                      SecondarycurrentItems?.map((product: any) => {
                        return (
                          <tr key={product?.id}>
                            <td>
                              {product?.createdBy === userId ? 'Sell' : 'Buy'}
                            </td>

                            <td>{product?.orderId || 'N/A'}</td>
                            <td className="text-truncate">
                              {product?.productName || 'N/A'}
                            </td>
                            <td className="text-truncate">
                              {product?.poDetails?.item?.quantity || 'N/A'}{' '}
                              {product?.poDetails?.item?.unit}
                            </td>
                            <td className="text-truncate">
                              <td>{product?.orderType || 'N/A'}</td>
                            </td>
                            {product?.orderType === 'AUCTION' ? (
                              <>
                                <td>
                                  {product?.highestBid === '0'
                                    ? formatDecimalPrice(
                                        product?.auctionDetails?.startingBid
                                      )
                                    : formatDecimalPrice(
                                        parseFloat(product?.highestBid)
                                      )}
                                </td>
                              </>
                            ) : (
                              <>
                                <td>
                                  {formatDecimalPrice(
                                    product?.fixedPriceDetails?.price
                                  )}
                                </td>
                              </>
                            )}

                            <td>{moment(product?.createdAt).format('lll')}</td>
                            <td>
                              {product?.auctionDetails?.endTime
                                ? moment(
                                    product?.auctionDetails?.endTime
                                  ).format('lll')
                                : 'N/A'}
                            </td>
                            <td>
                              {product?.createdBy != userId &&
                              product?.status === 'sold'
                                ? 'Received'
                                : product?.orderType === 'AUCTION' &&
                                  product?.status === 'onGoing' &&
                                  product?.highestBidderId === userId
                                ? 'Auction Ongoing'
                                : product?.orderType === 'AUCTION' &&
                                  product?.status === 'onGoing' &&
                                  product?.highestBidderId !== userId &&
                                  product?.createdBy !== userId
                                ? 'Outbid'
                                : product?.createdBy === userId &&
                                  product?.status === 'onGoing'
                                ? 'Ongoing'
                                : product?.createdBy === userId &&
                                  product?.status === 'sold'
                                ? 'Sold'
                                : product?.status}
                            </td>
                            <td
                              className="link_button view-link cursor-pointer"
                              onClick={() => {
                                window.location.href = `/app/orders/${product?.id}?PoType=Secondary`;
                                trackMixpanelEvent(
                                  BUYER_ORDER_HISTORY_VIEW_SECONDARY_ORDER_DETAIL,
                                  {
                                    orderId: product?.id,
                                    orderType: 'Secondary',
                                  }
                                );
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
          items={Secondaryorders}
          setItemOffset={setItemOffset}
        />
      </Spinner>
      {open && (
        <Filters
          userId={userId}
          type="Secondary"
          OrderCustomSelected={OrderCustomSelected}
          selectorderCustomSelected={selectorderCustomSelected}
          SetOrderFilter={SetSecondaryOrderFilter}
          SelectOrderFilter={SecondarySelectOrderFilter}
          setSelectOrderFilter={setSecondarySelectOrderFilter}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default SecondaryList;

'use client';
import { useEffect, useState } from 'react';
import { useLazyQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_LIST } from '../../../graphql/queries';
import { usePathname, useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { SecondaryMarketCard } from 'apps/buyer/components/cards/secondaryMarket-card';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import {
  BUYER_LIST_YOUR_SECONDARY_ORDER,
  BUYER_SECONDARY_ORDER_FILTER,
  BUYER_SECONDARY_ORDER_SEARCH,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
export default function SecondaryProductData(props: any) {
  const router = useRouter();
  const pathName = usePathname();
  const [Search, setSearch] = useState<string>('');
  const [listData, setListData] = useState<any[]>([]);
  const [filters, setFilters] = useState('');
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(0); // Current page state
  const itemsPerPage = 10; // Items per page (fixed)

  const [fetchTrainingList, { data, loading, refetch }] = useLazyQuery(
    SECONDARY_PRODUCT_LIST,
    { fetchPolicy: 'network-only' }
  );
  // Called custom socket connection Hook based on path
  useSocketHook(pathName);
  // Setting the API data based on search and filter
  useEffect(() => {
    if (filters) {
      refetch({
        filter: {
          listingType: filters,
        },
      });
    } else if (Search) {
      refetch({
        filter: {
          name: Search?.toLowerCase(),
        },
      });
    } else if (totalCount) {
      refetch({
        filter: {
          limit: totalCount,
        },
      });
    } else {
      fetchTrainingList();
    }
  }, [filters, refetch, fetchTrainingList, Search, totalCount]);
  useEffect(() => {
    if (data && data?.secondaryProductList?.data) {
      setListData(data?.secondaryProductList?.data);
      setTotalCount(data?.secondaryProductList?.totalCount);
    }
  }, [data]);
  // Called Socket connection and update api data based on different events listener
  useEffect(() => {
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(socket, 'List', setListData);

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [socket]);

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  // Slice the data based on current page and items per page
  const offset = currentPage * itemsPerPage;
  const currentItems = listData.slice(offset, offset + itemsPerPage);

  return (
    <>
      <div
        className={`container-fluid custom-tab-container-1 mt-15 ${
          !props?.limit && 'my-8'
        } px-7`}
      >
        <div className="d-flex align-items-center w-100 mb-8">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0">
              <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
                <img
                  src="/data/backButton.png"
                  alt="back"
                  className="back-button1 cursor-pointer"
                  onClick={() => (window.location.href = '/')}
                />
                <h2 className="m-0 p-0 ms-2">
                  Products on Secondary Marketplace
                </h2>
              </div>
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form className="d-flex justify-content-evenly" role="search">
                  <select
                    className="form-select me-2"
                    aria-label="Filter by Price Type"
                    value={filters}
                    onChange={(e) => {
                      setFilters(e.target.value);
                      trackMixpanelEvent(BUYER_SECONDARY_ORDER_FILTER, {
                        filterKeyword: e.target.value,
                      });
                    }}
                  >
                    <option value="">All</option>
                    <option value="FIXED_PRICE">On Fixed Price</option>
                    <option value="AUCTION">On Auction</option>
                  </select>
                  <input
                    className="form-control "
                    type="search"
                    value={Search}
                    placeholder="Search your order"
                    aria-label="Search"
                    onChange={(e) => {
                      setSearch(e.target.value);
                      trackMixpanelEvent(BUYER_SECONDARY_ORDER_SEARCH, {
                        searchKeyword: e.target.value,
                      });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                      }
                    }}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex justify-content-end">
          <button
            onClick={() => {
              window.location.href = '/list-order';
              trackMixpanelEvent(BUYER_LIST_YOUR_SECONDARY_ORDER);
            }}
            className="btn btn-primary"
          >
            List Your Order
          </button>
        </div>
        <div className="container-fluid mt-0 m-0 w-100 mb-10 max-width-none">
          <div className="d-flex flex-wrap gap-6 my-5 mx-4">
            {currentItems?.map((item: any, index: number) => {
              const endTime = item?.auctionDetails?.endTime;
              const startTime = item?.auctionDetails?.startTime;

              {
                return (
                  <div key={item.key}>
                    <SecondaryMarketCard
                      key={item.id}
                      item={item}
                      endTime={endTime}
                      startTime={startTime}
                    />
                  </div>
                );
              }
            })}
          </div>
        </div>
        {loading && <Loader />}
        {!loading && !listData.length && <NoDataFound type={'Data'} />}
        <PaginatedItems
          itemsPerPage={itemsPerPage}
          items={listData}
          setItemOffset={handlePageChange}
        />
      </div>
    </>
  );
}

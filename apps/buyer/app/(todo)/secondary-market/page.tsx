'use client';
import { useEffect, useState } from 'react';
import { useLazyQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_LIST } from '../../../graphql/queries';
import { useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { SecondaryMarketCard } from 'apps/buyer/components/cards/secondaryMarket-card';
export default function TopRanking(props: any) {
  const router = useRouter();
  const [Search, setSearch] = useState<string>('');
  const [listData, setListData] = useState([]);
  const [filters, setFilters] = useState('');
  const [fetchProducts, { data, loading, refetch }] = useLazyQuery(
    SECONDARY_PRODUCT_LIST
  );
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
          name: Search,
        },
      });
    } else {
      fetchProducts();
    }
  }, [filters, refetch, fetchProducts, Search]);
  useEffect(() => {
    if (data && data?.secondaryProductList?.items) {
      setListData(data?.secondaryProductList?.items);
    }
  }, [data]);
  return (
    <>
      <div
        className={`container-fluid custom-tab-container-1 ${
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
                  onClick={() => router.back()}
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
                    onChange={(e) => setFilters(e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="FIXED_PRICE">On Fixed Price</option>
                    <option value="AUCTION">On Auction</option>
                  </select>
                  <input
                    className="form-control "
                    type="search"
                    value={Search}
                    placeholder="Search"
                    aria-label="Search"
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex justify-content-end">
          <button
            onClick={() => (window.location.href = '/list-order')}
            className="btn btn-primary"
          >
            List Your Product
          </button>
        </div>
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="d-flex flex-wrap gap-2 my-5">
            {listData?.map((item: any, index: number) => {
              const endTime = new Date();
              endTime.setHours(endTime.getHours() + 2 + index);
              const isAuction = index % 2 === 0;
              if (listData.length === index + 1) {
                return (
                  <div key={item.key}>
                    <SecondaryMarketCard
                      subCategory={true}
                      item={item}
                      limit={5}
                      endTime={endTime}
                      isAuction={isAuction}

                    />
                  </div>
                );
              } else {
                return (
                  <SecondaryMarketCard
                    subCategory={true}
                    key={item.key}
                    item={item}
                    limit={5}
                    endTime={endTime}
                    isAuction={isAuction}
                  />
                );
              }
            })}
          </div>
        </div>
        {loading && <Loader />}
        {!loading && !listData.length && <NoDataFound />}
      </div>
    </>
  );
}

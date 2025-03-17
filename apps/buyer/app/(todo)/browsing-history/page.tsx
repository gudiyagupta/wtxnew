'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';

// Static imports
import {
  BROWSING_HISTORY,
  GET_RECOMMENDED_PRODUCTS,
} from '../../../graphql/queries';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { ProductCard1 } from '../../../components/cards/product-card-1';
import { useEffect, useState } from 'react';

export default function BrowsingHistory(props: any) {
  const router = useRouter();
  const [RecommendSearch, setRecommendSearch] = useState('');
  const [subcategorySearch, setSubcategorySearch] = useState('');
  const [listData, setListData] = useState<any>([]);
  const [RecommendlistData, setRecommendListData] = useState<any>([]);

  // Recommended products api call
  const { data, loading } = useQuery(GET_RECOMMENDED_PRODUCTS);
  const listTopRankings = data?.getRecommendedProducts?.items;

  // Browsing history api call
  const { data: getRecentlyViewedProducts } = useQuery(BROWSING_HISTORY);
  useEffect(() => {
    if (getRecentlyViewedProducts) {
      if (subcategorySearch === '') {
        setListData(
          getRecentlyViewedProducts?.getRecentlyViewedProducts?.items
        );
      } else {
        const filteredData =
          getRecentlyViewedProducts?.getRecentlyViewedProducts?.items?.filter(
            (product: any) => {
              const searchTerm = subcategorySearch.toLowerCase();

              const matchesName = product.name
                .toLowerCase()
                .includes(searchTerm);

              return matchesName;
            }
          );
        setListData(filteredData);
      }
    }
  }, [subcategorySearch, getRecentlyViewedProducts]);
  useEffect(() => {
    if (data) {
      if (RecommendSearch === '') {
        setRecommendListData(data?.getRecommendedProducts?.items);
      } else {
        const filteredData = data?.getRecommendedProducts?.items?.filter(
          (product: any) => {
            const searchTerm = RecommendSearch.toLowerCase();

            const matchesName = product.name.toLowerCase().includes(searchTerm);

            return matchesName;
          }
        );
        setRecommendListData(filteredData);
      }
    }
  }, [RecommendSearch, data]);

  return (
    <>
      <div
        className={`container-fluid custom-tab-container mt-15 ${
          !props?.limit && 'mt-5'
        } px-7`}
      >
        <div className="d-flex align-items-center w-100 mb-5">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0">
              <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
                <img
                  src="/data/backButton.png"
                  alt="back"
                  className="back-button1 cursor-pointer"
                  onClick={() => router.back()}
                />
                <h2 className="m-0 p-0 ms-2">Inspired by your history</h2>
              </div>
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form
                  className="d-flex justify-content-end"
                  role="search"
                  // onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control max-width-none"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    value={subcategorySearch}
                    onChange={(e) => setSubcategorySearch(e.target.value)}
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
            <p className="m-0 p-0 ms-2 d-block mt-1">
              Browsing history in the last three months
            </p>
          </div>
        </div>
        {listData?.length > 0 ? (
          <div className="container mt-0 p-3 m-0 w-100 mb-5 max-width-none">
            <div className="row p-0">
              {listData?.map((item: any) => {
                return (
                  <ProductCard1
                    subCategory={true}
                    key={item.key}
                    item={item}
                    limit={5}
                  />
                );
              })}
            </div>
          </div>
        ) : loading ? (
          <Loader />
        ) : (
          <NoDataFound />
        )}
      </div>
      <div
        className={`container-fluid custom-tab-container ${
          !props?.limit && 'mt-5'
        } px-7`}
      >
        <div className="d-flex align-items-center w-100 mb-5">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0">
              <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
                <h2 className="m-0 p-0 ms-2">Recommended for you</h2>
              </div>
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form
                  className="d-flex justify-content-end"
                  role="search"
                  // onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control max-width-none"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    value={RecommendSearch}
                    onChange={(e) => setRecommendSearch(e.target.value)}

                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        {RecommendlistData?.length > 0 ? (
          <div className="container mt-0 p-3 m-0 w-100 mb-5 max-width-none">
            <div className="row p-0">
              {RecommendlistData?.map((item: any) => {
                return (
                  <ProductCard1
                    subCategory={true}
                    key={item.key}
                    item={item}
                    limit={5}
                  />
                );
              })}
            </div>
          </div>
        ) : loading ? (
          <Loader />
        ) : (
          <NoDataFound />
        )}
      </div>
    </>
  );
}

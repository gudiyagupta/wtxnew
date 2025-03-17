/* eslint-disable react/no-unescaped-entities */
'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import Link from 'next/link';
import { TOP_RANKING_PRODUCT_BY_SUB_CATEGORY } from '../../../../../graphql/queries';
// import { TableHeader } from '@wtx/shared/ui';
import { ProductCard1 } from '../../../../../components/cards/product-card-1';
import { useRouter } from 'next/navigation';
import Loader from '../../../../../components/Loader';
import NoDataFound from '../../../../../components/no-data-found';

export default function TopRanking(props: any) {
  const id = props?.params?.id;
  const router = useRouter();
  const [subcategorySearch, setSubcategorySearch] = useState('');
  const [listData, setListData] = useState<any>([]);
  const { data, loading } = useQuery(TOP_RANKING_PRODUCT_BY_SUB_CATEGORY, {
    variables: {
      subCategoryId: id,
    },
  });
  useEffect(() => {
    if (data) {
      if (subcategorySearch === '') {
        setListData(data?.topRankingProductsBySubCategory?.data?.products);
      } else {
        const filteredData =
          data?.topRankingProductsBySubCategory?.data?.products?.filter(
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
  }, [subcategorySearch, data]);

  // const listTopRankings = data?.topRankingProductsBySubCategory?.data;

  return (
    <>
      <div
        className={`container-fluid custom-tab-container mt-15 ${
          !props?.limit && 'my-4'
        } px-7`}
      >
        <div className="d-flex align-items-center w-100">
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
                  Top Ranking :{' '}
                  {data?.topRankingProductsBySubCategory?.data?.subcategoryName}
                </h2>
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
          </div>
        </div>

        {/* {!props?.limit && <h3 className="mb-4 text-start">Top Rankings</h3>} */}
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          {loading ? (
            <Loader />
          ) : listData?.length > 0 ? (
            <div className="row p-0">
              {listData?.map((item: any) => {
                return (
                  <ProductCard1
                    category={true}
                    key={item.key}
                    item={item}
                    limit={5}
                  />
                );
              })}
            </div>
          ) : (
            <NoDataFound />
          )}
        </div>
      </div>
    </>
  );
}

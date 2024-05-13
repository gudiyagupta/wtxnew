'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  LIST_PRODUCT_CATEGORIES,
  SEARCH_PRODUCTS,
} from '../../../graphql/queries';
import Tabs from '../../../components/custom-tab/index';
import { useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { ProductCard1 } from '../../../components/cards/product-card-1';

export default function TopRanking(props: any) {
  const router = useRouter();
  const [options, setOptions] = useState<any>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>();

  const { data, loading } = useQuery(SEARCH_PRODUCTS, {
    variables: {
      input: {
        sort: { direction: 'desc', field: 'createdAt' },
        categoryId: selectedCategory ? selectedCategory : '',
      },
    },
  });

  const { data: productCategories } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        limit: 100,
      },
    },
  });

  useEffect(() => {
    if (productCategories?.listProductCategories?.items.length) {
      const categories = productCategories?.listProductCategories?.items.map(
        (item: any) => {
          return {
            name: item?.name,
            id: item?.id,
            status: false,
          };
        }
      );

      setOptions([
        {
          name: 'All',
          status: true,
        },
        ...categories,
      ]);
    }
  }, [productCategories]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) {
        setSelectedCategory(opt.id);
        return { ...opt, status: true };
      } else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  const listTopRankings = data?.searchProducts?.items;

  return (
    <>
      <div
        className={`container-fluid custom-tab-container ${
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
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
            <p className="m-0 p-0 ms-2 d-block mt-1">Browsing history in the last three months</p>
          </div>
        </div>
        {listTopRankings?.length ? (
          <div className="container mt-0 p-3 m-0 w-100 mb-5 max-width-none">
            <div className="row p-0">
              {listTopRankings?.slice(0, 10).map((item: any) => {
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
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        {listTopRankings?.length ? (
          <div className="container mt-0 p-3 m-0 w-100 mb-5 max-width-none">
            <div className="row p-0">
              {listTopRankings?.slice(0, 10).map((item: any) => {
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
